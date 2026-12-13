/*
 * O editor genérico da gestão: o esquema de cada parte do site e a lógica pura
 * que o editor usa. Sem imports do React, do Vite nem do Supabase: os testes
 * correm isto no Node (node --test src/gestao/editor/logica.test.ts).
 */

export type Caminho = (string | number)[];

export interface Opcao {
  valor: string;
  rotulo: string;
}

/** Valor do item novo, ou uma função que o calcula a partir do documento inteiro */
export type Modelo = unknown;

interface Comum {
  rotulo: string;
  ajuda?: string;
  /** true: vazio não grava a chave; 'nulo': vazio grava null. Sem isto, número, opção, imagem e endereço são obrigatórios; texto pode ficar vazio */
  opcional?: true | 'nulo';
  /** Regra extra; corre também com o campo vazio. Devolve o problema ou null */
  confere?: (v: unknown) => string | null;
}

export type Esquema =
  | (Comum & { tipo: 'texto' | 'longo' | 'url' | 'numero' | 'sim' | 'textos-por-linha' })
  | (Comum & {
      tipo: 'imagem';
      /** Emblemas e recortes: sobe em PNG e guarda a transparência em vez do fundo branco */
      transparente?: true;
      /** Endereço da pré-visualização quando o valor não é um endereço (um nome de ficheiro do site) */
      previa?: (valor: string) => string;
      /** Outros campos do mesmo objeto que mudam com a imagem; `medidas` só quando a fotografia foi enviada */
      junto?: (url: string, medidas: { largura: number; altura: number } | null) => Record<string, unknown>;
    })
  | (Comum & { tipo: 'opcao'; opcoes: Opcao[] | ((doc: any) => Opcao[]) })
  | (Comum & {
      tipo: 'lista';
      item: Esquema;
      modelo: Modelo;
      /** O que se lê no item fechado */
      resumo: (item: any, i: number, doc: any) => string;
      /** «Acrescentar <novo>» */
      novo: string;
    })
  | (Comum & { tipo: 'objeto'; campos: Record<string, Esquema>; modelo?: Modelo });

const eObjeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

export function lerEm(valor: unknown, caminho: Caminho): unknown {
  return caminho.reduce<unknown>((v, passo) => (v === null || v === undefined ? undefined : (v as any)[passo]), valor);
}

/** Cópia do valor com `novo` no caminho; o resto fica com as mesmas referências */
export function definirEm<T>(valor: T, caminho: Caminho, novo: unknown): T {
  if (!caminho.length) return novo as T;
  const [passo, ...resto] = caminho;
  const filho = definirEm((valor as any)?.[passo], resto, novo);
  if (Array.isArray(valor)) return valor.map((v, i) => (i === passo ? filho : v)) as T;
  return { ...(valor as object), [passo]: filho } as T;
}

export function mover<T>(lista: T[], i: number, delta: -1 | 1): T[] {
  const j = i + delta;
  if (i < 0 || i >= lista.length || j < 0 || j >= lista.length) return lista;
  const nova = [...lista];
  [nova[i], nova[j]] = [nova[j], nova[i]];
  return nova;
}

export const remover = <T>(lista: T[], i: number): T[] => lista.filter((_, j) => j !== i);

/** Junta uma cópia do modelo: dois itens novos nunca partilham listas nem objetos */
export const acrescentar = <T>(lista: T[], modelo: Modelo, doc: unknown): T[] => [
  ...lista,
  structuredClone(typeof modelo === 'function' ? modelo(doc) : modelo) as T,
];

export const opcoesDe = (e: Extract<Esquema, { tipo: 'opcao' }>, doc: unknown): Opcao[] =>
  typeof e.opcoes === 'function' ? e.opcoes(doc) ?? [] : e.opcoes;

/** Vazio para um campo opcional: sem valor, texto em branco, lista sem nada ou um «não» */
export const vazio = (e: Esquema, v: unknown) =>
  v === undefined ||
  v === null ||
  (typeof v === 'string' && !v.trim()) ||
  (Array.isArray(v) && !v.length) ||
  (e.tipo === 'sim' && v === false);

/**
 * O documento pronto a gravar, com a forma da reserva: opcionais vazios sem chave
 * (ou a null), linhas em branco fora. O que o esquema não mostra passa como está.
 */
export function limpar(e: Esquema, v: unknown): unknown {
  if (e.tipo === 'textos-por-linha') return Array.isArray(v) ? v.map((s) => String(s).trim()).filter(Boolean) : v;
  if (e.tipo === 'lista') return Array.isArray(v) ? v.map((item) => limpar(e.item, item)) : v;
  if (e.tipo !== 'objeto' || !eObjeto(v)) return v;
  const limpo: Record<string, unknown> = { ...v };
  for (const [chave, campo] of Object.entries(e.campos)) {
    if (!(chave in limpo)) continue;
    const valor = limpar(campo, limpo[chave]);
    if (campo.opcional && vazio(campo, valor)) {
      if (campo.opcional === 'nulo') limpo[chave] = null;
      else delete limpo[chave];
    } else limpo[chave] = valor;
  }
  return limpo;
}

/**
 * O primeiro problema que impede gravar, com o caminho que se vê no ecrã
 * («Troféus › Campeão › Vezes: escreve um número.»), ou null.
 */
export function validar(e: Esquema, v: unknown, doc: unknown, onde: string[] = []): string | null {
  const erro = (texto: string) => `${[...onde, e.rotulo].filter(Boolean).join(' › ')}: ${texto}`;
  const extra = e.confere?.(v);
  if (extra) return erro(extra);
  if (v === undefined || v === null || v === '') {
    if (e.opcional) return null;
    if (e.tipo === 'numero') return erro('escreve um número.');
    if (e.tipo === 'opcao') return erro('escolhe uma opção.');
    // Texto vazio é normal (há pessoas sem função); imagem ou endereço vazio parte o site
    if (e.tipo === 'url' || e.tipo === 'imagem') return erro('preenche este campo.');
    return null;
  }
  if (e.tipo === 'numero') return typeof v === 'number' && Number.isFinite(v) ? null : erro('escreve um número.');
  if (e.tipo === 'opcao')
    return opcoesDe(e, doc).some((o) => o.valor === v) ? null : erro('a escolha que estava já não existe. Escolhe outra.');
  if (e.tipo === 'lista' && Array.isArray(v)) {
    for (const [i, item] of v.entries()) {
      const problema = validar(e.item, item, doc, [...onde, e.rotulo, e.resumo(item, i, doc) || `N.º ${i + 1}`].filter(Boolean));
      if (problema) return problema;
    }
  }
  if (e.tipo === 'objeto' && eObjeto(v)) {
    for (const [chave, campo] of Object.entries(e.campos)) {
      const problema = validar(campo, v[chave], doc, [...onde, e.rotulo].filter(Boolean));
      if (problema) return problema;
    }
  }
  return null;
}

/** «equipa:juniores-u19» -> «equipa-juniores-u19», para a pasta das fotografias no bucket */
export const pastaSegura = (chave: string) =>
  chave
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
