/**
 * Datas escritas à mão nos dados ("27 Setembro 2026", "Maio, 2026",
 * "18 Jan, 2026"): lê-as para ordenar e mostra-as num só formato,
 * dia, mês abreviado e ano ("27 set 2026"). Sem dia, fica "mai 2026".
 */

const ABREV = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export interface DataLida {
  ano: number;
  /** 1 = Janeiro */
  mes: number;
  dia: number | null;
}

export function lerData(texto: string): DataLida | null {
  let ano = 0;
  let mes = 0;
  let dia: number | null = null;
  const palavras = texto
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .split(/[\s,.]+/);
  for (const p of palavras) {
    if (/^\d{4}$/.test(p)) ano = Number(p);
    else if (/^\d{1,2}$/.test(p)) dia = Number(p);
    else if (!mes) {
      const i = ABREV.findIndex((a) => p.startsWith(a));
      if (i >= 0) mes = i + 1;
    }
  }
  return ano && mes ? { ano, mes, dia } : null;
}

/** "27 set 2026"; se o texto não se deixa ler, devolve-o como está */
export function dataTexto(texto: string): string {
  const d = lerData(texto);
  return d ? `${d.dia ? `${d.dia} ` : ''}${ABREV[d.mes - 1]} ${d.ano}` : texto;
}

/** Chave numérica para ordenar (sem dia conta como o início do mês) */
export function ordemData(texto: string): number {
  const d = lerData(texto);
  return d ? d.ano * 10000 + d.mes * 100 + (d.dia ?? 0) : 0;
}

/** Ordena do mais recente para o mais antigo, mantendo a ordem dos dados nos empates */
export function maisRecentes<T>(itens: T[], data: (item: T) => string): T[] {
  return itens
    .map((item, i) => ({ item, i, ordem: ordemData(data(item)) }))
    .sort((a, b) => b.ordem - a.ordem || a.i - b.i)
    .map((x) => x.item);
}
