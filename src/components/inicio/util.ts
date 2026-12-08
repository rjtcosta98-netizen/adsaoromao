import { SQUAD_DATA } from '../../constants';
import { slugEscalao } from '../../lib/escaloes';

/** "Juniores U19" -> "Juniores Sub-19", como o clube escreve os escalões */
export const rotuloEscalao = (nome: string) => nome.replace(/\bU(\d+)\b/g, 'Sub-$1');

// Slugs das páginas de equipa que existem (chaves do SQUAD_DATA)
const SLUGS = new Set(Object.keys(SQUAD_DATA).map(slugEscalao));

/** Rota da página de equipa de um escalão do zerozero, se existir */
export function rotaEquipa(escalao: string, separador: 'jogos' | 'classificacao' | 'plantel' = 'jogos'): string | null {
  const slug = slugEscalao(escalao);
  return SLUGS.has(slug) ? `/equipas/${slug}#${separador}` : null;
}

/** Tira emojis e símbolos decorativos dos títulos (ex.: estrelas) */
export const limparTitulo = (texto: string) =>
  texto.replace(/[\p{Extended_Pictographic}️]/gu, '').replace(/\s{2,}/g, ' ').trim();

/** "CLUBE" -> "Clube" */
export const capitalizar = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();

/** "Maio, 2026" -> "Maio 2026" */
export const dataNoticia = (texto: string) => texto.replace(/,\s*/g, ' ').trim();
