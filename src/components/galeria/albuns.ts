import { useMemo } from 'react';
import { GALLERY_ALBUMS } from '../../constants';
import { CLUBE } from '../../lib/jogos';
import { type AlbumBruto, useConteudo } from '../../lib/conteudo';
import { epocaCurta, epocaDesportiva } from '../../lib/epoca';
import { escolher } from '../../lib/escolher';
import { getPageRoute } from '../../lib/routes';
import { dataTexto, lerData, maisRecentes } from '../noticias/datas';

/**
 * Os álbuns dos dados escrevem título, jogo e competição de formas
 * diferentes ("SENIORES: ADSR VS SC CELORICENSE", "SUB14 - X vs Y").
 * Aqui passam a um só padrão: casa × visitante, competição, escalão,
 * época e data. O escalão e a época deduzem-se do texto e da data,
 * porque os dados não os guardam à parte. Os álbuns publicados na gestão
 * chegam no mesmo formato e podem trazer o escalão escolhido.
 */

export interface Album {
  id: number;
  /** "AD São Romão × UD Os Pinhelenses", ou o nome do evento */
  titulo: string;
  competicao: string;
  /** "Seniores", "Sub-14"... ou null quando o texto não o diz */
  escalao: string | null;
  /** "26/27" */
  epoca: string | null;
  /** "27 set 2026" */
  data: string;
  capa: string;
  /** `mini`: a mesma fotografia mais pequena, só nos álbuns da gestão */
  fotos: { id: number; url: string; mini?: string }[];
  rota: string;
}

const VS = /\s+vs\.?\s+/i;
const SEPARADOR = /\s+-\s+|:\s+/;
const PREPOSICOES = new Set(['de', 'da', 'do', 'dos', 'das', 'e', 'os', 'as', 'vs']);
const PALAVRAS = new Set(['fut', 'fun', 'era', 'são']);

/** Só mexe em texto todo em maiúsculas: "FORNOS DE ALGODRES" -> "Fornos de Algodres" */
function formatar(texto: string): string {
  const comSub = texto.replace(/(?<![\p{L}\d])SUB[\s-]?(\d{1,2})(?!\d)/giu, 'Sub-$1');
  if (/\p{Ll}/u.test(comSub.replace(/Sub-\d+/g, ''))) return comSub;
  let primeira = true;
  return comSub.replace(/[\p{Lu}\p{Ll}]+/gu, (p) => {
    const inicio = primeira;
    primeira = false;
    if (p === 'Sub' || p !== p.toLocaleUpperCase('pt-PT')) return p;
    const min = p.toLocaleLowerCase('pt-PT');
    const capital = min.charAt(0).toLocaleUpperCase('pt-PT') + min.slice(1);
    if (p === 'ADSR') return p;
    if (p.length >= 4 || PALAVRAS.has(min)) return capital;
    if (PREPOSICOES.has(min)) return inicio ? capital : min;
    // Siglas: SC, FC, NDS, AFG...
    return p;
  });
}

const nomeEquipa = (nome: string) => (/^(adsr|ad s[aã]o rom[aã]o)$/iu.test(nome.trim()) ? CLUBE : formatar(nome.trim()));

/** O escalão vem escrito no título ou na competição; a Taça de Honra é dos seniores */
function escalaoDe(texto: string): string | null {
  const sub = texto.match(/SUB[\s-]?(\d{1,2})/i);
  if (sub) return `Sub-${sub[1]}`;
  if (/SENIORES/i.test(texto) || /TA[ÇC]A DE HONRA/i.test(texto)) return 'Seniores';
  return null;
}

/** Parte "Prefixo - A vs B" ou "PREFIXO: A VS B" e fica com "A vs B" */
function semPrefixo(texto: string): string {
  const m = texto.match(SEPARADOR);
  if (!m || m.index === undefined) return texto;
  const esquerda = texto.slice(0, m.index);
  return VS.test(esquerda) ? texto : texto.slice(m.index + m[0].length);
}

function normalizar(a: AlbumBruto): Album {
  const titulo = a.title.trim();
  const subtitulo = a.subtitle.trim();
  const jogoNoSubtitulo = VS.test(subtitulo) && !VS.test(titulo);
  const jogo = jogoNoSubtitulo ? subtitulo : VS.test(titulo) ? semPrefixo(titulo) : null;

  let nome: string;
  let competicao: string;
  if (jogo) {
    const [casa, fora] = jogo.split(VS);
    nome = `${nomeEquipa(casa)} × ${nomeEquipa(fora ?? '')}`;
    competicao = jogoNoSubtitulo ? titulo : subtitulo;
  } else {
    // Sem jogo (ex.: Fut&Fun Kids): o título é o nome do evento
    nome = formatar(titulo.replace(/:\s*/g, ' '));
    competicao = subtitulo;
  }

  const lida = lerData(a.date);
  const epoca = lida ? epocaCurta(epocaDesportiva(new Date(lida.ano, lida.mes - 1, lida.dia ?? 1))) : null;

  return {
    id: a.id,
    titulo: nome,
    competicao: formatar(competicao.replace(/\s+-\s+/g, ', ')),
    escalao: a.escalao || (escalaoDe(titulo) ?? escalaoDe(subtitulo)),
    epoca,
    data: dataTexto(a.date),
    capa: a.coverImage,
    fotos: a.photos,
    rota: getPageRoute('album-detalhe', a.id),
  };
}

/** Todos os álbuns, do mais recente para o mais antigo */
export const ALBUNS: Album[] = maisRecentes(GALLERY_ALBUMS, (a) => a.date).map(normalizar);

/** Migrada a tabela, só os álbuns dela; antes disso ALBUNS com os publicados na gestão */
export function useAlbuns(): { albuns: Album[]; aCarregar: boolean } {
  const { albuns: remotos, manda, aCarregar } = useConteudo();
  const albuns = useMemo(() => {
    const lista = escolher<AlbumBruto>(remotos, GALLERY_ALBUMS, manda.albuns);
    return lista === GALLERY_ALBUMS ? ALBUNS : maisRecentes(lista, (a) => a.date).map(normalizar);
  }, [remotos, manda.albuns]);
  return { albuns, aCarregar };
}

/** Seniores primeiro, depois os Sub-N do mais velho para o mais novo */
export function ordenarEscaloes(escaloes: string[]): string[] {
  const peso = (e: string) => (e === 'Seniores' ? 100 : Number(e.replace(/\D/g, '')) || 0);
  return [...escaloes].sort((a, b) => peso(b) - peso(a));
}
