import { GALLERY_VIDEOS } from '../constants';
import type { SquadSection } from '../types';
import { ESCALOES as ESCALOES_EQUIPAS, TROFEUS, MELHOR_JOGADOR, FOTOS_GRUPO, type Trofeu, type FotoGrupo } from '../components/equipas/dados';
import { FOTOS, DOCUMENTARIO, FICHA, SENIORES, FORMACAO, PALMARES_SENIORES, PALMARES_FORMACAO, MANDATO, PRESIDENTE, ORGAOS } from '../components/clube/dados';
import { DIAS_2027, DATAS_2027, CARTAZ_2027, MASCOTE, NOTICIA, PADRINHO, PREMIADOS, CLUBES, ESCALOES as ESCALOES_CUP } from '../components/cup/dados';

/*
 * As partes do site que a gestão muda na tabela `conteudos`, uma linha por chave.
 * Cada valor aqui é o que o site mostra hoje: serve de semente (gestao_tudo_dados.sql),
 * de reserva quando o Supabase não responde e de ponto de partida no editor da gestão.
 * Sem imports do Supabase nem do React: o gerador da semente corre isto no Node.
 */

export interface EquipaEditavel {
  secoes: SquadSection[];
  trofeus: Trofeu[];
  /** Fotografia de grupo; `ficheiro` é o nome em public/images/plantel ou um endereço completo */
  foto: FotoGrupo | null;
}

export interface ClubeCup {
  chave: string;
  nome: string;
  logo: string | null;
}

export interface EscalaoCup {
  id: string;
  nome: string;
  equipas: { clube: string; sufixo?: string; nome?: string }[];
}

/** `equipa:seniores`, `equipa:juniores-u19`... pelo slug de /equipas */
export const chaveEquipa = (slug: string) => `equipa:${slug}` as const;

const EQUIPAS = Object.fromEntries(
  ESCALOES_EQUIPAS.map((e) => [
    chaveEquipa(e.slug),
    { secoes: e.secoes, trofeus: TROFEUS[e.chave] ?? [], foto: FOTOS_GRUPO[e.chave] ?? null } satisfies EquipaEditavel,
  ]),
) as Record<`equipa:${string}`, EquipaEditavel>;

// Object.assign e não spread: o spread perde a chave em template e `Chave` deixava de ter `equipa:<slug>`
export const RESERVAS = Object.assign({
  videos: GALLERY_VIDEOS,
  melhor_jogador: MELHOR_JOGADOR,
  'clube:geral': { fotos: FOTOS, documentario: DOCUMENTARIO, ficha: FICHA },
  'clube:seniores': SENIORES,
  'clube:formacao': FORMACAO,
  'clube:palmares': { seniores: PALMARES_SENIORES, formacao: PALMARES_FORMACAO },
  'clube:orgaos': { mandato: MANDATO, presidente: PRESIDENTE, orgaos: ORGAOS },
  'cup:2027': {
    dias: DIAS_2027,
    datas: DATAS_2027,
    /** Contagem decrescente: do início do primeiro dia ao fim do último, hora de Lisboa */
    inicio: '2027-06-10T00:00:00+01:00',
    fim: '2027-06-21T00:00:00+01:00',
    cartaz: CARTAZ_2027,
    mascote: MASCOTE,
  },
  'cup:2026': { noticia: NOTICIA, padrinho: PADRINHO, premiados: PREMIADOS },
  'cup:clubes': {
    clubes: Object.entries(CLUBES).map(([chave, c]): ClubeCup => ({ chave, nome: c.nome, logo: c.logo })),
    escaloes: ESCALOES_CUP as EscalaoCup[],
  },
}, EQUIPAS);

export type Reservas = typeof RESERVAS;
export type Chave = keyof Reservas;

export { juntar } from './juntar';
