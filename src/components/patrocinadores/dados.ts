// Dados do media kit, todos tirados do código atual (constants.ts e a lista da página anterior).
import { SPONSORS } from '../../constants';

export interface Marca {
  nome: string;
  sitio?: string;
}

/** Níveis e ordem do rodapé: são decisão do clube */
const NIVEIS = [
  { categoria: 'Sponsor Principal', etiqueta: 'Principal' },
  { categoria: 'Parceiro Gold', etiqueta: 'Gold' },
  { categoria: 'Patrocinador Técnico', etiqueta: 'Técnico' },
  { categoria: 'Parceiro Silver', etiqueta: 'Silver' },
];

/** Sítios das marcas, os mesmos da página anterior; as que lá tinham «#» ficam sem ligação */
const SITIOS: Record<string, string> = {
  'Element Group - Solutions': 'https://elementgroup.pt',
  'Element Group - Soluções Digitais': 'https://elementgroup.pt',
  'CDT Equipamentos': 'https://www.cdt-equipamentos.com/',
  'Alves Bandeira': 'https://www.alvesbandeira.pt/pt/',
  Climahotel: 'https://climahotel.pt/',
  'Jornal Santa Marinha': 'https://jornalsantamarinha.com/',
};

const marca = (nome: string): Marca => ({ nome, sitio: SITIOS[nome] });

/** Patrocinadores da época, por nível */
export const DA_EPOCA = NIVEIS.flatMap(({ categoria, etiqueta }) =>
  SPONSORS.filter((s) => s.category === categoria).map((s) => ({ ...marca(s.name), etiqueta, logo: s.imageUrl })),
);

export const APOIOS_LOCAIS = SPONSORS.filter((s) => s.category === 'Apoio Local').map((s) => marca(s.name));

/** Patrocinadores da ADSR Cup, pela ordem da página anterior */
export const MARCAS_CUP = [
  'Element Group - Soluções Digitais',
  'CDT Equipamentos',
  'FDM CARTERET, NJ',
  'Alves Bandeira',
  'Climahotel',
  'Mota e Mota - Santa Eulália',
  'Matias Nature',
  'Cabeça da Velha - Restaurante',
  'Casa Albuquerque',
  'Padeirinhas da Estrela',
  'Radar da Sorte - Lotarias e Jogos, LDA',
  'Clínica de Fisioterapia - Daniela Abreu',
  'Ricky - Música e Animação',
  'Maquiseia',
  'Montês Gin',
  'Beijo gelado',
  'Ricardo Mota Félix - Mecânica Auto',
  'Armando Pereira',
  'Grupo Martinauto',
  'VISOR - Estúdios fotógrafos',
  'Intermarché - São Romão',
  'Garcia & Gouveia - Serralharia Civil',
  'EXPLISEIA - Centro de Explicações',
].map(marca);

/** «https://www.exemplo.pt/x» passa a «exemplo.pt» */
export const dominio = (url: string) => new URL(url).hostname.replace(/^www\./, '');

export const FOCO =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400';

/** Sobre fundo claro o amarelo quase não se vê: o contorno passa a navy */
export const FOCO_CLARO =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900';
