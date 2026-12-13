/*
 * Datas do .ics da ADSR Cup, à parte de calendario.ts para se testarem no Node:
 * sem imports, como src/lib/juntar.ts.
 */

/**
 * Dia do cartaz no formato do .ics: "2027-06-10T00:00:00+01:00" e 20 dão "20270620".
 * O ano e o mês saem do texto do início (não da hora UTC); um dia para lá do fim do mês passa ao seguinte.
 */
export function diaICS(inicio: string, dia: number): string {
  const [ano, mes] = inicio.split('-').map(Number);
  return new Date(Date.UTC(ano, mes - 1, dia)).toISOString().slice(0, 10).replace(/-/g, '');
}
