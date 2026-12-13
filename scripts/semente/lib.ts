/**
 * Lógica pura da semente (gestao_tudo_dados.sql), sem dados do site:
 * datas, preços, texto das notícias, junção dos parceiros e escrita de SQL.
 */

import { lerData } from '../../src/components/noticias/datas.ts';

/** '8 Março 2026' -> '2026-03-08'; 'Junho, 2026' -> '2026-06-01', com `soMes` para o relatório */
export function dataISO(texto: string): { iso: string; soMes: boolean } {
  const d = lerData(texto);
  if (!d) throw new Error(`Data que não se lê: «${texto}»`);
  const dia = d.dia ?? 1;
  const data = new Date(Date.UTC(d.ano, d.mes - 1, dia));
  if (data.getUTCMonth() !== d.mes - 1 || data.getUTCDate() !== dia) throw new Error(`Data que não existe: «${texto}»`);
  return { iso: data.toISOString().slice(0, 10), soMes: d.dia === null };
}

/** «Sob Consulta» e afins -> null; '25,50 €', '€ 1.250,00', '12.5' -> número. Outro texto falha. */
export function lerPreco(texto: string | null | undefined): number | null {
  const t = (texto ?? '').trim();
  if (!t || /consult|pedido|or[cç]amento/i.test(t)) return null;
  const n = t.replace(/€|eur(os)?|\s/gi, '');
  // Com pontos de milhar ('1.250' ou '1.250,00') os pontos saem; senão a vírgula é a casa decimal
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(n)) return Number(n.replace(/\./g, '').replace(',', '.'));
  if (/^\d+([.,]\d{1,2})?$/.test(n)) return Number(n.replace(',', '.'));
  throw new Error(`Preço que não se percebe: «${texto}»`);
}

/** Sem repetidos nem vazios, pela ordem */
export const unicos = (lista: (string | null | undefined)[]): string[] => [
  ...new Set(lista.filter((s): s is string => !!s?.trim())),
];

const comparavel = (t: string) => t.replace(/\s+/g, ' ').trim().toLowerCase();

/**
 * O texto da notícia como o site o mostra hoje (NewsDetailPage): o corpo, com o resumo
 * à frente quando o corpo não o repete; sem corpo, o resumo. `limpar` é o limparTexto do site.
 */
export function textoNoticia(content: string | undefined, excerpt: string, limpar: (t: string) => string): string {
  const resumo = excerpt.trim();
  const corpo = (content ?? '').trim();
  const limpo = corpo.split(/\n\s*\n/).map(limpar).filter(Boolean);
  if (!limpo.length) return resumo;
  const inicio = comparavel(limpar(resumo)).slice(0, 60).replace(/[\s.,;:!?]+$/, '');
  return !inicio || comparavel(limpo.join(' ')).includes(inicio) ? corpo : `${resumo}\n\n${corpo}`;
}

// ── Parceiros ────────────────────────────────────────────────

export interface Fonte {
  nome: string;
  nivel?: string | null;
  logo?: string | null;
  fundo?: string | null;
  sitio?: string | null;
}

export interface Parceiro {
  nome: string;
  logo: string | null;
  fundo: string | null;
  sitio: string | null;
  nivel: string | null;
  na_cup: boolean;
  ordem: number;
  /** Todas as grafias juntadas, a primeira é o nome */
  grafias: string[];
}

/** Sem acentos, minúsculas, só letras e números: 'FDM CARTERET, NJ' e 'FDM Carteret, NJ' dão o mesmo */
const chaveNome = (nome: string) =>
  nome
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/**
 * Uma linha por marca, a partir da lista da época (SPONSORS), das marcas da Cup na página de
 * patrocinadores (MARCAS_CUP) e dos patrocinadores da página da Cup. Junta pelo nome sem acentos
 * nem pontuação e pelas grafias de `mesmos`, juntadas à mão. O nome é o da época, senão o primeiro
 * da Cup. A ordem é a da página da Cup e depois a da época: assim a página da Cup e cada nível
 * da época ficam pela ordem de hoje.
 */
