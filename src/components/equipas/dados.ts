import { SQUAD_DATA } from '../../constants';
import type { SquadMember, SquadSection } from '../../types';
import { slugEscalao } from '../../lib/escaloes';
import type { Jogo } from '../../lib/jogos';
import type { LinhaClassificacao } from '../../lib/classificacoes';

/*
 * Dados da página de equipa: escalões, plantel, equipa técnica e troféus.
 * O plantel e a equipa técnica vêm do SQUAD_DATA; jogos e classificação
 * vêm do zerozero (Supabase) pelo nome do escalão que o sincronizador grava.
 */

export type ChaveEscalao = keyof typeof SQUAD_DATA;

export interface Escalao {
  chave: ChaveEscalao;
  slug: string;
  /** "Juniores" */
  nome: string;
  /** "Sub-19"; null nos seniores */
  idade: string | null;
  /** Nome do escalão nas tabelas `jogos` e `classificacoes` (scripts/lib/zerozero.ts) */
  zerozero: string;
  formacao: boolean;
  secoes: SquadSection[];
}

const DEFINICAO: Array<[ChaveEscalao, string, string | null, string]> = [
  ['SENIORES', 'Seniores', null, 'Seniores'],
  ['JUNIORES (U19)', 'Juniores', 'Sub-19', 'Juniores U19'],
  ['JUVENIS (U16)', 'Juvenis', 'Sub-16', 'Juvenis U16'],
  ['INICIADOS (U14)', 'Iniciados', 'Sub-14', 'Iniciados U14'],
  ['INFANTIS (U12)', 'Infantis', 'Sub-12', 'Infantis U12'],
  ['BENJAMINS (U10)', 'Benjamins', 'Sub-10', 'Benjamins U10'],
  ['TRAQUINAS (U8)', 'Traquinas', 'Sub-8', 'Traquinas U8'],
];

export const ESCALOES: Escalao[] = DEFINICAO.map(([chave, nome, idade, zerozero]) => ({
  chave,
  slug: slugEscalao(chave),
  nome,
  idade,
  zerozero,
  formacao: chave !== 'SENIORES',
  secoes: SQUAD_DATA[chave] as SquadSection[],
}));

export const escalaoPorSlug = (slug: string) => ESCALOES.find((e) => e.slug === slug);

/** "Juniores Sub-19" */
export const nomeCompleto = (e: Escalao) => (e.idade ? `${e.nome} ${e.idade}` : e.nome);

/** O que os painéis recebem: o escalão e os dados do zerozero já filtrados */
export interface DadosEquipa {
  escalao: Escalao;
  proximos: Jogo[];
  resultados: Jogo[];
  jogosACarregar: boolean;
  jogosErro: boolean;
  tabela: LinhaClassificacao[];
  tabelaACarregar: boolean;
  tabelaErro: boolean;
}

export const SEPARADORES = [
  { id: 'plantel', rotulo: 'Plantel' },
  { id: 'jogos', rotulo: 'Jogos' },
  { id: 'classificacao', rotulo: 'Classificação' },
  { id: 'equipa-tecnica', rotulo: 'Equipa técnica' },
  { id: 'trofeus', rotulo: 'Troféus' },
] as const;

export type Separador = (typeof SEPARADORES)[number]['id'];

const secao = (e: Escalao, titulo: string) => e.secoes.find((s) => s.title === titulo)?.members ?? [];

export const equipaTecnica = (e: Escalao): SquadMember[] => secao(e, 'Equipa Técnica');

/** Treinadores principais (o SQUAD_DATA usa «Treinador» e «Treinador Principal») */
export const treinadores = (e: Escalao) => equipaTecnica(e).filter((m) => /^treinador( principal)?$/i.test(m.role));

const FUNCOES: Record<string, string> = {
  Treinador: 'Treinador principal',
  'Treinador Principal': 'Treinador principal',
  'Treinador Adjunto': 'Treinador adjunto',
  'Analista & Tr. GR': 'Analista e treinador de guarda-redes',
  'Coordenador Formação': 'Coordenador da formação',
};

/** Função por extenso; sem função no código fica «Equipa técnica» */
export const funcao = (role: string) => FUNCOES[role] ?? (role.trim() || 'Equipa técnica');

/** Cartazes oficiais do plantel da formação */
export const cartazes = (e: Escalao) => e.secoes.flatMap((s) => s.members).filter((m) => m.isPromoCard);

const sentenca = (t: string) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();

const SINGULAR: Record<string, string> = {
  'Guarda-Redes': 'Guarda-redes',
  Defesas: 'Defesa',
  Médios: 'Médio',
  Avançados: 'Avançado',
};

export interface Jogador {
  id: number;
  nome: string;
  posicao: string;
  imagem: string;
  reforco: boolean;
}

export interface GrupoPlantel {
  titulo: string;
  jogadores: Jogador[];
}

/**
 * Plantel sénior por posições. Os reforços não têm posição no SQUAD_DATA,
 * por isso ficam num grupo próprio em vez de dentro de cada posição.
 */
