import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { epocaDesportiva } from './epoca';

/**
 * Jogos da época corrente, sincronizados do zerozero para a tabela `jogos`.
 *
 * A barra de jogo, o Início e as páginas de equipa leem a mesma lista: o
 * pedido faz-se uma vez por carregamento do site e fica guardado aqui.
 */

export interface Jogo {
  zz_match_id: number;
  escalao: string;
  escalao_ordem: number;
  data: string;
  hora: string | null;
  casa: boolean;
  adversario: string;
  adversario_logo: string | null;
  golos_adsr: number | null;
  golos_adversario: number | null;
  competicao: string | null;
}

export const CLUBE = 'AD São Romão';
export const ESTADIO = 'Estádio N.ª S.ª da Conceição';

const COLUNAS =
  'zz_match_id, escalao, escalao_ordem, data, hora, casa, adversario, adversario_logo, golos_adsr, golos_adversario, competicao';

let pedido: Promise<Jogo[] | null> | null = null;

function carregarJogos(): Promise<Jogo[] | null> {
  if (!pedido) {
    pedido = Promise.resolve(
      supabase
        .from('jogos')
        .select(COLUNAS)
        .eq('epoca', epocaDesportiva())
        .order('data', { ascending: true }),
    ).then(({ data, error }) => {
      // Falhou: a próxima montagem volta a tentar em vez de ficar presa ao erro.
      if (error) {
        pedido = null;
        return null;
      }
      return (data ?? []) as Jogo[];
    });
  }
  return pedido;
}

/** `jogos` fica vazio enquanto carrega e quando a tabela não responde (`erro`) */
export function useJogos() {
  const [estado, setEstado] = useState<{ jogos: Jogo[]; aCarregar: boolean; erro: boolean }>({
    jogos: [],
    aCarregar: true,
    erro: false,
  });

  useEffect(() => {
    let vivo = true;
    carregarJogos().then((jogos) => {
      if (vivo) setEstado({ jogos: jogos ?? [], aCarregar: false, erro: jogos === null });
    });
    return () => {
      vivo = false;
    };
  }, []);

  return estado;
}

/** Hoje (AAAA-MM-DD) no fuso do visitante, o mesmo do diasAte e do quando */
export const hojeISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const jogado = (j: Jogo) => j.golos_adsr !== null && j.golos_adversario !== null;

/** Jogos por realizar, do mais próximo para o mais distante */
export function proximos(jogos: Jogo[], escalao?: string): Jogo[] {
  const hoje = hojeISO();
  return jogos.filter((j) => (!escalao || j.escalao === escalao) && !jogado(j) && j.data >= hoje);
}

/** Resultados, do mais recente para o mais antigo */
export function resultados(jogos: Jogo[], escalao?: string): Jogo[] {
  return jogos.filter((j) => (!escalao || j.escalao === escalao) && jogado(j)).reverse();
}

/** Escalões presentes na lista, pela ordem do zerozero (Seniores primeiro) */
export function escaloesDosJogos(jogos: Jogo[]): string[] {
  const vistos = new Map<string, number>();
  for (const j of jogos) vistos.set(j.escalao, j.escalao_ordem);
  return [...vistos.entries()].sort((a, b) => b[1] - a[1]).map(([nome]) => nome);
}

/** Nomes pela ordem casa × fora */
export const equipasDoJogo = (j: Jogo): [string, string] => (j.casa ? [CLUBE, j.adversario] : [j.adversario, CLUBE]);

/** Resultado pela ordem casa × fora, com traço curto: "1–2" */
export const marcador = (j: Jogo) =>
  j.casa ? `${j.golos_adsr}–${j.golos_adversario}` : `${j.golos_adversario}–${j.golos_adsr}`;

export function desfecho(j: Jogo): 'V' | 'E' | 'D' {
  const a = j.golos_adsr ?? 0;
  const b = j.golos_adversario ?? 0;
  return a > b ? 'V' : a < b ? 'D' : 'E';
}

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const DIAS_LONGOS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
// Em pt-PT o `month: 'short'` do Intl devolve formato numérico: os meses escrevem-se à mão.
const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

const partes = (iso: string) => iso.split('-').map(Number) as [number, number, number];
const diaDaSemana = (iso: string) => {
  const [a, m, d] = partes(iso);
  return new Date(a, m - 1, d).getDay();
};

/** "27 Set" */
export const dataCurta = (iso: string) => {
  const [, m, d] = partes(iso);
  return `${d} ${MESES[m - 1]}`;
};

/** "27 Set 2026" */
export const dataLonga = (iso: string) => `${dataCurta(iso)} ${partes(iso)[0]}`;

/** "Dom" */
export const diaCurto = (iso: string) => DIAS[diaDaSemana(iso)];

/** "Domingo" */
export const diaLongo = (iso: string) => DIAS_LONGOS[diaDaSemana(iso)];

/** "15:00:00" -> "15:00" */
export const horaCurta = (hora: string | null) => (hora ? hora.slice(0, 5) : null);

/** Dias de calendário entre hoje e a data do jogo */
export function diasAte(iso: string): number {
  const [a, m, d] = partes(iso);
  const hoje = new Date();
  const alvo = new Date(a, m - 1, d);
  const zero = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  return Math.round((alvo.getTime() - zero.getTime()) / 86_400_000);
}

/** "Hoje", "Amanhã", "Dom" nesta semana; "27 Set" mais longe */
export function quando(iso: string): string {
  const dias = diasAte(iso);
  if (dias === 0) return 'Hoje';
  if (dias === 1) return 'Amanhã';
  if (dias > 1 && dias < 7) return diaCurto(iso);
  return dataCurta(iso);
}
