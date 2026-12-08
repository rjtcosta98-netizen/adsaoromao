/**
 * Serviço do PC que corre a sincronização a pedido do telemóvel.
 *
 * O botão em /atualizar.html chama `pedir_sync` no Supabase, que deixa uma
 * linha em `sync_pedidos` (ver sync_pedidos_migration.sql). Este serviço vê a
 * fila a cada minuto, corre `scripts/sync-zerozero.mjs` num processo à parte e
 * grava o resultado na mesma linha. 12 h depois da última corrida, cria ele um
 * ('automatico'): é o agendamento diário. Dá também sinal de vida a cada
 * minuto, para o telemóvel saber se o PC está ligado.
 */

import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createWriteStream, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const MINUTO = 60_000;
/** Duas corridas por dia com o PC ligado, como fazia o launchd no Mac. */
export const AUTOMATICO_MS = 12 * 60 * MINUTO;
/** A recolha leva poucos minutos; acima disto o Chrome ficou preso. */
const LIMITE_MS = 30 * MINUTO;

export interface Pedido {
  id: number;
}

export interface Fila {
  proximoPendente(): Promise<Pedido | null>;
  /** Hora (ms) em que o pedido mais recente acabou (ou começou, ou foi feito) */
  ultimaAtividade(): Promise<number | null>;
  criar(origem: string): Promise<Pedido>;
  /** Passa a 'a_correr' só se ainda estiver pendente */
  reservar(id: number): Promise<boolean>;
  terminar(id: number, erro: string | null): Promise<void>;
}

/** Corre a sincronização: null se correu bem, senão o texto do erro */
export type Correr = () => Promise<string | null>;

/** Uma volta da fila: corre o pedido pendente, ou o automático se for altura. */
export async function ciclo(fila: Fila, correr: Correr, agora = Date.now()): Promise<number | null> {
  let pedido = await fila.proximoPendente();
  if (!pedido) {
    const ultima = await fila.ultimaAtividade();
    if (ultima !== null && agora - ultima < AUTOMATICO_MS) return null;
    pedido = await fila.criar('automatico');
  }
  if (!(await fila.reservar(pedido.id))) return null;

  let erro: string | null;
  try {
    erro = await correr();
  } catch (e) {
    erro = (e as Error).message;
  }
  await fila.terminar(pedido.id, erro);
  return pedido.id;
}

/** Fila no Supabase, pela API REST com a chave service_role (como em sync.ts) */
function filaSupabase(url: string, chave: string) {
  const rest = async (caminho: string, metodo = 'GET', corpo?: object, prefer = 'return=representation') => {
    const res = await fetch(`${url}/rest/v1/${caminho}`, {
      method: metodo,
      headers: {
        apikey: chave,
        Authorization: `Bearer ${chave}`,
        'Content-Type': 'application/json',
        Prefer: prefer,
      },
      body: corpo && JSON.stringify(corpo),
    });
    const texto = await res.text();
    if (!res.ok) throw new Error(`Supabase ${res.status} em ${caminho}: ${texto.slice(0, 300)}`);
    return (texto ? JSON.parse(texto) : []) as Array<Record<string, unknown>>;
  };
  const agora = () => new Date().toISOString();

  return {
    proximoPendente: async () =>
      ((await rest('sync_pedidos?select=id&estado=eq.pendente&order=id.asc&limit=1'))[0] as Pedido | undefined) ?? null,
    // Pelo fim e não pelo pedido: um pedido que esperou 13 h pelo PC não pode puxar logo um automático atrás.
    ultimaAtividade: async () => {
      const [p] = await rest('sync_pedidos?select=pedido_em,iniciado_em,terminado_em&order=id.desc&limit=1');
      return p ? Date.parse((p.terminado_em ?? p.iniciado_em ?? p.pedido_em) as string) : null;
    },
    criar: async (origem: string) => (await rest('sync_pedidos', 'POST', { origem }))[0] as Pedido,
    reservar: async (id: number) =>
      (await rest(`sync_pedidos?id=eq.${id}&estado=eq.pendente`, 'PATCH', { estado: 'a_correr', iniciado_em: agora() }))
        .length > 0,
    terminar: async (id: number, erro: string | null) => {
      await rest(`sync_pedidos?id=eq.${id}`, 'PATCH', { estado: erro ? 'falhou' : 'feito', terminado_em: agora(), erro });
    },
    /** Grava o hash da chave do botão: só o PC conhece a chave em claro. */
    registarChave: async (chaveBotao: string) => {
      const chave_hash = createHash('sha256').update(chaveBotao, 'utf8').digest('hex');
      await rest('sync_config?on_conflict=id', 'POST', { id: 1, chave_hash, pc_visto_em: agora() }, 'resolution=merge-duplicates');
    },
    /** Corrida cortada a meio (PC desligado, rede em baixo): sem isto o pedido ficava 'a_correr' para sempre. */
    fecharInterrompidos: async () => {
      await rest('sync_pedidos?estado=eq.a_correr', 'PATCH', {
        estado: 'falhou',
        terminado_em: agora(),
        erro: 'Interrompido: o PC desligou-se, perdeu a rede ou o serviço parou a meio.',
      });
    },
    sinalDeVida: async () => {
      await rest('sync_config?id=eq.1', 'PATCH', { pc_visto_em: agora() });
    },
  };
}