export function plantelPorPosicao(e: Escalao): GrupoPlantel[] {
  return e.secoes
    .filter((s) => s.title !== 'Equipa Técnica' && !s.members.some((m) => m.isPromoCard))
    .map((s) => {
      const reforco = s.title === 'Novas Contratações';
      return {
        titulo: reforco ? 'Reforços' : sentenca(s.title),
        jogadores: s.members.map((m) => ({
          id: m.id,
          nome: m.name,
          // Reforços sem posição no código: a etiqueta «Reforço» basta
          posicao: m.role ? sentenca(m.role) : reforco ? '' : SINGULAR[s.title] ?? sentenca(s.title),
          imagem: m.image,
          reforco,
        })),
      };
    });
}

export interface Trofeu {
  titulo: string;
  vezes: number;
  epocas: string[];
  nota?: string;
}

// Vindos da página antiga (TROPHIES_BY_CATEGORY). Os Benjamins ficam sem
// troféus: o código antigo repetia neles os dos Infantis.
export const TROFEUS: Partial<Record<ChaveEscalao, Trofeu[]>> = {
  SENIORES: [
    { titulo: 'Campeão Distrital 1ª Divisão', vezes: 4, epocas: ['1981/82', '1987/88', '1995/96', '1997/98'] },
    {
      titulo: 'Presenças no Campeonato Nacional',
      vezes: 5,
      epocas: ['1982/83', '1983/84', '1988/89', '1996/97', '1998/99'],
    },
    { titulo: 'Presenças na Taça de Portugal', vezes: 4, epocas: ['1982/83', '1983/84', '1988/89 (1/16)', '1998/99'] },
    { titulo: 'Campeão Distrital 2ª Divisão', vezes: 2, epocas: ['2012/13', '2015/16'] },
  ],
  'JUVENIS (U16)': [
    { titulo: 'Campeão Distrital de Juvenis', vezes: 1, epocas: ['2009/10'], nota: 'AF Guarda' },
  ],
  'INFANTIS (U12)': [
    {
      titulo: 'Campeão Distrital de Infantis',
      vezes: 4,
      epocas: ['2010/11', '2012/13', '2014/15', '2024/25'],
    },
  ],
};

// Jogador do ano 25/26, escolhido na votação dos adeptos.
export const MELHOR_JOGADOR = {
  epoca: '25/26',
  nome: 'Rafael Santos',
  posicao: 'Guarda-redes',
  imagem: '/images/vencedor.png',
};

export const FOTO_SENIORES = 'https://ik.imagekit.io/elementgroup/ADSR/Equipa%20ADSR';

export interface FotoGrupo {
  /** public/images/plantel/<ficheiro>.jpg (1600 px) e <ficheiro>-800.jpg, ou um endereço completo (fotoGrupo.ts) */
  ficheiro: string;
  /** Altura da versão de 1600 px */
  altura: number;
  /** Altura do recorte 2:1 do cabeçalho (object-position): o grupo inteiro, das cabeças aos pés */
  foco: string;
}

// Fotografias oficiais de grupo de cada escalão. Sem fotografia, o cabeçalho
// volta ao cartaz do plantel (formação) ou à FOTO_SENIORES.
export const FOTOS_GRUPO: Partial<Record<ChaveEscalao, FotoGrupo>> = {
  SENIORES: { ficheiro: 'seniores', altura: 1066, foco: '68%' },
  'JUNIORES (U19)': { ficheiro: 'sub19', altura: 1066, foco: '74%' },
  'JUVENIS (U16)': { ficheiro: 'sub16', altura: 1043, foco: '58%' },
  'INICIADOS (U14)': { ficheiro: 'sub14', altura: 1053, foco: '75%' },
  'INFANTIS (U12)': { ficheiro: 'sub12', altura: 1066, foco: '66%' },
  'BENJAMINS (U10)': { ficheiro: 'sub10', altura: 1066, foco: '70%' },
  // Foto apertada (o grupo ocupa dois terços da altura): 31% deixa a mesma margem sobre as cabeças e sob os pés
  'TRAQUINAS (U8)': { ficheiro: 'sub8', altura: 1084, foco: '31%' },
};

/** Cores das zonas da tabela; só os seniores têm subida, taça e descida */
export const ZONAS = {
  promocao: { cor: '#1f9d55', legenda: 'Campeão: promoção ao Campeonato de Portugal', estado: 'Zona de promoção' },
  taca: { cor: '#2f6fd6', legenda: 'Qualificação para a Taça de Portugal', estado: 'Zona de Taça de Portugal' },
  descida: { cor: '#d64545', legenda: 'Despromoção', estado: 'Zona de descida' },
} as const;

export type Zona = keyof typeof ZONAS;

/** Mesmas regras da tabela do Início (Standings): 1º sobe, 2º vai à taça, os dois últimos descem */
export function zona(posicao: number, total: number, seniores: boolean): Zona | null {
  if (!seniores) return null;
  if (posicao === 1) return 'promocao';
  if (posicao === 2) return 'taca';
  if (posicao >= total - 1) return 'descida';
  return null;
}