export function juntarParceiros(
  { epoca, marcasCup, cup }: { epoca: Fonte[]; marcasCup: Fonte[]; cup: Fonte[] },
  tratados: Record<string, { src?: string; fundo?: string }>,
  mesmos: string[][],
): Parceiro[] {
  const apelido = new Map(mesmos.flatMap((g) => g.map((n) => [chaveNome(n), chaveNome(g[0])] as const)));
  const grupos = new Map<string, { fontes: Record<'epoca' | 'marcasCup' | 'cup', { f: Fonte; i: number } | undefined>; grafias: string[] }>();

  for (const [lista, fontes] of [['epoca', epoca], ['marcasCup', marcasCup], ['cup', cup]] as const) {
    fontes.forEach((f, i) => {
      const chave = chaveNome(f.nome);
      const k = apelido.get(chave) ?? chave;
      const g = grupos.get(k) ?? { fontes: { epoca: undefined, marcasCup: undefined, cup: undefined }, grafias: [] };
      g.fontes[lista] ??= { f, i };
      if (!g.grafias.includes(f.nome)) g.grafias.push(f.nome);
      grupos.set(k, g);
    });
  }

  const ordem = ({ fontes }: { fontes: Record<string, { i: number } | undefined> }) =>
    [fontes.cup?.i, fontes.marcasCup?.i, fontes.epoca?.i].map((i) => i ?? Infinity);
  const antes = (a: number[], b: number[]) => {
    const k = a.findIndex((x, i) => x !== b[i]);
    return k < 0 ? 0 : a[k] < b[k] ? -1 : 1;
  };

  return [...grupos.values()]
    .sort((a, b) => antes(ordem(a), ordem(b)))
    .map(({ fontes, grafias }, i) => {
      const lidas = [fontes.epoca, fontes.marcasCup, fontes.cup].flatMap((x) => (x ? [x.f] : []));
      const tratado = grafias.map((n) => tratados[n]).filter(Boolean);
      return {
        nome: grafias[0],
        logo: tratado.find((t) => t.src)?.src ?? fontes.epoca?.f.logo ?? fontes.cup?.f.logo ?? null,
        fundo: tratado.find((t) => t.fundo)?.fundo ?? fontes.cup?.f.fundo ?? null,
        sitio: lidas.find((f) => f.sitio)?.sitio ?? null,
        nivel: fontes.epoca?.f.nivel ?? null,
        na_cup: !!(fontes.marcasCup || fontes.cup),
        ordem: i + 1,
        grafias,
      };
    });
}

// ── SQL ──────────────────────────────────────────────────────
// O ficheiro gerado liga standard_conforming_strings: dentro de '...' só a aspa se escapa.

/** Texto como literal SQL; NUL e meios emoji (surrogates soltos) o Postgres não guarda, por isso falham */
export function literal(texto: string): string {
  if (texto.includes('\u0000') || !texto.isWellFormed()) throw new Error(`Texto que o Postgres não guarda: ${JSON.stringify(texto)}`);
  return `'${texto.replaceAll("'", "''")}'`;
}

export function valor(v: string | number | boolean | null | string[]): string {
  if (v === null) return 'NULL';
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) throw new Error(`Número inválido: ${v}`);
    return String(v);
  }
  if (Array.isArray(v)) return v.length ? `ARRAY[${v.map(literal).join(', ')}]::text[]` : "'{}'::text[]";
  return literal(v);
}

/** JSON.stringify perdia funções e passava NaN a null sem avisar: aqui falha */
export function jsonb(dados: unknown): string {
  const texto = JSON.stringify(dados, (chave, v) => {
    if (typeof v === 'function' || typeof v === 'symbol' || typeof v === 'bigint') throw new Error(`Valor que o JSON não guarda em «${chave}»`);
    if (typeof v === 'number' && !Number.isFinite(v)) throw new Error(`Número inválido em «${chave}»: ${v}`);
    return v;
  });
  return `${literal(texto)}::jsonb`;
}
