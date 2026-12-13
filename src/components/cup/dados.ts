/*
 * Dados da ADSR Cup. A edição de 2027 vem do cartaz do clube; a de 2026, da
 * página antiga (EventsSection), da notícia do anúncio (NEWS_ITEMS, id 6) e das
 * fotografias em public/images/ADSRCUP.
 */

import type { ClubeCup, EscalaoCup } from '../../lib/reservas';
import { irPara } from '../socios/dados';

// Edição de 2027: só o que o cartaz confirma. Escalões, horários e preços ainda não saíram.

/** Os cinco dias, como no cartaz: o feriado e os dois fins de semana */
export const DIAS_2027 = [
  { grupo: 'Feriado', dias: [{ semana: 'Qui', dia: 10 }] },
  { grupo: 'Fim de semana', dias: [{ semana: 'Sáb', dia: 12 }, { semana: 'Dom', dia: 13 }] },
  { grupo: 'Fim de semana', dias: [{ semana: 'Sáb', dia: 19 }, { semana: 'Dom', dia: 20 }] },
];
export const DATAS_2027 = '10, 12 e 13, 19 e 20 de junho de 2027';

// O cartaz do clube (2048×1137) e as versões leves para o ecrã
export const CARTAZ_2027 = {
  original: '/images/adsr-cup/cartaz-2027.jpg',
  webp800: '/images/adsr-cup/cartaz-2027-800.webp',
  webp1600: '/images/adsr-cup/cartaz-2027-1600.webp',
};
// A mascote do clube (TACA/mascote.png) sem as margens transparentes: 671×1068
export const MASCOTE = '/images/adsr-cup/mascote.webp';

// Mapa do estádio, o mesmo de «O Estádio» no Clube
export const COMO_CHEGAR = 'https://maps.app.goo.gl/SKtjuHyhzjYa8MuL8';
export const PAGINA = 'https://www.adsaoromao.pt/adsr-cup';

/** Desce até à inscrição e passa o foco para o primeiro canal, para quem usa teclado ou leitor de ecrã */
export function irParaInscricao() {
  irPara('inscricao');
  document.querySelector<HTMLAnchorElement>('#inscricao ul a')?.focus({ preventScroll: true });
}

// Edição de 2026, a IV

export const NOTICIA = { to: '/noticias/6' };

export const PADRINHO = {
  capa: '/images/TACA/tomas-silva-padrinho.jpg',
  video:
    'https://res.cloudinary.com/db3y3teyv/video/upload/v1779829309/AQOFtywr8q-Xf38UBu3YxGzXKM4jamH8CRL5T2OU8chTX8YoCNkV2fkcICN5ab6h286AjHIz58cYFBk45kK4ErAp5KfZ1WgvKex7xdXCiS1Ijw_ke3g3e.mp4',
};

/** As fotografias do Sub-12 já publicadas, pela ordem da galeria */
export const PREMIADOS = [
  {
    titulo: 'Campeões Sub-12',
    foto: '/images/ADSRCUP/sub12campeos.jpg',
    alt: 'A equipa campeã do Sub-12 a erguer a taça atrás do cartaz «Vencedores A.D.S.R. Cup 2026»',
  },
  { titulo: 'MVP Sub-12', foto: '/images/ADSRCUP/sub12mvp.jpg', alt: 'Entrega do prémio de melhor jogador do Sub-12' },
  {
    titulo: 'Melhor marcador Sub-12',
    foto: '/images/ADSRCUP/sub12melhormarcador.jpg',
    alt: 'Entrega do prémio de melhor marcador do Sub-12',
  },
  {
    titulo: 'Melhores guarda-redes Sub-12',
    foto: '/images/ADSRCUP/sub12melhoresgr.jpg',
    alt: 'Entrega do prémio de melhores guarda-redes do Sub-12',
  },
];

const ADSR_LOGO = 'https://cdn-img.staticzz.com/img/logos/equipas/8062_imgbank.png';

