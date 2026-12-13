import { ESTADIO } from '@/lib/jogos';
import type { Reservas } from '@/lib/reservas';
import { PAGINA } from './dados';
import { diaICS } from './datas';

/*
 * Ficheiro .ics da ADSR Cup 2027, feito no browser: um evento de dia inteiro
 * por bloco do cartaz (o feriado e cada fim de semana), porque as horas dos
 * jogos ainda não foram anunciadas.
 */

/** O que o .ics usa da edição de 2027 (cup:2027): os blocos de dias e o início, que dá o ano e o mês */
type Cup2027 = Pick<Reservas['cup:2027'], 'dias' | 'inicio'>;

const escapar = (texto: string) =>
  texto.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** Dobra as linhas a 75 octetos (UTF-8), sem partir carateres */
function dobrar(linha: string): string {
  const codificador = new TextEncoder();
  const partes: string[] = [];
  let atual = '';
  let octetos = 0;
  for (const c of linha) {
    const n = codificador.encode(c).length;
    const limite = partes.length === 0 ? 75 : 74; // as continuações começam por um espaço
    if (octetos + n > limite) {
      partes.push(atual);
      atual = '';
      octetos = 0;
    }
    atual += c;
    octetos += n;
  }
  partes.push(atual);
  return partes.join('\r\n ');
}

/** Conteúdo do .ics com os três blocos de dias */
export function icsDaCup({ dias: blocos, inicio }: Cup2027, agora: Date = new Date()): string {
  const carimbo = agora.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const linhas = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AD Sao Romao//ADSR Cup//PT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];

  blocos.forEach(({ dias }, i) => {
    // No dia inteiro o fim é exclusivo: o dia a seguir ao último
    linhas.push(
      'BEGIN:VEVENT',
      `UID:adsr-cup-2027-${i + 1}@adsaoromao.pt`,
      `DTSTAMP:${carimbo}`,
      `DTSTART;VALUE=DATE:${diaICS(inicio, dias[0].dia)}`,
      `DTEND;VALUE=DATE:${diaICS(inicio, dias[dias.length - 1].dia + 1)}`,
      'SUMMARY:ADSR Cup 2027',
      `LOCATION:${escapar(`${ESTADIO}, São Romão, Seia`)}`,
      `DESCRIPTION:${escapar(`Torneio de futebol de formação da AD São Romão. Horários por anunciar em ${PAGINA}`)}`,
      `URL:${PAGINA}`,
      'END:VEVENT'
    );
  });
  linhas.push('END:VCALENDAR');

  return linhas.map(dobrar).join('\r\n') + '\r\n';
}

/** Descarrega um ficheiro do próprio site com o nome dado */
export function descarregar(href: string, nome: string) {
  const a = document.createElement('a');
  a.href = href;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** Descarrega o .ics: o telemóvel ou o computador oferecem-se para o juntar ao calendário */
export function guardarDatas(cup: Cup2027) {
  const url = URL.createObjectURL(new Blob([icsDaCup(cup)], { type: 'text/calendar;charset=utf-8' }));
  descarregar(url, 'adsr-cup-2027.ics');
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