/** Corre scripts/sync-zerozero.mjs num processo à parte, com a saída no log */
function correrSync(escrever: (texto: string) => void): Promise<string | null> {
  return new Promise((fim) => {
    const filho = spawn(process.execPath, ['scripts/sync-zerozero.mjs'], {
      cwd: RAIZ,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let saida = '';
    let expirou = false;
    const guardar = (bloco: Buffer) => {
      escrever(bloco.toString().trimEnd());
      saida = (saida + bloco).slice(-2000);
    };
    filho.stdout.on('data', guardar);
    filho.stderr.on('data', guardar);

    const relogio = setTimeout(() => {
      expirou = true;
      // /T leva também o Chrome que o Playwright abriu.
      if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(filho.pid), '/T', '/F']);
      else filho.kill('SIGKILL');
    }, LIMITE_MS);

    filho.on('error', (e) => {
      clearTimeout(relogio);
      fim(e.message);
    });
    filho.on('close', (codigo) => {
      clearTimeout(relogio);
      if (codigo === 0) fim(null);
      else if (expirou) fim(`Passou de ${LIMITE_MS / MINUTO} min e foi parado.`);
      else fim(saida.trim().slice(-400) || `Saiu com o código ${codigo}.`);
    });
  });
}

/** Arranca o serviço e não volta: a fila a cada minuto, para sempre. */
export async function iniciar(url: string, chaveServico: string, chaveBotao: string): Promise<never> {
  mkdirSync(resolve(RAIZ, 'logs'), { recursive: true });
  // shortcut: o log cresce sem limite (poucos KB por corrida); rodar se um dia pesar.
  const log = createWriteStream(resolve(RAIZ, 'logs', 'servico-sync.log'), { flags: 'a' });
  const escrever = (texto: string) => log.write(`[${new Date().toLocaleString('pt-PT')}] ${texto}\n`);
  const fila = filaSupabase(url, chaveServico);

  escrever('serviço iniciado');
  // Corre à parte do ciclo, para o sinal de vida continuar durante uma sincronização.
  setInterval(() => fila.sinalDeVida().catch(() => {}), MINUTO);

  let ligado = false;
  let ultimoErro = '';
  for (;;) {
    try {
      // Ao arrancar, e depois de qualquer erro: a rede pode ainda não estar pronta.
      if (!ligado) {
        await fila.registarChave(chaveBotao);
        await fila.fecharInterrompidos();
        ligado = true;
        escrever('ligado ao Supabase, à espera de pedidos');
      }
      const correr = async () => {
        escrever('sincronização: início');
        const erro = await correrSync(escrever);
        escrever(erro ? `sincronização falhou: ${erro}` : 'sincronização: fim, correu bem');
        return erro;
      };
      await ciclo(fila, correr);
      ultimoErro = '';
    } catch (e) {
      const msg = (e as Error).message;
      // Sem rede, o mesmo erro repetia-se no log a cada minuto.
      if (msg !== ultimoErro) escrever(`erro: ${msg}`);
      ultimoErro = msg;
      ligado = false;
    }
    await new Promise((r) => setTimeout(r, MINUTO));
  }
}