// Os clubes, com o nome uniformizado, pela ordem da lista da página. O Sabugal e o
// Seia usam a mesma imagem no staticzz, o servidor dos outros logótipos do zerozero.
// Sem logo (null) ficam as iniciais: a academia de Ribeira de Frades e o Silvares não
// têm emblema próprio no zerozero, e os endereços antigos davam 404 e 403
export const CLUBES = {
  adsr: { nome: 'AD São Romão', logo: ADSR_LOGO },
  benfica: { nome: 'SL Benfica', logo: '/images/slbenfica.jpg' },
  sporting: { nome: 'Sporting CP Ribeira de Frades', logo: null },
  dragonForce: { nome: 'Dragon Force', logo: 'https://cdn-img.staticzz.com/img/logos/equipas/46413_imgbank.png' },
  academicoViseu: { nome: 'Académico de Viseu', logo: 'https://cdn-img.staticzz.com/img/logos/equipas/2181_imgbank_1762193325.png' },
  tondela: { nome: 'CD Tondela', logo: 'https://cdn-img.staticzz.com/img/logos/equipas/4336_imgbank_1682585219.png' },
  casteloBranco: { nome: 'Desportivo de Castelo Branco', logo: 'https://cdn-img.staticzz.com/img/logos/equipas/10049_imgbank.png' },
  portalegre: { nome: 'Estrela Portalegre', logo: 'https://cdn-img.staticzz.com/img/logos/equipas/5683_imgbank.png' },
  vildemoinhos: { nome: 'Lusitano Vildemoinhos', logo: 'https://cdn-img.staticzz.com/img/logos/equipas/6304_imgbank.png' },
  celoricense: { nome: 'SC Celoricense', logo: 'https://cdn-img.staticzz.com/img/logos/equipas/11074_imgbank.png' },
  seia: { nome: 'Seia FC', logo: 'https://cdn-img.staticzz.com/img/logos/equipas/16479_imgbank.png' },
  sabugal: { nome: 'SC Sabugal', logo: 'https://cdn-img.staticzz.com/img/logos/equipas/6836_imgbank.png' },
  montemorense: { nome: 'AC Montemorense', logo: 'https://cdn-img.staticzz.com/img/logos/equipas/50689_imgbank_1765900018.png' },
  oliveira: { nome: 'FC Oliveira do Hospital', logo: '/images/team-logos/oliveira-hospital.png' },
  aguiar: { nome: 'Aguiar da Beira', logo: 'https://cdn-img.staticzz.com/img/logos/equipas/3546_imgbank_1791364438.png' },
  naves: { nome: 'VF Naves', logo: '/images/VFNAVES.png' },
  repesenses: { nome: 'FC Repesenses', logo: 'https://cdn-img.staticzz.com/img/logos/equipas/8116_imgbank.png' },
  tabuense: { nome: 'GD Tabuense', logo: 'https://cdn-img.staticzz.com/img/logos/equipas/89/6489_logo_tabuense_20260429105342.png' },
  nelas: { nome: 'SL Nelas', logo: 'https://cdn-img.staticzz.com/img/logos/equipas/4319_imgbank_1703071681.png' },
  adoj: { nome: 'ADOJ Conquistadores', logo: 'https://cdn-img.staticzz.com/img/logos/equipas/43/266443_logo_ad_conquistadores.png' },
  ranhados: { nome: 'FC Ranhados', logo: 'https://cdn-img.staticzz.com/img/logos/equipas/47/11047_logo_ranhados_20260219163400.png' },
  asdreq: { nome: 'Asdreq Escolinhas', logo: 'https://cdn-img.staticzz.com/img/logos/equipas/64163_imgbank_1715011586.png' },
  academia5fs: {
    nome: "Academia 5 F'S",
    logo: 'https://cdn-img.staticzz.com/img/logos/equipas/89/366589_logo_acr_sao_domingos_20251031083010.jpg',
  },
  silvares: { nome: 'GDC Silvares', logo: null },
};

type ChaveClube = keyof typeof CLUBES;

