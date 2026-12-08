import { ESTADIO, equipasDoJogo, type Jogo } from '../../lib/jogos';
import { rotuloEscalao } from './util';

/*
 * Hora dos jogos e ficheiro .ics, tudo no browser.
 *
 * As horas do zerozero são de Portugal continental: o instante do pontapé de
 * saída calcula-se em Europe/Lisbon, para a contagem estar certa mesmo a quem
 * abre o site noutro fuso horário.
 */

const FUSO = 'Europe/Lisbon';
/** Duração usada no calendário: o zerozero não dá a hora de fim */
const DURACAO_HORAS = 2;

const formatoLisboa = new Intl.DateTimeFormat('en-GB', {
  timeZone: FUSO,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

/** Diferença, em ms, entre a hora de Lisboa e UTC num dado instante */
function desvioLisboa(instante: number): number {
  const p: Record<string, number> = {};
  for (const { type, value } of formatoLisboa.formatToParts(new Date(instante))) p[type] = Number(value);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - instante;
}

/** Instante (ms) do início do jogo, ou null se a hora ainda não é conhecida */
export function inicioDoJogo(jogo: Pick<Jogo, 'data' | 'hora'>): number | null {
  if (!jogo.hora) return null;
  const [a, m, d] = jogo.data.split('-').map(Number);
  const [h, min] = jogo.hora.split(':').map(Number);
  const relogio = Date.UTC(a, m - 1, d, h, min);
  // Duas passagens acertam os dias de mudança de hora.
  let instante = relogio - desvioLisboa(relogio);
  instante = relogio - desvioLisboa(instante);
  return instante;
}

const dois = (n: number) => String(n).padStart(2, '0');

/** Data e hora de parede no formato iCalendar: 20261213T150000 */
const relogioICS = (ms: number) => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}${dois(d.getUTCMonth() + 1)}${dois(d.getUTCDate())}T${dois(d.getUTCHours())}${dois(d.getUTCMinutes())}00`;
};

const dataICS = (ms: number) => relogioICS(ms).slice(0, 8);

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

// Regras de hora de verão de Portugal continental
const VTIMEZONE = [
  'BEGIN:VTIMEZONE',
  `TZID:${FUSO}`,
  'BEGIN:STANDARD',
  'DTSTART:19701025T020000',
  'TZOFFSETFROM:+0100',
  'TZOFFSETTO:+0000',
  'TZNAME:WET',
  'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
  'END:STANDARD',
  'BEGIN:DAYLIGHT',
  'DTSTART:19700329T010000',
  'TZOFFSETFROM:+0000',
  'TZOFFSETTO:+0100',
  'TZNAME:WEST',
  'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
  'END:DAYLIGHT',
  'END:VTIMEZONE',
];

/** Conteúdo do ficheiro .ics de um jogo */
export function icsDoJogo(jogo: Jogo, agora: Date = new Date()): string {
  const [casa, fora] = equipasDoJogo(jogo);
  const [a, m, d] = jogo.data.split('-').map(Number);
  const linhas = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AD Sao Romao//Jogos//PT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];

  if (jogo.hora) {
    const [h, min] = jogo.hora.split(':').map(Number);
    const inicio = Date.UTC(a, m - 1, d, h, min);
    linhas.push(...VTIMEZONE, 'BEGIN:VEVENT');
    linhas.push(`DTSTART;TZID=${FUSO}:${relogioICS(inicio)}`);
    linhas.push(`DTEND;TZID=${FUSO}:${relogioICS(inicio + DURACAO_HORAS * 3_600_000)}`);
  } else {
    // Sem hora marcada: evento de dia inteiro
    const dia = Date.UTC(a, m - 1, d);
    linhas.push('BEGIN:VEVENT');
    linhas.push(`DTSTART;VALUE=DATE:${dataICS(dia)}`);
    linhas.push(`DTEND;VALUE=DATE:${dataICS(dia + 86_400_000)}`);
  }

  const carimbo = agora.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  linhas.push(`UID:jogo-${jogo.zz_match_id}@adsaoromao.pt`, `DTSTAMP:${carimbo}`);
  linhas.push(`SUMMARY:${escapar(`${casa} × ${fora} (${rotuloEscalao(jogo.escalao)})`)}`);
  if (jogo.casa) linhas.push(`LOCATION:${escapar(`${ESTADIO}, São Romão`)}`);
  if (jogo.competicao) linhas.push(`DESCRIPTION:${escapar(jogo.competicao)}`);
  linhas.push('END:VEVENT', 'END:VCALENDAR');

  return linhas.map(dobrar).join('\r\n') + '\r\n';
}

/** Descarrega o .ics: o telemóvel ou o computador oferecem-se para o juntar ao calendário */
export function descarregarICS(jogo: Jogo) {
  const blob = new Blob([icsDoJogo(jogo)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `adsr-${jogo.data}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
