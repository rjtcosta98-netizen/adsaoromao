import type { NewsItem } from '../../types';
import { getPageRoute } from '../../lib/routes';

/** Domínio público do site, o mesmo das meta og */
export const SITE = 'https://www.adsaoromao.pt';

const ESTRELA = String.fromCodePoint(0x2b50);
const VS16 = String.fromCodePoint(0xfe0f);
const ZWJ = String.fromCodePoint(0x200d);
const ESTRELAS = new RegExp(`(?:${ESTRELA}${VS16}?)+`, 'gu');
const EMOJI = /\p{Extended_Pictographic}/gu;

/**
 * Texto dos dados sem emoji: as estrelas da certificação passam a
 * "3 estrelas" e os restantes emoji saem. Os dados ficam como estão.
 */
export function limparTexto(texto: string): string {
  return texto
    .replace(ESTRELAS, (m) => {
      const n = [...m].filter((c) => c === ESTRELA).length;
      return `${n} ${n === 1 ? 'estrela' : 'estrelas'}`;
    })
    .replace(EMOJI, '')
    .split(VS16)
    .join('')
    .split(ZWJ)
    .join('')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/ +([,.!?;:])/g, '$1')
    .trim();
}

/** "CLUBE" -> "Clube" */
export const nomeCategoria = (c: string) => c.charAt(0).toLocaleUpperCase('pt-PT') + c.slice(1).toLocaleLowerCase('pt-PT');

/** Parágrafos do corpo, já limpos */
export const paragrafos = (texto: string) =>
  texto
    .split(/\x0A\s*\x0A/)
    .map(limparTexto)
    .filter(Boolean);

/** Minutos de leitura a 200 palavras por minuto, no mínimo 1 */
export function minutosLeitura(texto: string): number {
  const palavras = texto.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(palavras / 200));
}

export const urlNoticia = (n: NewsItem) => `${SITE}${getPageRoute('noticia-detalhe', n.id)}`;

export const partilhaWhatsApp = (titulo: string, url: string) =>
  `https://wa.me/?text=${encodeURIComponent(`${titulo} ${url}`)}`;

export const partilhaFacebook = (url: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;

/** Copia para a área de transferência; devolve false se o navegador não deixar */
export async function copiarTexto(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    return false;
  }
}