interface Equipa {
  clube: ChaveClube;
  /** Segunda equipa do mesmo clube no escalão */
  sufixo?: 'A' | 'B';
  /** Nome próprio quando não é o do clube */
  nome?: string;
}

// Equipas por escalão, pela ordem em que estavam na página antiga
export const ESCALOES: { id: string; nome: string; equipas: Equipa[] }[] = [
  {
    id: 'sub8',
    nome: 'Sub-8',
    equipas: [
      { clube: 'adsr', sufixo: 'A' },
      { clube: 'benfica' },
      { clube: 'sabugal' },
      { clube: 'oliveira' },
      { clube: 'aguiar' },
      { clube: 'adsr', sufixo: 'B' },
      { clube: 'dragonForce' },
      { clube: 'casteloBranco' },
      { clube: 'academia5fs' },
      { clube: 'nelas' },
    ],
  },
  {
    id: 'sub10',
    nome: 'Sub-10',
    equipas: [
      { clube: 'adsr', sufixo: 'A' },
      { clube: 'casteloBranco', sufixo: 'A' },
      { clube: 'seia' },
      { clube: 'montemorense' },
      { clube: 'vildemoinhos' },
      { clube: 'tondela' },
      { clube: 'adsr', sufixo: 'B' },
      { clube: 'casteloBranco', sufixo: 'B' },
      { clube: 'academia5fs' },
      { clube: 'portalegre' },
      { clube: 'sabugal' },
      { clube: 'academicoViseu' },
    ],
  },
  {
    id: 'sub12',
    nome: 'Sub-12',
    equipas: [
      { clube: 'montemorense' },
      { clube: 'adsr' },
      { clube: 'celoricense' },
      { clube: 'sporting' },
      { clube: 'seia', sufixo: 'A' },
      { clube: 'seia', sufixo: 'B' },
      { clube: 'naves' },
      { clube: 'aguiar' },
      { clube: 'repesenses' },
      { clube: 'tabuense' },
    ],
  },
  {
    id: 'sub14',
    nome: 'Sub-14',
    equipas: [
      { clube: 'celoricense' },
      { clube: 'adsr', sufixo: 'A' },
      { clube: 'adsr', sufixo: 'B' },
      { clube: 'adoj' },
      { clube: 'vildemoinhos' },
      { clube: 'ranhados' },
      { clube: 'asdreq' },
      { clube: 'montemorense' },
    ],
  },
  {
    id: 'sub16',
    nome: 'Sub-16',
    equipas: [
      { clube: 'adsr' },
      { clube: 'benfica', nome: 'SL Benfica - EF Coimbra' },
      { clube: 'asdreq' },
      { clube: 'repesenses', sufixo: 'A' },
      { clube: 'repesenses', sufixo: 'B' },
      { clube: 'silvares' },
    ],
  },
];

/*
 * Contas sobre os clubes e escalões editáveis (cup:clubes): a gestão guarda os clubes
 * numa lista, por isso o registo por chave reconstrói-se aqui.
 */

/** Os clubes por chave; uma chave que já não está na lista dá undefined */
export const clubesPorChave = (clubes: ClubeCup[]): Partial<Record<string, ClubeCup>> =>
  Object.fromEntries(clubes.map((c) => [c.chave, c]));

/** Nome da equipa: o próprio, ou o do clube com o sufixo; sem o clube na lista fica a chave */
export const nomeDaEquipa = (porChave: Partial<Record<string, ClubeCup>>, { clube, sufixo, nome }: EscalaoCup['equipas'][number]) =>
  nome ?? `${porChave[clube]?.nome ?? clube}${sufixo ? ` ${sufixo}` : ''}`;

/** Clubes que jogaram pelo menos num escalão, pela ordem da lista */
export function participantes({ clubes, escaloes }: { clubes: ClubeCup[]; escaloes: EscalaoCup[] }): ClubeCup[] {
  const jogaram = new Set(escaloes.flatMap((e) => e.equipas.map((q) => q.clube)));
  return clubes.filter((c) => jogaram.has(c.chave));
}

export const totalEquipas = (escaloes: EscalaoCup[]) => escaloes.reduce((soma, e) => soma + e.equipas.length, 0);

/*
 * Patrocinadores da IV edição: primeiro o Grupo Tavfer, depois os patrocinadores
 * do clube e por fim o comércio e serviços da região, pela ordem da página antiga.
 * `fundo` é para os logótipos desenhados a branco sobre a cor da marca.
 */
export const PATROCINADORES: { nome: string; logo: string; fundo?: string }[] = [
  { nome: 'Tavfer', logo: '/images/ADSRCUP/tavfer.png' },
  { nome: 'Tavfer Hotéis', logo: '/images/ADSRCUP/tavfer hoteis.png' },
  { nome: 'Tavfer Vinhos', logo: '/images/ADSRCUP/tavfer vinhos.png' },
  { nome: 'FDM Carteret, NJ', logo: '/images/patrocinadoresadsrcup/fdm.png' },
  { nome: 'CDT Equipamentos', logo: '/images/patrocinadoresadsrcup/cdt.png' },
  { nome: 'Alves Bandeira', logo: '/images/patrocinadoresadsrcup/alvesbandeira.png', fundo: '#1a3a8c' },
  { nome: 'Climahotel', logo: '/images/patrocinadoresadsrcup/climahotel.png' },
  { nome: 'Element Group, Soluções Digitais', logo: '/images/patrocinadoresadsrcup/elementgroup.png' },
  { nome: 'Intermarché São Romão', logo: '/images/patrocinadoresadsrcup/intermarche-sao-romao.png' },
  { nome: 'Garcia & Gouveia, Serralharia Civil', logo: '/images/patrocinadoresadsrcup/garciaegouveia.png' },
  { nome: 'Expliseia, Centro de Explicações', logo: '/images/patrocinadoresadsrcup/expliseia.png' },
  { nome: 'Cabeça da Velha, Restaurante', logo: '/images/patrocinadoresadsrcup/cabecadavelha.png' },
  { nome: 'Padeirinhas da Estrela', logo: '/images/patrocinadoresadsrcup/Padeirinhas.png' },
  { nome: 'Casa Albuquerque', logo: '/images/patrocinadoresadsrcup/casaalbuquerque.png' },
  { nome: 'Matias Nature', logo: '/images/patrocinadoresadsrcup/matiasnature.png' },
  { nome: 'Mota e Mota, Santa Eulália', logo: '/images/patrocinadoresadsrcup/motaemota.png' },
  { nome: 'Radar da Sorte, Lotarias e Jogos', logo: '/images/patrocinadoresadsrcup/radar.png' },
  { nome: 'Clínica de Fisioterapia Daniela Abreu', logo: '/images/patrocinadoresadsrcup/daniela.png' },
  { nome: 'Ricky, Música e Animação', logo: '/images/patrocinadoresadsrcup/ricky.png' },
  { nome: 'Maquiseia', logo: '/images/patrocinadoresadsrcup/maquiseia.png' },
  { nome: 'Montês Gin', logo: '/images/patrocinadoresadsrcup/montes.png' },
  { nome: 'Beijo Gelado', logo: '/images/patrocinadoresadsrcup/beijogelado.jpeg' },
  { nome: 'Ricardo Mota Félix, Mecânica Auto', logo: '/images/patrocinadoresadsrcup/ricardomota.png' },
  { nome: 'Armando Pereira', logo: '/images/patrocinadoresadsrcup/armando.png', fundo: '#f0f0f0' },
  { nome: 'Grupo Martinauto', logo: '/images/patrocinadoresadsrcup/grupo.png', fundo: '#009ed4' },
  { nome: 'Visor, Estúdios Fotográficos', logo: '/images/patrocinadoresadsrcup/visor.png' },
  { nome: 'A&F, Mediação de Seguros', logo: '/images/patrocinadoresadsrcup/AF.jpeg', fundo: '#1e5f87' },
];
