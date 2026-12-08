
import { MatchResult, NewsItem, Product, Sponsor } from './types';
import { Trophy, Users, MapPin, Shield } from 'lucide-react';

// Placeholder Logo URL (using a generic shield for demo purposes)
export const LOGO_URL = "https://cdn-img.staticzz.com/img/logos/equipas/8062_imgbank.png"; 

export const LATEST_RESULTS: MatchResult[] = [];
export const UPCOMING_MATCHES: MatchResult[] = [];
export const OPPONENT_LOGO_1 = "https://cdn-icons-png.flaticon.com/512/1273/1273736.png";
export const OPPONENT_LOGO_2 = "https://cdn-icons-png.flaticon.com/512/3135/3135768.png";
export const OPPONENT_LOGO_3 = "https://cdn-icons-png.flaticon.com/512/1828/1828884.png";

export const NAV_LINKS = [
  { name: 'PÁGINA INICIAL', href: '#' },
  { name: 'CLUBE', href: '#clube' },
  { name: 'EQUIPAS', href: '#equipas' },
  { name: 'CLASSIFICAÇÕES', href: '#classificacoes' },
  { name: 'SÓCIOS', href: '#socios' },
  { name: 'PATROCINADORES', href: '#patrocinadores' },
  { name: 'GALERIA', href: '#galeria' },
  { name: 'CONTACTOS', href: '#contactos' },
];

// Logótipos no staticzz, o servidor de imagens atual do zerozero: o Chrome bloqueia
// (ORB) as imagens do cdn-img.zerozero.pt, incluindo o LOGO_URL acima
export const TEAM_LOGOS: Record<string, string> = {
  'Guarda FC': 'https://cdn-img.staticzz.com/img/logos/equipas/242110_imgbank_1733843844.png',
  'Ginásio Figueirense (C.Rodrigo)': 'https://cdn-img.staticzz.com/img/logos/equipas/5668_imgbank_1744801569.png',
  'SC Sabugal': 'https://cdn-img.staticzz.com/img/logos/equipas/6836_imgbank.png',
  'SC Celoricense': 'https://cdn-img.staticzz.com/img/logos/equipas/11074_imgbank.png',
  'Fornos de Algodres': 'https://cdn-img.staticzz.com/img/logos/equipas/3583_imgbank_1740563759.png',
  'Aguiar da Beira': 'https://cdn-img.staticzz.com/img/logos/equipas/3546_imgbank_1791364438.png',
  'Os Vilanovenses': 'https://cdn-img.staticzz.com/img/logos/equipas/10485_imgbank.png',
  'Trancoso': 'https://cdn-img.staticzz.com/img/logos/equipas/6839_imgbank.png',
  'AD São Romão': 'https://cdn-img.staticzz.com/img/logos/equipas/8062_imgbank.png',
  'Vila Cortez': 'https://cdn-img.staticzz.com/img/logos/equipas/6845_imgbank_1744816765.png',
  'Sp. Mêda': 'https://cdn-img.staticzz.com/img/logos/equipas/6841_imgbank.png',
  'Vilar Formoso': 'https://cdn-img.staticzz.com/img/logos/equipas/6838_imgbank.png',
  'GD Foz Côa': 'https://cdn-img.staticzz.com/img/logos/equipas/6846_imgbank.png',
  'VF Naves': '/images/VFNAVES.png',
  'CD Gouveia': 'https://cdn-img.staticzz.com/img/logos/equipas/4344_imgbank.png',
  'NDS Guarda': 'https://cdn-img.staticzz.com/img/logos/equipas/10044_imgbank.png',
  'Penaverdense': 'https://cdn-img.staticzz.com/img/logos/equipas/11072_imgbank_1741687922.png',
  'Pinhelenses': 'https://cdn-img.staticzz.com/img/logos/equipas/6843_imgbank.png',
  'ED Gouveia': 'https://cdn-img.staticzz.com/img/logos/equipas/19007_imgbank.png',
  'ED Gouveia B': 'https://cdn-img.staticzz.com/img/logos/equipas/19007_imgbank.png',
  'Seia FC': 'https://cdn-img.staticzz.com/img/logos/equipas/16479_imgbank.png',
  'Seia FC B': 'https://cdn-img.staticzz.com/img/logos/equipas/16479_imgbank.png',
  // Adiciona as restantes equipas da liga
};

// ─── Livestream Configuration ────────────────────────────────────────────────
// Set `enabled: true` before the match and `false` after to show/hide the section.
// Replace `youtubeId` with the actual YouTube video/stream ID when available.
export const LIVESTREAM_CONFIG = {
  enabled: false,
  youtubeId: 'r2OmZqQ9FNo', // ID extraído de https://www.youtube.com/watch?v=r2OmZqQ9FNo
  homeTeam: 'SC Celoricense', // substitui pelo nome real da equipa adversária
  awayTeam: 'AD São Romão',   // substitui pelo nome real da equipa adversária
  competition: 'Liga Futebol Sub-14 Allianza - Mário Sequeira',
  matchDate: '2026-05-02',       // formato YYYY-MM-DD
  matchTime: '14:15',
};
// ─────────────────────────────────────────────────────────────────────────────

export const NEWS_ITEMS: NewsItem[] = [
  {
    id: 0,
    category: 'CLUBE',
    title: 'Lista de Órgãos Sociais 26/28',
    date: 'Junho, 2026',
    excerpt: 'Após verificação de todos os requisitos mencionados com anterioridade...',
    imageUrl: '/images/listafinalorgaos.png',
    content: 'Após verificação de todos os requisitos mencionados com anterioridade, a lista supramencionada cumpre todos os critérios estando pronta para ser publicada nos meios de comunicação digitais do clube (redes sociais e sítio oficial www.adsaoromao.pt).',
    contentImageUrl: '/images/listafinal.png'
  },
    {
    id: 1,
    category: 'CLUBE',
    title: 'Lista Candidata aos Órgãos Sociais 26/28',
    date: 'Maio, 2026',
    excerpt: 'Após verificação de todos os requisitos, mencionados com anterioridade, a lista supramencionada cumpre todos os critérios estando pronta para ser publicada...',
    imageUrl: '/images/lista.png',
    content: 'Após verificação de todos os requisitos, mencionados com anterioridade, a lista supramencionada cumpre todos os critérios estando pronta para ser publicada nos meios de comunicação digitais do clube (redes sociais e sítio oficial www.adsaoromao.pt).',
    contentImageUrl: '/images/listacandidata.png'
  },
      {
    id: 2,
    category: 'CLUBE',
    title: 'Convocatória para Assembleia Geral - 29 de Maio de 2026',
    date: 'Maio, 2026',
    excerpt: 'Os orgãos sociais da Associação Desportiva de São Romão vem por este meio informar,',
    imageUrl: '/images/convocatoria.png',
    content: 'Nos termos do Artigo 24, dos estatutos da Associação Desportiva de São Romão (ADSR), convoca-se a Assembleia Geral ordinária de sócios para levar a efeito no dia 29/05/26 (sexta-feira) pelas 21h, na sede da instituição situada na Praça de São Pedro, Nº1',
    contentImageUrl: '/images/conv.png'
  },
  {
    id: 3,
    category: 'CLUBE',
    title: 'ADSR distinguida novamente como Entidade Formadora Certificada ⭐⭐⭐ pela FPF',
    date: 'Maio, 2026',
    excerpt: 'A Associação Desportiva de São Romão volta a fazer história ao ser distinguida novamente como entidade formadora de 3 estrelas pela Federação Portuguesa de Futebol.',
    imageUrl: '/images/NEWS/formadora3.jpg',
    content: 'A Associação Desportiva de São Romão volta a fazer história ao ser distinguida novamente como entidade formadora de ⭐️⭐️⭐️ pela Federação Portuguesa de Futebol.\n\nUm reconhecimento que reflete muito mais do que resultados, celebra o trabalho diário a dedicação incansável dos seus treinadores, atletas, diretores, direção e a paixão que move toda uma comunidade em redor do nosso clube.\n\nEste selo de qualidade é a prova de que com compromisso, união e amor ao clube, continua a construir-se um futuro sólido para o futebol, dentro e fora das quatro linhas.\n\nMuitos parabéns a todos os intervenientes!\n\nJuntos fazemos história! ADSR SEMPRE!',
    contentImageUrl: '/images/NEWS/formadora3.jpg'
  },
  {
    id: 4,
    category: 'CLUBE',
    title: 'Atribuição da Bandeira da Ética à Associação Desportiva de São Romão',
    date: 'Março, 2026',
    excerpt: 'Atribuição da Bandeira da Ética à Associação Desportiva de São Romão reconhecida pelo IPDJ - Instituto Português do Desporto e Juventude, I.P. PNED',
    imageUrl: '/images/NEWS/ADSR1.jpg',
    content: 'Atribuição da Bandeira da Ética à Associação Desportiva de São Romão reconhecida pelo IPDJ - Instituto Português do Desporto e Juventude, I.P. PNED representa um importante marco no compromisso do clube com os valores do desporto responsável.\n\nEste reconhecimento destaca o trabalho desenvolvido na promoção do respeito, do fair play, da inclusão e da formação cívica dos seus atletas, reforçando o papel do clube como espaço educativo e de desenvolvimento.\n\nMuitos parabéns, bem hajam a todos! 💙💛'
  },
  {
    id: 5,
    category: 'CLUBE',
    title: 'Associação Desportiva de São Romão conquista Galardão de Entidade Formadora 3 estrelas, atribuído pela FPF',
    date: 'Maio, 2025',
    excerpt: 'A Associação Desportiva de São Romão (ADSR) foi reconhecida como Entidade Formadora 3 Estrelas pela Federação Portuguesa de Futebol (FPF)',
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/ADSR%20CERTIFICADO'
  },
  {
    id: 6,
    category: 'EVENTO',
    title: 'ADSR CUP 2026',
    date: '18 Jan, 2026',
    excerpt: 'A ADSR CUP 2026, na sua IV edição, promete voltar a reunir jovens talentos, clubes e famílias num ambiente de competição saudável, paixão pelo futebol e fair-play. O torneio decorrerá nos dias 13 e 14 de junho e 20 e 21 de junho de 2026, no Estádio N. S. Conceição, em São Romão.',
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/ADSR%20CUP%202026'
  },
  {
    id: 7,
    category: 'RENOVAÇÃO',
    title: 'Grandes Mudanças na ADSR',
    date: '12 Jan, 2026',
    excerpt: 'As grandes mudanças só são possíveis c/ a colaboração dos nossos associados quando estes põem à disposição materiais, tempo e conhecimento para engrandecer a Associação Desportiva de São Romão. A estes associados um agradecimento especial pelo empenho e dedicação na conclusão de mais este projeto de melhoria estrutural da nossa ADSR. Um grande Bem Hajam! 💙💛💪 ',
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/ADSR%20RENOVACAO'
  },
];

export const PRODUCTS: Product[] = [

  {
    id: 1,
    name: 'CACHECOL OFICIAL 25/26',
    category: 'OFICIAL',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/Cachecol%20ADSR',
    isNew: true,
    sizes: ['ÚNICO']
  },
  {
    id: 2,
    name: 'SWEATSHIRT ADSR 25/26',
    category: 'OFICIAL',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/Sweet%20ADSR',
    isNew: true,
    sizes: ['S', 'M', 'L', 'XL']
  },
  {
    id: 3,
    name: 'SWEATSHIRT ADSR COM SIMBOLO',
    category: 'OFICIAL',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/Sweet%20ADSR%20Logo',
    sizes: ['S', 'M', 'L', 'XL']
  },
  {
    id: 4,
    name: 'SWEATSHIRT ADSR 25/26 - PRETA',
    category: 'OFICIAL',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/Sweet%20ADSR%20(Preta)',
    sizes: ['S', 'M', 'L', 'XL']
  },
  {
    id: 5,
    name: 'T-SHIRT ADSR 25/26 - Preta',
    category: 'CASUAL',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/gemini-2.5-flash-image_Make_a_person_using_this_shirt_without_change_anything_on_it_It_must_be_white_ba-1.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL']
  },
  {
    id: 6,
    name: 'T-SHIRT ADSR 25/26 - Rosa',
    category: 'CASUAL',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/Tshirt%20S%20Romao%20(F)',
    sizes: ['M', 'L', 'XL']
  },
  {
    id: 7,
    name: 'BONÉ ADSR AZUL',
    category: 'ACESSÓRIOS',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/Chapeu%20Azul.png',
    isNew: true,
    sizes: ['ÚNICO']
  },
  {
    id: 8,
    name: 'BONÉ ADSR PRETO',
    category: 'ACESSÓRIOS',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/Chapeu%20preto.png',
    isNew: true,
    sizes: ['ÚNICO']
  },
  {
    id: 10,
    name: 'CHAPÉU ADSR AZUL',
    category: 'ACESSÓRIOS',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/Bone%20Rosa.png',
    isNew: true,
    sizes: ['ÚNICO']
  },
  {
    id: 11,
    name: 'CHAPÉU ADSR PRETO',
    category: 'ACESSÓRIOS',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/Bone%20Preto.png',
    isNew: true,
    sizes: ['ÚNICO']
  },
  {
    id: 12,
    name: 'EQUIPAMENTO OFICIAL ADSR 25/26 - MAGUIR',
    category: 'OFICIAL',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/equipamento%20maguir.png',
    isNew: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
  },
  {
    id: 13,
    name: 'SWEATSHIRT OFICIAL ADSR 25/26 - AZUL',
    category: 'OFICIAL',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/Sweet%20ADSR',
    isNew: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
  },
    {
    id: 14,
    name: 'SWEATSHIRT OFICIAL ADSR 25/26 - Amarela',
    category: 'OFICIAL',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/gemini-2.5-flash-image_Make_a_person_using_this_sweet_without_change_anything_on_it_It_must_be_white_ba-1.jpg',
    isNew: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
  },
    {
    id: 15,
    name: 'FATO DE TREINO OFICIAL ADSR 25/26 - AZUL ESCURO',
    category: 'OFICIAL',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/gemini-2.5-flash-image_Make_a_person_using_this_panths_and_jacket_without_change_anything_on_it_It_must-0.jpg',
    isNew: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
  },
    {
    id: 16,
    name: 'CASACO OFICIAL ADSR 25/26 - AZUL ESCURO',
    category: 'OFICIAL',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/gemini-2.5-flash-image_Make_a_person_using_this_jacket_without_change_anything_on_it_It_must_be_white_b-0.jpg',
    isNew: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
  },
    {
    id: 17,
    name: 'POLO OFICIAL ADSR 25/26 - AMARELO',
    category: 'OFICIAL',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/gemini-2.5-flash-image_Make_a_person_using_this_polo_without_change_anything_on_it_It_must_be_white_bac-1.jpg',
    isNew: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
  },
    {
    id: 18,
    name: 'EQUIPAMENTO OFICIAL ADSR 25/26 - SARAIVA PLASTICOS',
    category: 'OFICIAL',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/gemini-2.5-flash-image_Make_a_person_using_that_equipement_withou_change_anything_on_it_It_must_be_whit-1%20(1).jpg',
    isNew: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
  },
    {
    id: 19,
    name: 'EQUIPAMENTO OFICIAL ADSR 25/26',
    category: 'OFICIAL',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/gemini-2.5-flash-image_Make_a_person_using_that_equipement_withou_change_anything_on_it_It_must_be_whit-1.jpg',
    isNew: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
  },
    {
    id: 20,
    name: 'EQUIPAMENTO GR OFICIAL ADSR 25/26',
    category: 'OFICIAL',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/gemini-2.5-flash-image_Make_this_photo_in_correct_dimensions_without_changing_anything_Must_be_100_perc-0.jpg',
    isNew: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
  },
    {
    id: 21,
    name: 'EQUIPAMENTO GR OFICIAL ADSR 25/26 - AZUL',
    category: 'OFICIAL',
    price: "Sob Consulta",
    imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/gemini-2.5-flash-image_Make_this_photo_in_correct_dimensions_without_changing_anything_Must_be_100_perc-0%20(1).jpg',
    isNew: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
  },
];

export const SPONSORS: Sponsor[] = [
  // Principal
  { id: 1, name: 'Element Group - Solutions', category: 'Sponsor Principal', imageUrl: '/images/patrocinadores/element-group.png' },
  // Gold
  { id: 2, name: 'FDM CARTERET, NJ', category: 'Parceiro Gold', imageUrl: 'https://ik.imagekit.io/xqd9lrvbt/gemini-2.5-flash-image_faz-me_este_logo_tal_e_qual_com_a_maxima_qualidade_sem_mudares_nada-1.jpg' },
  // Técnico
  { id: 4, name: 'CDT Equipamentos', category: 'Patrocinador Técnico', imageUrl: '/images/rdt.svg' },
  // Silver
  { id: 3, name: 'Alves Bandeira', category: 'Parceiro Silver', imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/Patrocinadores/aa805ee2-6fb1-4c1d-9c18-706f9556bada.jpeg' },
  { id: 5, name: 'Climahotel', category: 'Parceiro Silver', imageUrl: 'https://climahotel.pt/wp-content/uploads/2024/10/logo-climahotel.png' },
  // Local
  { id: 6, name: 'Junta de Freguesia de S. Romão', category: 'Apoio Local', imageUrl: 'https://ik.imagekit.io/xqd9lrvbt/gemini-2.5-flash-image_melhora-me_este_logo_sem_mudar_nada_e_remove_o_fundo-2.jpg' },
  { id: 7, name: 'Município de Seia', category: 'Apoio Local', imageUrl: 'https://ik.imagekit.io/xqd9lrvbt/logo_cm-seia.png' },
  { id: 8, name: 'Solar do Mimo', category: 'Apoio Local', imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/Patrocinadores/logo-solardomimo-b.png' },
  { id: 9, name: 'Escola Evaristo Nogueira', category: 'Apoio Local', imageUrl: 'https://ik.imagekit.io/hpkvbu9sn/416085974_893147459487726_7890513589601136074_n.jpg' },
  { id: 10, name: 'Bombeiros Voluntários São Romão', category: 'Apoio Local', imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/Patrocinadores/d1df0815-7d16-4855-b150-bc73bb6bc4be.jpeg' },
  { id: 11, name: 'Agrupamento Escolas de Seia', category: 'Apoio Local', imageUrl: 'https://ik.imagekit.io/elementgroup/ADSR/Patrocinadores/logotipo1.jpg' },
  { id: 11, name: 'Jornal Santa Marinha', category: 'Apoio Local', imageUrl: 'https://jornalsantamarinha.com/wp-content/uploads/2025/08/logo-oficial-jsm-retina-2023-300x99-1.png' },
];

export const HISTORY_STATS = [
  { id: 1, value: '1962', label: 'ANO DE FUNDAÇÃO', icon: Trophy },
  { id: 2, value: '+180', label: 'ATLETAS ACTIVOS', icon: Users },
  { id: 3, value: '01', label: 'PAIXÃO ÚNICA', icon: Shield },
  { id: 4, value: '64', label: 'ANOS DE HISTÓRIA', icon: MapPin }, // Using MapPin as a placeholder for medal
];

export const TIMELINE_EVENTS = [
  { year: '1962', title: 'A Fundação', description: 'A 10 de Outubro nasce a Associação Desportiva de São Romão.' },
  { year: '1975', title: 'Primeiro Título', description: 'Conquista do Campeonato Distrital da 2ª Divisão.' },
  { year: '1988', title: 'Inauguração do Campo', description: 'Abertura oficial do Campo de Jogos da Mata.' },
  { year: '1995', title: 'Campeões Distritais', description: 'Vitória histórica no campeonato principal da AF Guarda.' },
  { year: '2008', title: 'Certificação', description: 'Início do processo de certificação da formação.' },
  { year: '2024', title: 'Modernização', description: 'Renovação das infraestruturas e relvado sintético.' },
];

export const MANAGEMENT_TEAM = [
  { name: 'Carlos Santos', role: 'Presidente', image: 'https://randomuser.me/api/portraits/men/32.jpg' },
  { name: 'Maria Fernandes', role: 'Vice-Presidente Financeira', image: 'https://randomuser.me/api/portraits/women/44.jpg' },
  { name: 'João Silva', role: 'Vice-Presidente Desportivo', image: 'https://randomuser.me/api/portraits/men/85.jpg' },
  { name: 'Pedro Marques', role: 'Secretário Geral', image: 'https://randomuser.me/api/portraits/men/12.jpg' },
];

export const SQUAD_DATA = {
  SENIORES: [
    {
      title: 'Equipa Técnica',
      members: [
        { id: 1, name: 'Rui Fernandes', role: 'Treinador', image: '/images/SENIORES2627/ruifernandes.jpeg' },
        { id: 2, name: 'Tiago Jesus', role: 'Treinador Adjunto', image: '/images/SENIORES2627/tiagojesus.jpeg' },
        { id: 3, name: 'Nelson Rebelo', role: 'Analista & Tr. GR', image: '/images/SENIORES2627/nelsonrebelo.jpeg' },
        { id: 4, name: 'Luís Silva', role: '', image: '/images/SENIORES2627/luissilva.jpeg' },
        { id: 5, name: 'Hélio Vaz', role: 'Fisioterapeuta', image: '/images/SENIORES2627/799645639_3592350407601006_969885448471897405_n.jpeg' },
      ]
    },
    {
      title: 'Guarda-Redes',
      members: [
        { id: 10, name: 'Rafael Santos', role: 'Guarda-Redes', image: '/images/SENIORES2627/rafaelsantos.jpeg' },
        { id: 11, name: 'Duarte Cabral', role: 'Guarda-Redes', image: '/images/SENIORES2627/duartecabral.jpeg' },
      ]
    },
    {
      title: 'Defesas',
      members: [
        { id: 20, name: 'Friikique', role: 'Defesa Central', image: '/images/SENIORES2627/friikique.jpeg' },
        { id: 21, name: 'Afonso Clara', role: 'Defesa Lateral', image: '/images/SENIORES2627/afonsoclara.jpeg' },
        { id: 22, name: 'Miguel Brito', role: 'Defesa Lateral', image: '/images/SENIORES2627/miguelbrito.jpeg' },
        { id: 23, name: 'João Costa', role: 'Defesa Lateral', image: '/images/SENIORES2627/joaocosta.jpeg' },
        { id: 24, name: 'Bernardo Miranda', role: 'Defesa Central', image: '/images/SENIORES2627/bernardomiranda.jpeg' },
        { id: 25, name: 'João Freire', role: 'Defesa Central', image: '/images/SENIORES2627/joaofreire.png' },
        { id: 26, name: 'Miguel Figueiredo', role: 'Defesa', image: '/images/SENIORES2627/WhatsApp Image 2026-09-24 at 08.04.58.jpeg' },
        { id: 27, name: 'Albano Ferrão', role: 'Defesa', image: '/images/SENIORES2627/WhatsApp Image 2026-09-24 at 08.04.58 (1).jpeg' },
      ]
    },
    {
      title: 'Médios',
      members: [
        { id: 30, name: 'Gabriel Cruz', role: '', image: '/images/SENIORES2627/gabrielcruz.jpeg' },
        { id: 31, name: 'João Marques', role: '', image: '/images/SENIORES2627/joaomarques.jpeg' },
        { id: 32, name: 'Mário Nunes', role: '', image: '/images/SENIORES2627/marionunes.jpeg' },
        { id: 33, name: 'Luís Martins', role: '', image: '/images/SENIORES2627/luismartiins.jpeg' },
        { id: 34, name: 'Paulo Jorge', role: '', image: '/images/SENIORES2627/paulojorge.jpeg' },
        { id: 35, name: 'Pedro Sousa', role: '', image: '/images/SENIORES2627/pedrosousa.jpg' },
      ]
    },
    {
      title: 'Avançados',
      members: [
        { id: 40, name: 'Adérito Peres', role: '', image: '/images/SENIORES2627/aderitoperes.jpeg' },
        { id: 41, name: 'Sandro Gomes', role: '', image: '/images/SENIORES2627/WhatsApp Image 2026-09-24 at 08.04.58 (2).jpeg' },
        { id: 42, name: 'Miguel Simões', role: '', image: '/images/SENIORES2627/WhatsApp Image 2026-09-24 at 08.05.42.jpeg' },
      ]
    },
    {
      title: 'Novas Contratações',
      members: [
        { id: 50, name: 'Dinis Silva', role: '', image: '/images/SENIORES2627/dinissilva.jpeg' },
        { id: 51, name: 'Eduardo Trigo', role: '', image: '/images/SENIORES2627/eduardotrigo.jpeg' },
        { id: 52, name: 'Iuri Marques', role: '', image: '/images/SENIORES2627/iurimarques.jpeg' },
        { id: 53, name: 'Lucas Lima', role: '', image: '/images/SENIORES2627/lucaslima.jpeg' },
        { id: 54, name: 'Luís Valladares', role: '', image: '/images/SENIORES2627/luisvalladares.jpeg' },
        { id: 55, name: 'Martim Garcia', role: '', image: '/images/SENIORES2627/martimgarcia.jpeg' },
        { id: 56, name: 'Miguel Santos', role: '', image: '/images/SENIORES2627/miguelsantos.jpeg' },
        { id: 57, name: 'Tomás Borges', role: '', image: '/images/SENIORES2627/tomasborges.jpeg' },
        { id: 58, name: 'Cristóvão Simão', role: '', image: '/images/SENIORES2627/cristovaosimao.jpeg' },
      ]
    }
  ],
  'JUNIORES (U19)': [
    {
      title: 'Equipa Técnica',
      members: [
        { id: 101, name: 'José Carlos Garcia', role: 'Treinador Principal', image: '/images/sub19-26_27/josecarlosgarcia.jpeg' },
      ]
    },
    {
      title: 'Plantel 26/27',
      members: [
        { id: 111, name: 'Juniores Sub-19 26/27', role: '', image: '/images/sub19-26_27/1.jpeg', isPromoCard: true },
        { id: 112, name: 'Juniores Sub-19 26/27', role: '', image: '/images/sub19-26_27/2.jpeg', isPromoCard: true },
        { id: 113, name: 'Juniores Sub-19 26/27', role: '', image: '/images/sub19-26_27/3.jpeg', isPromoCard: true },
        { id: 114, name: 'Juniores Sub-19 26/27', role: '', image: '/images/sub19-26_27/4.jpeg', isPromoCard: true },
        { id: 115, name: 'Juniores Sub-19 26/27', role: '', image: '/images/sub19-26_27/5.jpeg', isPromoCard: true },
        { id: 116, name: 'Juniores Sub-19 26/27', role: '', image: '/images/sub19-26_27/6.jpeg', isPromoCard: true },
        { id: 117, name: 'Juniores Sub-19 26/27', role: '', image: '/images/sub19-26_27/7.jpeg', isPromoCard: true },
        { id: 118, name: 'Juniores Sub-19 26/27', role: '', image: '/images/sub19-26_27/8.jpeg', isPromoCard: true },
      ]
    }
  ],
  'JUVENIS (U16)': [
    {
      title: 'Equipa Técnica',
      members: [
        { id: 300, name: 'Gonçalo Tavares', role: 'Treinador Principal', image: '/images/sub162627/773881956_1331024242139261_4046581083557434890_n.jpeg' },
      ]
    },
    {
      title: 'Plantel 26/27',
      members: [
        { id: 310, name: 'Juvenis Sub-16 26/27', role: '', image: '/images/sub162627/792235763_2347551832682412_6554701914244230165_n.jpeg', isPromoCard: true },
        { id: 301, name: 'Juvenis Sub-16 26/27', role: '', image: '/images/sub162627/798743024_1561862721701267_9198059538531093102_n.jpeg', isPromoCard: true },
        { id: 302, name: 'Juvenis Sub-16 26/27', role: '', image: '/images/sub162627/799264516_1077922645173786_6140805007784243922_n.jpeg', isPromoCard: true },
        { id: 303, name: 'Juvenis Sub-16 26/27', role: '', image: '/images/sub162627/801326649_1076975411858429_7701152713922892275_n.jpeg', isPromoCard: true },
        { id: 304, name: 'Juvenis Sub-16 26/27', role: '', image: '/images/sub162627/801439514_2633866043715161_615102906896838304_n.jpeg', isPromoCard: true },
        { id: 305, name: 'Juvenis Sub-16 26/27', role: '', image: '/images/sub162627/801641675_1395051399457026_7976913040322895650_n.jpeg', isPromoCard: true },
        { id: 306, name: 'Juvenis Sub-16 26/27', role: '', image: '/images/sub162627/801786043_1630168642112112_2811122261701840495_n.jpeg', isPromoCard: true },
        { id: 307, name: 'Juvenis Sub-16 26/27', role: '', image: '/images/sub162627/801869950_2429956960863564_7042394536564891760_n.jpeg', isPromoCard: true },
        { id: 308, name: 'Juvenis Sub-16 26/27', role: '', image: '/images/sub162627/801885398_1072516322161777_8318828921606603782_n.jpeg', isPromoCard: true },
        { id: 309, name: 'Juvenis Sub-16 26/27', role: '', image: '/images/sub162627/802002774_2604496500011500_2412020513568870212_n.jpeg', isPromoCard: true },
      ]
    }
  ],
    'INICIADOS (U14)': [
    {
      title: 'Equipa Técnica',
      members: [
        { id: 400, name: 'Davide Oliveira', role: 'Treinador Principal', image: '/images/sub142627/785214466_857452930666471_4458435807174082770_n.jpeg' },
        { id: 399, name: 'Daniel Valentim', role: 'Coordenador Formação', image: '/images/sub142627/783286633_1050927470892921_7702595104563905258_n.jpeg' },
      ]
    },
    {
      title: 'Plantel 26/27',
      members: [
        { id: 401, name: 'Iniciados Sub-14 26/27', role: '', image: '/images/sub142627/800826384_1442943957702597_1176998413977460124_n.jpeg', isPromoCard: true },
        { id: 402, name: 'Iniciados Sub-14 26/27', role: '', image: '/images/sub142627/803076817_1555587575890706_8814074333547788401_n.jpeg', isPromoCard: true },
        { id: 403, name: 'Iniciados Sub-14 26/27', role: '', image: '/images/sub142627/803324140_1622649746240633_5131862375171705474_n.jpeg', isPromoCard: true },
        { id: 404, name: 'Iniciados Sub-14 26/27', role: '', image: '/images/sub142627/803369079_1005154535919313_552148029863808575_n.jpeg', isPromoCard: true },
        { id: 405, name: 'Iniciados Sub-14 26/27', role: '', image: '/images/sub142627/804959176_1636277477881998_5063334653687251928_n.jpeg', isPromoCard: true },
        { id: 406, name: 'Iniciados Sub-14 26/27', role: '', image: '/images/sub142627/805027948_1640739520961179_7493590057977166564_n.jpeg', isPromoCard: true },
        { id: 407, name: 'Iniciados Sub-14 26/27', role: '', image: '/images/sub142627/805747852_1417340510329508_3708961386539522130_n.jpeg', isPromoCard: true },
        { id: 408, name: 'Iniciados Sub-14 26/27', role: '', image: '/images/sub142627/805784503_1620688769396804_1468892467861411582_n.jpeg', isPromoCard: true },
        { id: 409, name: 'Iniciados Sub-14 26/27', role: '', image: '/images/sub142627/805784513_1417168560379366_25159218673126600_n.jpeg', isPromoCard: true },
        { id: 410, name: 'Iniciados Sub-14 26/27', role: '', image: '/images/sub142627/805900300_2762850990778571_749212273482854701_n.jpeg', isPromoCard: true },
      ]
    }
  ],
    'INFANTIS (U12)': [
    {
      title: 'Equipa Técnica',
      members: [
        { id: 500, name: 'Eduardo Marques', role: 'Treinador Principal', image: '/images/sub12/774350245_1048250111450787_1451430451308406354_n.jpeg' },
      ]
    },
    {
      title: 'Plantel 26/27',
      members: [
        { id: 501, name: 'Infantis Sub-12 26/27', role: '', image: '/images/sub12/800483002_979871121805632_7098857492713410986_n.jpeg', isPromoCard: true },
        { id: 502, name: 'Infantis Sub-12 26/27', role: '', image: '/images/sub12/808469491_4556604924591910_3961555560244605812_n.jpeg', isPromoCard: true },
        { id: 503, name: 'Infantis Sub-12 26/27', role: '', image: '/images/sub12/808661766_2895458190831780_6908622402836153853_n.jpeg', isPromoCard: true },
        { id: 504, name: 'Infantis Sub-12 26/27', role: '', image: '/images/sub12/808786972_1115896360871867_8868479475074918478_n.jpeg', isPromoCard: true },
        { id: 505, name: 'Infantis Sub-12 26/27', role: '', image: '/images/sub12/809107193_1978014242908689_5268907267150673487_n.jpeg', isPromoCard: true },
        { id: 506, name: 'Infantis Sub-12 26/27', role: '', image: '/images/sub12/809168010_2889746744744714_3419125033322112936_n.jpeg', isPromoCard: true },
        { id: 507, name: 'Infantis Sub-12 26/27', role: '', image: '/images/sub12/809602415_28909408938656496_577627912918759107_n.jpeg', isPromoCard: true },
        { id: 508, name: 'Infantis Sub-12 26/27', role: '', image: '/images/sub12/809616458_1402983957943407_9203720901468580872_n.jpeg', isPromoCard: true },
        { id: 509, name: 'Infantis Sub-12 26/27', role: '', image: '/images/sub12/809645774_937072798950142_7844373352138786411_n.jpeg', isPromoCard: true },
        { id: 510, name: 'Infantis Sub-12 26/27', role: '', image: '/images/sub12/809655985_1609090997609854_4196651765826622279_n.jpeg', isPromoCard: true },
        { id: 511, name: 'Infantis Sub-12 26/27', role: '', image: '/images/sub12/809730107_1335264735134303_5364493303132242306_n.jpeg', isPromoCard: true },
        { id: 512, name: 'Infantis Sub-12 26/27', role: '', image: '/images/sub12/810051771_1076874718039600_6620992516853699384_n.jpeg', isPromoCard: true },
      ]
    }
  ],
 'BENJAMINS (U10)': [
    {
      title: 'Equipa Técnica',
      members: [
        { id: 699, name: 'Valter Santos', role: 'Treinador Principal', image: '/images/sub102627/775281936_1562951411848930_5382577479657924335_n.jpeg' },
        { id: 700, name: 'Diogo Pereira', role: 'Treinador Principal', image: '/images/sub102627/775259812_2852598708460574_6444092786230306033_n.jpeg' },
      ]
    },
    {
      title: 'Plantel 26/27',
      members: [
        { id: 701, name: 'Benjamins Sub-10 26/27', role: '', image: '/images/sub102627/808124356_1685699276888492_3413033187619890252_n.jpeg', isPromoCard: true },
        { id: 702, name: 'Benjamins Sub-10 26/27', role: '', image: '/images/sub102627/809616073_2124438344822010_2945074676134293570_n.jpeg', isPromoCard: true },
        { id: 703, name: 'Benjamins Sub-10 26/27', role: '', image: '/images/sub102627/809845375_2317355032409390_7306881457616187518_n.jpeg', isPromoCard: true },
        { id: 704, name: 'Benjamins Sub-10 26/27', role: '', image: '/images/sub102627/809876214_1856431208855645_7144449182562481693_n.jpeg', isPromoCard: true },
        { id: 705, name: 'Benjamins Sub-10 26/27', role: '', image: '/images/sub102627/810051775_2611869869232765_6082122631679598341_n.jpeg', isPromoCard: true },
        { id: 706, name: 'Benjamins Sub-10 26/27', role: '', image: '/images/sub102627/810148768_1080928811204963_8149476428270742489_n.jpeg', isPromoCard: true },
        { id: 707, name: 'Benjamins Sub-10 26/27', role: '', image: '/images/sub102627/810215423_1612927110285520_2982497830514934077_n.jpeg', isPromoCard: true },
        { id: 708, name: 'Benjamins Sub-10 26/27', role: '', image: '/images/sub102627/810246552_1513179267243164_7425019074807855741_n.jpeg', isPromoCard: true },
        { id: 709, name: 'Benjamins Sub-10 26/27', role: '', image: '/images/sub102627/810319732_1942108839787283_2519450564338654523_n.jpeg', isPromoCard: true },
        { id: 710, name: 'Benjamins Sub-10 26/27', role: '', image: '/images/sub102627/810449142_1060050993305666_2121721787019748902_n.jpeg', isPromoCard: true },
        { id: 711, name: 'Benjamins Sub-10 26/27', role: '', image: '/images/sub102627/810556703_2137264720231781_7974755435624499246_n.jpeg', isPromoCard: true },
        { id: 712, name: 'Benjamins Sub-10 26/27', role: '', image: '/images/sub102627/810593802_1013470411705698_6262591989890949068_n.jpeg', isPromoCard: true },
        { id: 713, name: 'Benjamins Sub-10 26/27', role: '', image: '/images/sub102627/810593959_1371448868041032_4115885916482906859_n.jpeg', isPromoCard: true },
        { id: 714, name: 'Benjamins Sub-10 26/27', role: '', image: '/images/sub102627/810623986_5078934955666468_6284104748694336750_n.jpeg', isPromoCard: true },
        { id: 715, name: 'Benjamins Sub-10 26/27', role: '', image: '/images/sub102627/810931459_2531784263929388_9047350632766951299_n.jpeg', isPromoCard: true },
        { id: 716, name: 'Benjamins Sub-10 26/27', role: '', image: '/images/sub102627/811028542_936040349564253_5861378464923904688_n.jpeg', isPromoCard: true },
      ]
    }
  ],
 'TRAQUINAS (U8)': [
    {
      title: 'Equipa Técnica',
      members: [
        { id: 600, name: 'Ricardo Mendes', role: 'Treinador Principal', image: '/images/sub82627/ri.jpeg' },
      ]
    },
    {
      title: 'Plantel 26/27',
      members: [
        { id: 601, name: 'Traquinas Sub-8 26/27', role: '', image: '/images/sub82627/793337085_1610516580744813_1347715388280438818_n.jpeg', isPromoCard: true },
        { id: 602, name: 'Traquinas Sub-8 26/27', role: '', image: '/images/sub82627/793351436_1783688289333486_4523638509228910078_n.jpeg', isPromoCard: true },
        { id: 603, name: 'Traquinas Sub-8 26/27', role: '', image: '/images/sub82627/795776047_1384688930462852_7573860088162202326_n.jpeg', isPromoCard: true },
        { id: 604, name: 'Traquinas Sub-8 26/27', role: '', image: '/images/sub82627/800484475_1783606232677000_1165865555158169287_n.jpeg', isPromoCard: true },
        { id: 605, name: 'Traquinas Sub-8 26/27', role: '', image: '/images/sub82627/812315042_1756847265601237_3050962143658597496_n.jpeg', isPromoCard: true },
        { id: 606, name: 'Traquinas Sub-8 26/27', role: '', image: '/images/sub82627/812427425_1989971228535715_8612563527695643284_n.jpeg', isPromoCard: true },
        { id: 607, name: 'Traquinas Sub-8 26/27', role: '', image: '/images/sub82627/813101594_1088075920848209_5930534728564688932_n.jpeg', isPromoCard: true },
        { id: 608, name: 'Traquinas Sub-8 26/27', role: '', image: '/images/sub82627/813698118_1080804128028015_2593771581408495095_n.jpeg', isPromoCard: true },
        { id: 609, name: 'Traquinas Sub-8 26/27', role: '', image: '/images/sub82627/813715435_1051718254359004_1432499739189842357_n.jpeg', isPromoCard: true },
        { id: 610, name: 'Traquinas Sub-8 26/27', role: '', image: '/images/sub82627/813825541_1806809980341970_2460360953126007077_n.jpeg', isPromoCard: true },
      ]
    }
  ],};

// GALLERY ALBUMS - Adicione aqui os seus álbuns de fotos
export const GALLERY_ALBUMS = [
  {
    id: 20,
    title: '1ª Liga Futebol CIMA Tavfer - Seniores 26/27 - 1ª Jornada',
    subtitle: 'AD São Romão vs UD Os Pinhelenses',
    date: '27 Setembro 2026',
    coverImage: '/images/JOGOSSENIORES/LIGA2627J1/01.jpg',
    photos: [
      { id: 1, url: '/images/JOGOSSENIORES/LIGA2627J1/01.jpg' },
      { id: 2, url: '/images/JOGOSSENIORES/LIGA2627J1/02.jpg' },
      { id: 3, url: '/images/JOGOSSENIORES/LIGA2627J1/03.jpg' },
      { id: 4, url: '/images/JOGOSSENIORES/LIGA2627J1/04.jpg' },
      { id: 5, url: '/images/JOGOSSENIORES/LIGA2627J1/05.jpg' },
      { id: 6, url: '/images/JOGOSSENIORES/LIGA2627J1/06.jpg' },
      { id: 7, url: '/images/JOGOSSENIORES/LIGA2627J1/07.jpg' },
      { id: 8, url: '/images/JOGOSSENIORES/LIGA2627J1/08.jpg' },
      { id: 9, url: '/images/JOGOSSENIORES/LIGA2627J1/09.jpg' },
      { id: 10, url: '/images/JOGOSSENIORES/LIGA2627J1/10.jpg' },
      { id: 11, url: '/images/JOGOSSENIORES/LIGA2627J1/11.jpg' },
      { id: 12, url: '/images/JOGOSSENIORES/LIGA2627J1/12.jpg' },
      { id: 13, url: '/images/JOGOSSENIORES/LIGA2627J1/13.jpg' },
      { id: 14, url: '/images/JOGOSSENIORES/LIGA2627J1/14.jpg' },
      { id: 15, url: '/images/JOGOSSENIORES/LIGA2627J1/15.jpg' },
      { id: 16, url: '/images/JOGOSSENIORES/LIGA2627J1/16.jpg' },
      { id: 17, url: '/images/JOGOSSENIORES/LIGA2627J1/17.jpg' },
      { id: 18, url: '/images/JOGOSSENIORES/LIGA2627J1/18.jpg' },
      { id: 19, url: '/images/JOGOSSENIORES/LIGA2627J1/19.jpg' },
      { id: 20, url: '/images/JOGOSSENIORES/LIGA2627J1/20.jpg' },
      { id: 21, url: '/images/JOGOSSENIORES/LIGA2627J1/21.jpg' },
    ]
  },
  {
    id: 1,
    title: '1/4 TAÇA DE HONRA - Guarda FC vs AD São Romão',
    subtitle: '1/4 FINAL TAÇA DE HONRA COMUNILOG 25/26',
    date: '3 Maio 2026',
    coverImage: '/images/JOGOSSENIORES/TACAQUARTOS/09.jpg',
    photos: [
      // Adicione apenas o URL da foto, sem necessidade de thumbnail
      { id: 1, url: '/images/JOGOSSENIORES/TACAQUARTOS/01.jpg' },
      { id: 2, url: '/images/JOGOSSENIORES/TACAQUARTOS/02.jpg' },
      { id: 3, url: '/images/JOGOSSENIORES/TACAQUARTOS/03.jpg' },
      { id: 4, url: '/images/JOGOSSENIORES/TACAQUARTOS/04.jpg' },
      { id: 5, url: '/images/JOGOSSENIORES/TACAQUARTOS/05.jpg' },
      { id: 6, url: '/images/JOGOSSENIORES/TACAQUARTOS/06.jpg' },
      { id: 7, url: '/images/JOGOSSENIORES/TACAQUARTOS/07.jpg' },
      { id: 8, url: '/images/JOGOSSENIORES/TACAQUARTOS/08.jpg' },
      { id: 9, url: '/images/JOGOSSENIORES/TACAQUARTOS/09.jpg' },
      { id: 10, url: '/images/JOGOSSENIORES/TACAQUARTOS/010.jpg' },
      { id: 11, url: '/images/JOGOSSENIORES/TACAQUARTOS/011.jpg' },
      { id: 12, url: '/images/JOGOSSENIORES/TACAQUARTOS/012.jpg' },
      { id: 13, url: '/images/JOGOSSENIORES/TACAQUARTOS/013.jpg' },
      { id: 14, url: '/images/JOGOSSENIORES/TACAQUARTOS/014.jpg' },
      { id: 15, url: '/images/JOGOSSENIORES/TACAQUARTOS/015.jpg' },
      { id: 16, url: '/images/JOGOSSENIORES/TACAQUARTOS/016.jpg' },
      { id: 17, url: '/images/JOGOSSENIORES/TACAQUARTOS/017.jpg' },
      { id: 18, url: '/images/JOGOSSENIORES/TACAQUARTOS/018.jpg' },
      { id: 19, url: '/images/JOGOSSENIORES/TACAQUARTOS/019.jpg' },
      { id: 20, url: '/images/JOGOSSENIORES/TACAQUARTOS/020.jpg' },
    ]
  },
  {
    id: 2,
    title: 'SUB14 - SC Celoricense vs AD São Romão',
    subtitle: '1ª Divisão AFG 25/26',
    date: '2 Maio 2026',
    coverImage: '/images/SUB14CELO/03.jpg',
    photos: [
      // Adicione apenas o URL da foto, sem necessidade de thumbnail
      { id: 1, url: '/images/SUB14CELO/01.jpg' },
      { id: 2, url: '/images/SUB14CELO/02.jpg' },
      { id: 3, url: '/images/SUB14CELO/03.jpg' },
      { id: 4, url: '/images/SUB14CELO/04.jpg' },
      { id: 5, url: '/images/SUB14CELO/05.jpg' },
      { id: 6, url: '/images/SUB14CELO/06.jpg' },
      { id: 7, url: '/images/SUB14CELO/07.jpg' },
      { id: 8, url: '/images/SUB14CELO/08.jpg' },
      { id: 9, url: '/images/SUB14CELO/09.jpg' },
      { id: 10, url: '/images/SUB14CELO/010.jpg' },
      { id: 11, url: '/images/SUB14CELO/011.jpg' },
      { id: 12, url: '/images/SUB14CELO/012.jpg' },
      { id: 13, url: '/images/SUB14CELO/013.jpg' },
      { id: 14, url: '/images/SUB14CELO/014.jpg' },
      { id: 15, url: '/images/SUB14CELO/015.jpg' },
      { id: 16, url: '/images/SUB14CELO/016.jpg' },
      { id: 17, url: '/images/SUB14CELO/017.jpg' },
      { id: 18, url: '/images/SUB14CELO/018.jpg' },
      { id: 19, url: '/images/SUB14CELO/019.jpg' },
      { id: 20, url: '/images/SUB14CELO/020.jpg' },
      { id: 21, url: '/images/SUB14CELO/021.jpg' },
    ]
  },
  {
    id: 3,
    title: 'SENIORES: ADSR VS SC CELORICENSE',
    subtitle: 'Campeonato Distrital 2025/26',
    date: '25 Abril 2026',
    coverImage: '/images/JOGOSSENIORES/CELORICENSE/08.jpg',
    photos: [
      // Adicione apenas o URL da foto, sem necessidade de thumbnail
      { id: 1, url: '/images/JOGOSSENIORES/CELORICENSE/01.jpg' },
      { id: 2, url: '/images/JOGOSSENIORES/CELORICENSE/02.jpg' },
      { id: 3, url: '/images/JOGOSSENIORES/CELORICENSE/03.jpg' },
      { id: 4, url: '/images/JOGOSSENIORES/CELORICENSE/04.jpg' },
      { id: 5, url: '/images/JOGOSSENIORES/CELORICENSE/05.jpg' },
      { id: 6, url: '/images/JOGOSSENIORES/CELORICENSE/06.jpg' },
      { id: 7, url: '/images/JOGOSSENIORES/CELORICENSE/07.jpg' },
      { id: 8, url: '/images/JOGOSSENIORES/CELORICENSE/08.jpg' },
      { id: 9, url: '/images/JOGOSSENIORES/CELORICENSE/09.jpg' },
      { id: 10, url: '/images/JOGOSSENIORES/CELORICENSE/010.jpg' },
      { id: 11, url: '/images/JOGOSSENIORES/CELORICENSE/011.jpg' },
      { id: 12, url: '/images/JOGOSSENIORES/CELORICENSE/012.jpg' },
      { id: 13, url: '/images/JOGOSSENIORES/CELORICENSE/013.jpg' },
      { id: 14, url: '/images/JOGOSSENIORES/CELORICENSE/014.jpg' },
      { id: 15, url: '/images/JOGOSSENIORES/CELORICENSE/015.jpg' },
      { id: 16, url: '/images/JOGOSSENIORES/CELORICENSE/016.jpg' },
      { id: 17, url: '/images/JOGOSSENIORES/CELORICENSE/017.jpg' },
      { id: 18, url: '/images/JOGOSSENIORES/CELORICENSE/018.jpg' },
      { id: 19, url: '/images/JOGOSSENIORES/CELORICENSE/019.jpg' },
    ]
  },
  {
    id: 4,
    title: 'SUB19: ADSR VS VILA CORTEZ',
    subtitle: 'TORNEIO FUTBEOL SUB-19 FDM',
    date: '25 Abril 2026',
    coverImage: '/images/SUB19/010.jpg',
    photos: [
      // Adicione apenas o URL da foto, sem necessidade de thumbnail
      { id: 1, url: '/images/SUB19/01.jpg' },
      { id: 2, url: '/images/SUB19/02.jpg' },
      { id: 3, url: '/images/SUB19/03.jpg' },
      { id: 4, url: '/images/SUB19/04.jpg' },
      { id: 5, url: '/images/SUB19/05.jpg' },
      { id: 6, url: '/images/SUB19/06.jpg' },
      { id: 7, url: '/images/SUB19/07.jpg' },
      { id: 8, url: '/images/SUB19/08.jpg' },
      { id: 9, url: '/images/SUB19/09.jpg' },
      { id: 10, url: '/images/SUB19/010.jpg' },
      { id: 11, url: '/images/SUB19/011.jpg' },
      { id: 12, url: '/images/SUB19/012.jpg' },
      { id: 13, url: '/images/SUB19/013.jpg' },
      { id: 14, url: '/images/SUB19/014.jpg' },
      { id: 15, url: '/images/SUB19/015.jpg' },
      { id: 16, url: '/images/SUB19/016.jpg' },
      { id: 17, url: '/images/SUB19/017.jpg' },
      { id: 18, url: '/images/SUB19/018.jpg' },
      { id: 19, url: '/images/SUB19/019.jpg' },
      { id: 20, url: '/images/SUB19/020.jpg' },
    ]
  },
  {
    id: 5,
    title: 'FUT&FUN KIDS: SUB10',
    subtitle: 'FUT&FUN KIDS - AFG 2025/26',
    date: '26 Abril 2026',
    coverImage: '/images/SUB10/FUTFUN/012.jpg',
    photos: [
      // Adicione apenas o URL da foto, sem necessidade de thumbnail
      { id: 1, url: '/images/SUB10/FUTFUN/01.jpg' },
      { id: 2, url: '/images/SUB10/FUTFUN/02.jpg' },
      { id: 3, url: '/images/SUB10/FUTFUN/03.jpg' },
      { id: 4, url: '/images/SUB10/FUTFUN/04.jpg' },
      { id: 5, url: '/images/SUB10/FUTFUN/05.jpg' },
      { id: 6, url: '/images/SUB10/FUTFUN/06.jpg' },
      { id: 7, url: '/images/SUB10/FUTFUN/07.jpg' },
      { id: 8, url: '/images/SUB10/FUTFUN/08.jpg' },
      { id: 9, url: '/images/SUB10/FUTFUN/09.jpg' },
      { id: 10, url: '/images/SUB10/FUTFUN/010.jpg' },
      { id: 11, url: '/images/SUB10/FUTFUN/011.jpg' },
      { id: 12, url: '/images/SUB10/FUTFUN/012.jpg' },
      { id: 13, url: '/images/SUB10/FUTFUN/013.jpg' },
      { id: 14, url: '/images/SUB10/FUTFUN/014.jpg' },
      { id: 15, url: '/images/SUB10/FUTFUN/015.jpg' },
      { id: 16, url: '/images/SUB10/FUTFUN/016.jpg' },
      { id: 17, url: '/images/SUB10/FUTFUN/017.jpg' },
      { id: 18, url: '/images/SUB10/FUTFUN/018.jpg' },
      { id: 19, url: '/images/SUB10/FUTFUN/019.jpg' },
      { id: 20, url: '/images/SUB10/FUTFUN/020.jpg' },
    ]
  },
  {
    id: 6,
    title: 'Sub10: ADSR VS FORNOS DE ALGODRES',
    subtitle: 'Liga Futebol Sub-10 Condente',
    date: '26 Abril 2026',
    coverImage: '/images/SUB10/FORNOS/07.jpg',
    photos: [
      // Adicione apenas o URL da foto, sem necessidade de thumbnail
      { id: 1, url: '/images/SUB10/FORNOS/01.jpg' },
      { id: 2, url: '/images/SUB10/FORNOS/02.jpg' },
      { id: 3, url: '/images/SUB10/FORNOS/03.jpg' },
      { id: 4, url: '/images/SUB10/FORNOS/04.jpg' },
      { id: 5, url: '/images/SUB10/FORNOS/05.jpg' },
      { id: 6, url: '/images/SUB10/FORNOS/06.jpg' },
      { id: 7, url: '/images/SUB10/FORNOS/07.jpg' },
      { id: 8, url: '/images/SUB10/FORNOS/08.jpg' },
      { id: 9, url: '/images/SUB10/FORNOS/09.jpg' },
      { id: 10, url: '/images/SUB10/FORNOS/010.jpg' },
      { id: 11, url: '/images/SUB10/FORNOS/011.jpg' },
      { id: 12, url: '/images/SUB10/FORNOS/012.jpg' },
      { id: 13, url: '/images/SUB10/FORNOS/013.jpg' },
      { id: 14, url: '/images/SUB10/FORNOS/014.jpg' },
      { id: 15, url: '/images/SUB10/FORNOS/015.jpg' },
      { id: 16, url: '/images/SUB10/FORNOS/016.jpg' },
      { id: 17, url: '/images/SUB10/FORNOS/017.jpg' },
      { id: 18, url: '/images/SUB10/FORNOS/018.jpg' },
      { id: 19, url: '/images/SUB10/FORNOS/019.jpg' },
      { id: 20, url: '/images/SUB10/FORNOS/020.jpg' },
    ]
  },
  {
    id: 7,
    title: 'SENIORES: ADSR VS FORNOS DE ALGODRES',
    subtitle: 'AF Guarda 1ª Divisão 2025/26',
    date: '19 Abril 2026',
    coverImage: '/images/JOGOSSENIORES/FORNOS/CAPA.jpg',
    photos: [
      // Adicione apenas o URL da foto, sem necessidade de thumbnail
      { id: 1, url: '/images/JOGOSSENIORES/FORNOS/01.jpg' },
      { id: 2, url: '/images/JOGOSSENIORES/FORNOS/02.jpg' },
      { id: 3, url: '/images/JOGOSSENIORES/FORNOS/03.jpg' },
      { id: 4, url: '/images/JOGOSSENIORES/FORNOS/04.jpg' },
      { id: 5, url: '/images/JOGOSSENIORES/FORNOS/05.jpg' },
      { id: 6, url: '/images/JOGOSSENIORES/FORNOS/06.jpg' },
      { id: 7, url: '/images/JOGOSSENIORES/FORNOS/CAPA.jpg' },
      { id: 8, url: '/images/JOGOSSENIORES/FORNOS/08.jpg' },
      { id: 9, url: '/images/JOGOSSENIORES/FORNOS/09.jpg' },
      { id: 10, url: '/images/JOGOSSENIORES/FORNOS/010.jpg' },
      { id: 11, url: '/images/JOGOSSENIORES/FORNOS/011.jpg' },
      { id: 12, url: '/images/JOGOSSENIORES/FORNOS/012.jpg' },
      { id: 13, url: '/images/JOGOSSENIORES/FORNOS/013.jpg' },
      { id: 14, url: '/images/JOGOSSENIORES/FORNOS/014.jpg' },
      { id: 15, url: '/images/JOGOSSENIORES/FORNOS/015.jpg' },
      { id: 16, url: '/images/JOGOSSENIORES/FORNOS/016.jpg' },
      { id: 17, url: '/images/JOGOSSENIORES/FORNOS/017.jpg' },
      { id: 18, url: '/images/JOGOSSENIORES/FORNOS/018.jpg' },
      { id: 19, url: '/images/JOGOSSENIORES/FORNOS/019.jpg' },
      { id: 20, url: '/images/JOGOSSENIORES/FORNOS/020.jpg' },
    ]
  },
  {
    id: 8,
    title: 'FUT&FUN KIDS: TRAQUINAS SUB8',
    subtitle: 'ERA GUARDA TRAQUINAS SUB8 - AFG 2025/26',
    date: '18 Abril 2026',
    coverImage: '/images/SUB8/04.jpeg',
    photos: [
      // Adicione apenas o URL da foto, sem necessidade de thumbnail
      { id: 1, url: '/images/SUB8/01.jpeg' },
      { id: 2, url: '/images/SUB8/02.jpeg' },
      { id: 3, url: '/images/SUB8/03.jpeg' },
      { id: 4, url: '/images/SUB8/04.jpeg' },
      { id: 5, url: '/images/SUB8/05.jpeg' },
      { id: 6, url: '/images/SUB8/06.jpeg' },
      { id: 7, url: '/images/SUB8/07.jpeg' },
      { id: 8, url: '/images/SUB8/08.jpeg' },
      { id: 9, url: '/images/SUB8/09.jpeg' },
      { id: 10, url: '/images/SUB8/010.jpeg' },
      { id: 11, url: '/images/SUB8/011.jpeg' },
      { id: 12, url: '/images/SUB8/012.jpeg' },
      { id: 13, url: '/images/SUB8/013.jpeg' },
      { id: 14, url: '/images/SUB8/014.jpeg' },
      { id: 15, url: '/images/SUB8/015.jpeg' },
      { id: 16, url: '/images/SUB8/016.jpeg' },
      { id: 17, url: '/images/SUB8/017.jpeg' },
      { id: 18, url: '/images/SUB8/018.jpeg' },
      { id: 19, url: '/images/SUB8/019.jpeg' },
      { id: 20, url: '/images/SUB8/020.jpeg' },
      { id: 21, url: '/images/SUB8/021.jpeg' },
      { id: 22, url: '/images/SUB8/022.jpeg' },
      { id: 23, url: '/images/SUB8/023.jpeg' },
      { id: 24, url: '/images/SUB8/024.jpeg' },
      { id: 25, url: '/images/SUB8/025.jpeg' },
      { id: 26, url: '/images/SUB8/026.jpeg' },
      { id: 27, url: '/images/SUB8/027.jpeg' },
      { id: 28, url: '/images/SUB8/028.jpeg' },
      { id: 29, url: '/images/SUB8/029.jpeg' },
      { id: 30, url: '/images/SUB8/030.jpeg' },
      { id: 31, url: '/images/SUB8/031.jpeg' },
      { id: 32, url: '/images/SUB8/032.jpeg' },
      { id: 33, url: '/images/SUB8/033.jpeg' },
      { id: 34, url: '/images/SUB8/034.jpeg' },
      { id: 35, url: '/images/SUB8/035.jpeg' },
      { id: 36, url: '/images/SUB8/036.jpeg' },
      { id: 37, url: '/images/SUB8/037.jpeg' },
      { id: 38, url: '/images/SUB8/038.jpeg' },
      { id: 39, url: '/images/SUB8/039.jpeg' },
      { id: 40, url: '/images/SUB8/040.jpeg' },
      { id: 41, url: '/images/SUB8/041.jpeg' },
      { id: 42, url: '/images/SUB8/042.jpeg' },
      { id: 43, url: '/images/SUB8/043.jpeg' },
      { id: 44, url: '/images/SUB8/044.jpeg' },
      { id: 45, url: '/images/SUB8/045.jpeg' },
      { id: 46, url: '/images/SUB8/046.jpeg' },
      { id: 47, url: '/images/SUB8/047.jpeg' },
      { id: 48, url: '/images/SUB8/048.jpeg' },
      { id: 49, url: '/images/SUB8/049.jpeg' },
      { id: 50, url: '/images/SUB8/050.jpeg' },
      { id: 51, url: '/images/SUB8/051.jpeg' },
      // Adicione mais fotos aqui...
    ]
  },
  {
    id: 9,
    title: 'SUB14: AD SÃO ROMÃO VS NDS GUARDA',
    subtitle: 'SUB14 ALLIANZA 1º DIVISÃO',
    date: '19 Abril 2026',
    coverImage: '/images/SUB14/06.jpeg',
    photos: [
      // Adicione apenas o URL da foto, sem necessidade de thumbnail
      { id: 1, url: '/images/SUB14/01.jpeg' },
      { id: 2, url: '/images/SUB14/02.jpeg' },
      { id: 3, url: '/images/SUB14/03.jpeg' },
      { id: 4, url: '/images/SUB14/04.jpeg' },
      { id: 5, url: '/images/SUB14/05.jpeg' },
      { id: 6, url: '/images/SUB14/06.jpeg' },
      { id: 7, url: '/images/SUB14/07.jpeg' },
      { id: 8, url: '/images/SUB14/08.jpeg' },
      { id: 9, url: '/images/SUB14/09.jpeg' },
      { id: 10, url: '/images/SUB14/010.jpeg' },
      { id: 11, url: '/images/SUB14/011.jpeg' },
      { id: 12, url: '/images/SUB14/012.jpeg' },
      { id: 13, url: '/images/SUB14/013.jpeg' },
      { id: 14, url: '/images/SUB14/014.jpeg' },
      { id: 15, url: '/images/SUB14/015.jpeg' },
      { id: 16, url: '/images/SUB14/016.jpeg' },
      { id: 17, url: '/images/SUB14/017.jpeg' },
      { id: 18, url: '/images/SUB14/019.jpeg' },
      { id: 19, url: '/images/SUB14/020.jpeg' },
      { id: 20, url: '/images/SUB14/021.jpeg' },
      // Adicione mais fotos aqui...
    ]
  },
  {
    id: 10,
    title: 'SENIORES: SP MEDA VS AD SÃO ROMÃO',
    subtitle: 'Campeonato Distrital 2025/26',
    date: '13 Abril 2026',
    coverImage: '/images/JOGOSSENIORES/018.jpg',
    photos: [
      // Adicione apenas o URL da foto, sem necessidade de thumbnail
      { id: 1, url: '/images/JOGOSSENIORES/01.jpg' },
      { id: 2, url: '/images/JOGOSSENIORES/02.jpg' },
      { id: 3, url: '/images/JOGOSSENIORES/03.jpg' },
      { id: 4, url: '/images/JOGOSSENIORES/04.jpg' },
      { id: 5, url: '/images/JOGOSSENIORES/05.jpg' },
      { id: 6, url: '/images/JOGOSSENIORES/06.jpg' },
      { id: 7, url: '/images/JOGOSSENIORES/07.jpg' },
      { id: 8, url: '/images/JOGOSSENIORES/08.jpg' },
      { id: 9, url: '/images/JOGOSSENIORES/09.jpg' },
      { id: 10, url: '/images/JOGOSSENIORES/010.jpg' },
      { id: 11, url: '/images/JOGOSSENIORES/011.jpg' },
      { id: 12, url: '/images/JOGOSSENIORES/012.jpg' },
      { id: 13, url: '/images/JOGOSSENIORES/013.jpg' },
      { id: 14, url: '/images/JOGOSSENIORES/014.jpg' },
      { id: 15, url: '/images/JOGOSSENIORES/015.jpg' },
      { id: 16, url: '/images/JOGOSSENIORES/016.jpg' },
      { id: 17, url: '/images/JOGOSSENIORES/017.jpg' },
      { id: 18, url: '/images/JOGOSSENIORES/018.jpg' },
      { id: 19, url: '/images/JOGOSSENIORES/019.jpg' },
      { id: 20, url: '/images/JOGOSSENIORES/020.jpg' },
      // Adicione mais fotos aqui...
    ]
  },
  {
    id: 11,
    title: 'SUB16: ADSR VS NDS GUARDA',
    subtitle: 'AF Guarda Juniores B Sub-16 2ª Fase Apuramento de Campeão 2025/2026',
    date: '11 Abril 2026',
    coverImage: '/images/JOGOSSUB16/09.jpg',
    photos: [
      // Adicione apenas o URL da foto, sem necessidade de thumbnail
      { id: 1, url: '/images/JOGOSSUB16/01.jpg' },
      { id: 2, url: '/images/JOGOSSUB16/02.jpg' },
      { id: 3, url: '/images/JOGOSSUB16/03.jpg' },
      { id: 4, url: '/images/JOGOSSUB16/04.jpg' },
      { id: 5, url: '/images/JOGOSSUB16/05.jpg' },
      { id: 6, url: '/images/JOGOSSUB16/06.jpg' },
      { id: 7, url: '/images/JOGOSSUB16/07.jpg' },
      { id: 8, url: '/images/JOGOSSUB16/08.jpg' },
      { id: 9, url: '/images/JOGOSSUB16/09.jpg' },
      { id: 10, url: '/images/JOGOSSUB16/010.jpg' },
      { id: 11, url: '/images/JOGOSSUB16/011.jpg' },
      { id: 12, url: '/images/JOGOSSUB16/012.jpg' },
      { id: 13, url: '/images/JOGOSSUB16/013.jpg' },
      { id: 14, url: '/images/JOGOSSUB16/014.jpg' },
      { id: 15, url: '/images/JOGOSSUB16/015.jpg' },
      { id: 16, url: '/images/JOGOSSUB16/016.jpg' },
      { id: 17, url: '/images/JOGOSSUB16/017.jpg' },
      { id: 18, url: '/images/JOGOSSUB16/018.jpg' },
      { id: 19, url: '/images/JOGOSSUB16/019.jpg' },
      { id: 20, url: '/images/JOGOSSUB16/020.jpg' },
      // Adicione mais fotos aqui...
    ]
  },
   {
    id: 12,
    title: 'SUB10: ADSR VS SC CELORICENSE',
    subtitle: 'LIGA FUTEBOL SUB-10 CONDENTE (13ª JORNADA)',
    date: '11 Abril 2026',
    coverImage: '/images/SUB10/012.jpg',
    photos: [
      // Adicione apenas o URL da foto, sem necessidade de thumbnail
      { id: 1, url: '/images/SUB10/01.jpg' },
      { id: 2, url: '/images/SUB10/02.jpg' },
      { id: 3, url: '/images/SUB10/03.jpg' },
      { id: 4, url: '/images/SUB10/04.jpg' },
      { id: 5, url: '/images/SUB10/05.jpg' },
      { id: 6, url: '/images/SUB10/06.jpg' },
      { id: 7, url: '/images/SUB10/07.jpg' },
      { id: 8, url: '/images/SUB10/08.jpg' },
      { id: 9, url: '/images/SUB10/09.jpg' },
      { id: 10, url: '/images/SUB10/010.jpg' },
      { id: 11, url: '/images/SUB10/011.jpg' },
      { id: 12, url: '/images/SUB10/012.jpg' },
      { id: 13, url: '/images/SUB10/013.jpg' },
      { id: 14, url: '/images/SUB10/014.jpg' },
      { id: 15, url: '/images/SUB10/015.jpg' },
      // Adicione mais fotos aqui...
    ]
  },
    {
    id: 13,
    title: 'SUB14: ADSR VS SC SABUGAL',
    subtitle: 'SUB-14 ALLIANZ 1ª DIVISÃO (2ª JORNADA)',
    date: '3 Abril 2026',
    coverImage: '/images/SUB14SABUGAL/00.jpg',
    photos: [
      // Adicione apenas o URL da foto, sem necessidade de thumbnail
      { id: 1, url: '/images/SUB14SABUGAL/00.jpg' },
      { id: 2, url: '/images/SUB14SABUGAL/01.jpg' },
      { id: 3, url: '/images/SUB14SABUGAL/02.jpg' },
      { id: 4, url: '/images/SUB14SABUGAL/03.jpg' },
      { id: 5, url: '/images/SUB14SABUGAL/04.jpg' },
      { id: 6, url: '/images/SUB14SABUGAL/05.jpg' },
      { id: 7, url: '/images/SUB14SABUGAL/06.jpg' },
      { id: 8, url: '/images/SUB14SABUGAL/07.jpg' },
      { id: 9, url: '/images/SUB14SABUGAL/08.jpg' },
      { id: 10, url: '/images/SUB14SABUGAL/09.jpg' },
      { id: 11, url: '/images/SUB14SABUGAL/010.jpg' },
      { id: 12, url: '/images/SUB14SABUGAL/011.jpg' },
      { id: 13, url: '/images/SUB14SABUGAL/012.jpg' },
      { id: 14, url: '/images/SUB14SABUGAL/013.jpg' },
      { id: 15, url: '/images/SUB14SABUGAL/014.jpg' },
      { id: 16, url: '/images/SUB14SABUGAL/015.jpg' },
      { id: 17, url: '/images/SUB14SABUGAL/016.jpg' },
      { id: 18, url: '/images/SUB14SABUGAL/017.jpg' },
      { id: 19, url: '/images/SUB14SABUGAL/018.jpg' },
      // Adicione mais fotos aqui...
    ]
  },
   {
    id: 14,
    title: 'SENIORES: ADSR VS VF NAVES',
    subtitle: 'TACA DE HONRA COMUNILOG 2025/26',
    date: '3 Abril 2026',
    coverImage: '/images/VFNAVESTACA/17.jpg',
    photos: [
      // Adicione apenas o URL da foto, sem necessidade de thumbnail
      { id: 1, url: '/images/VFNAVESTACA/1.jpg' },
      { id: 2, url: '/images/VFNAVESTACA/2.jpg' },
      { id: 3, url: '/images/VFNAVESTACA/3.jpg' },
      { id: 4, url: '/images/VFNAVESTACA/4.jpg' },
      { id: 5, url: '/images/VFNAVESTACA/5.jpg' },
      { id: 6, url: '/images/VFNAVESTACA/6.jpg' },
      { id: 7, url: '/images/VFNAVESTACA/7.jpg' },
      { id: 8, url: '/images/VFNAVESTACA/8.jpg' },
      { id: 9, url: '/images/VFNAVESTACA/9.jpg' },
      { id: 10, url: '/images/VFNAVESTACA/10.jpg' },
      { id: 11, url: '/images/VFNAVESTACA/11.jpg' },
      { id: 12, url: '/images/VFNAVESTACA/12.jpg' },
      { id: 13, url: '/images/VFNAVESTACA/13.jpg' },
      { id: 14, url: '/images/VFNAVESTACA/14.jpg' },
      { id: 15, url: '/images/VFNAVESTACA/15.jpg' },
      { id: 16, url: '/images/VFNAVESTACA/16.jpg' },
      { id: 17, url: '/images/VFNAVESTACA/17.jpg' },
      { id: 18, url: '/images/VFNAVESTACA/18.jpg' },
      { id: 19, url: '/images/VFNAVESTACA/19.jpg' },
      // Adicione mais fotos aqui...
    ]
  },
    {
    id: 15,
    title: 'SENIORES: ADSR VS VF NAVES',
    subtitle: 'Campeonato Distrital 2025/26',
    date: '29 Março 2026',
    coverImage: '/images/VFNAVES/1.jpg',
    photos: [
      // Adicione apenas o URL da foto, sem necessidade de thumbnail
      { id: 1, url: '/images/VFNAVES/1.jpg' },
      { id: 2, url: '/images/VFNAVES/2.jpg' },
      { id: 3, url: '/images/VFNAVES/3.jpg' },
      { id: 4, url: '/images/VFNAVES/4.jpg' },
      { id: 5, url: '/images/VFNAVES/5.jpg' },
      { id: 6, url: '/images/VFNAVES/6.jpg' },
      { id: 7, url: '/images/VFNAVES/7.jpg' },
      { id: 8, url: '/images/VFNAVES/8.jpg' },
      { id: 9, url: '/images/VFNAVES/9.jpg' },
      { id: 10, url: '/images/VFNAVES/10.jpg' },
      { id: 11, url: '/images/VFNAVES/11.jpg' },
      { id: 12, url: '/images/VFNAVES/12.jpg' },
      { id: 13, url: '/images/VFNAVES/13.jpg' },
      { id: 14, url: '/images/VFNAVES/14.jpg' },
      { id: 15, url: '/images/VFNAVES/15.jpg' },
      { id: 16, url: '/images/VFNAVES/16.jpg' },
      { id: 17, url: '/images/VFNAVES/17.jpg' },
      { id: 18, url: '/images/VFNAVES/18.jpg' },
      { id: 19, url: '/images/VFNAVES/19.jpg' },
      { id: 20, url: '/images/VFNAVES/20.jpg' },
      // Adicione mais fotos aqui...
    ]
  },
  {
    id: 16,
    title: 'SUB14: ADSR VS ED GOUVEIA',
    subtitle: 'SUB-14 ALLIANZ 1ªDIVISÃO',
    date: '29 Março 2026',
    coverImage: '/images/SUB14GOUVEIA/1.jpg',
    photos: [
      // Adicione apenas o URL da foto, sem necessidade de thumbnail
      { id: 1, url: '/images/SUB14GOUVEIA/1.jpg' },
      { id: 2, url: '/images/SUB14GOUVEIA/2.jpg' },
      { id: 3, url: '/images/SUB14GOUVEIA/3.jpg' },
      { id: 4, url: '/images/SUB14GOUVEIA/4.jpg' },
      { id: 5, url: '/images/SUB14GOUVEIA/5.jpg' },
      { id: 6, url: '/images/SUB14GOUVEIA/6.jpg' },
      { id: 7, url: '/images/SUB14GOUVEIA/7.jpg' },
      { id: 8, url: '/images/SUB14GOUVEIA/8.jpg' },
      { id: 9, url: '/images/SUB14GOUVEIA/9.jpg' },
      { id: 10, url: '/images/SUB14GOUVEIA/10.jpg' },
      { id: 11, url: '/images/SUB14GOUVEIA/11.jpg' },
      { id: 12, url: '/images/SUB14GOUVEIA/12.jpg' },
      { id: 13, url: '/images/SUB14GOUVEIA/13.jpg' },
      { id: 14, url: '/images/SUB14GOUVEIA/14.jpg' },
      { id: 15, url: '/images/SUB14GOUVEIA/15.jpg' },
      { id: 16, url: '/images/SUB14GOUVEIA/16.jpg' },
      { id: 17, url: '/images/SUB14GOUVEIA/17.jpg' },
      { id: 18, url: '/images/SUB14GOUVEIA/18.jpg' },
      { id: 19, url: '/images/SUB14GOUVEIA/19.jpg' },
      // Adicione mais fotos aqui...
    ]
  },
   {
    id: 17,
    title: 'SENIORES: ADSR VS OS VILANOVENSES',
    subtitle: 'Campeonato Distrital 2025/26',
    date: '8 Março 2026',
    coverImage: 'https://ik.imagekit.io/elementgroup/ADSR/649607114_1520282620098047_8821892702949244881_n.jpg',
    photos: [
      // Adicione apenas o URL da foto, sem necessidade de thumbnail
      { id: 1, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/1.jpg' },
      { id: 2, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/02.jpg' },
      { id: 3, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/03.jpg' },
      { id: 4, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/04.jpg' },
      { id: 5, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/05.jpg' },
      { id: 6, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/06.jpg' },
      { id: 7, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/07.jpg' },
      { id: 8, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/08.jpg' },
      { id: 9, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/09.jpg' },
      { id: 10, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/10.jpg' },
      { id: 11, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/11.jpg' },
      { id: 12, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/12.jpg' },
      { id: 13, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/13.jpg' },
      { id: 14, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/14.jpg' },
      { id: 15, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/15.jpg' },
      { id: 16, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/16.jpg' },
      { id: 17, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/17.jpg' },
      { id: 18, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/18.jpg' },
      { id: 19, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/19.jpg' },
      { id: 20, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/20.jpg' },
      { id: 21, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/21.jpg' },
      { id: 22, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/22.jpg' },
      { id: 23, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/23.jpg' },
      { id: 24, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/24.jpg' },
      { id: 25, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/25.jpg' },
      { id: 26, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20OS%20VILANOVENSSES/26.jpg' },

      // Adicione mais fotos aqui...
    ]
  },
  {
    id: 18,
    title: 'SENIORES: ADSR VS GD Foz Coa',
    subtitle: 'Campeonato Distrital 2025/26',
    date: '1 Março 2026',
    coverImage: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/4.jpg',
    photos: [
      // Adicione apenas o URL da foto, sem necessidade de thumbnail
      { id: 1, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/1.jpg' },
      { id: 2, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/2.jpg' },
      { id: 3, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/3.jpg' },
      { id: 4, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/4.jpg' },
      { id: 5, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/5.jpg' },
      { id: 6, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/6.jpg' },
      { id: 7, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/7.jpg' },
      { id: 8, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/8.jpg' },
      { id: 9, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/9.jpg' },
      { id: 10, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/10.jpg' },
      { id: 11, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/11.jpg' },
      { id: 12, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/12.jpg' },
      { id: 13, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/13.jpg' },
      { id: 14, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/14.jpg' },
      { id: 15, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/15.jpg' },
      { id: 16, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/16.jpg' },
      { id: 17, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/17.jpg' },
      { id: 18, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/18.jpg' },
      { id: 19, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/19.jpg' },
      { id: 20, url: 'https://ik.imagekit.io/elementgroup/ADSR/GALERIA%20ADSR/JOGO%20-%20GD%20Foz%20Coa/20.jpg' },
      // Adicione mais fotos aqui...
    ]
  },
  {
    id: 19,
    title: 'SENIORES: ADSR VS TRANCOSO',
    subtitle: 'Campeonato Distrital 2025/26',
    date: '15 Março 2026',
    coverImage: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/653370668_1535281551931487_5847939112126442793_n.jpg',
    photos: [
      // Adicione apenas o URL da foto, sem necessidade de thumbnail
      { id: 1, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/651231826_1535281081931534_7604635708807627390_n.jpg' },
      { id: 2, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/654129363_1535281078598201_8469047388396412015_n.jpg' },
      { id: 3, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/653710692_1535282991931343_2172734458447474330_n.jpg' },
      { id: 4, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/653387317_1535281575264818_6615301992811896769_n.jpg' },
      { id: 5, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/653043207_1535281545264821_3021540793149656379_n.jpg' },
      { id: 6, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/651161200_1535281568598152_3241965146491060242_n.jpg' },
      { id: 7, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/651765722_1535283015264674_5556667749168433091_n.jpg' },
      { id: 8, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/650797099_1535283065264669_4141141357266645883_n.jpg' },
      { id: 9, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/650797099_1535283065264669_4141141357266645883_n.jpg' },
      { id: 10, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/650797099_1535283065264669_4141141357266645883_n.jpg' },
      { id: 11, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/653698448_1535282685264707_2938139612342533587_n.jpg' },
      { id: 12, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/651236246_1535282731931369_2867098979692778043_n.jpg' },
      { id: 13, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/653399646_1535282778598031_2569577475205599086_n.jpg' },
      { id: 14, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/651763556_1535281661931476_7399327415813773473_n.jpg' },
      { id: 15, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/653370668_1535281551931487_5847939112126442793_n.jpg' },
      { id: 16, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/652227331_1535282908598018_4695423720803672575_n.jpg' },
      { id: 17, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/652227331_1535282908598018_4695423720803672575_n.jpg' },
      { id: 18, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/652384763_1535282745264701_3484532611506314959_n.jpg' },
      { id: 19, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/652909333_1535282885264687_3041691874604131503_n.jpg' },
      { id: 20, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/652329717_1535282725264703_2108209086121545789_n.jpg' },
      { id: 21, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/652897243_1535282931931349_4849728715225646532_n.jpg' },
      { id: 22, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/653440820_1535281548598154_8861647900528153290_n.jpg' },
      { id: 23, url: 'https://ik.imagekit.io/hpkvbu9sn/ADSR%20NEW%20VS/650979999_1535282728598036_899068552873647137_n.jpg' },
      // Adicione mais fotos aqui...
    ]
  },
];

export interface GalleryVideo {
  url: string;
  title: string;
  subtitle: string;
  poster: string;
}

export const GALLERY_VIDEOS: GalleryVideo[] = [
  {
    url: 'https://res.cloudinary.com/dwthlkkum/video/upload/v1779380192/AQPbguxDPo89QcudWwo0W0E0MdNE9r44We6BOyGGanu5g5aewy5yQRhAMDwnpkt09zrlqf2o3VvVvm5pk5ldo5o2sDDzO8Hz3cBvG0lu7RqC-Q_oc4tdc.mp4',
    poster: 'https://res.cloudinary.com/dwthlkkum/image/upload/v1779380488/AS_PALAVRAS_DO_MISTER_3_tw2ipe.png',
    title: 'As palavras do Mister Eduardo Marques',
    subtitle: 'SUB-12'
  },
  {
    url: 'https://res.cloudinary.com/dytkvxus2/video/upload/q_auto/f_auto/v1778846432/AQPztBIKRz98rbNgzUbsA8-T6Y8oV3m3VcWTY42cQFRjablkPB_T0cqiji0kSDN5xbbI8lQEhrRUWz5_6WSSSBBJJI3NJa43nNuD_k4azvxKYg_b1weca.mp4',
    poster: 'https://res.cloudinary.com/dwthlkkum/image/upload/v1779378074/AS_PALAVRAS_DO_MISTER_2_foi9f9.png',
    title: 'As palavras do Mister FRIIKIQUE',
    subtitle: 'SUB-8'
  },
  {
    url: 'https://res.cloudinary.com/dytkvxus2/video/upload/q_auto/f_auto/v1778846433/AQOB_V2gQ69utmGXdGp-zzPuFWuxrJIdpwhh0ai9TKbXabFU8rjBZtJybVdVliO0TGquNLTn1g7k8otGCoWj9-hw9eMxoeGeymEQda8_mvglvm.mp4',
    poster: 'https://res.cloudinary.com/dwthlkkum/image/upload/v1779378010/AS_PALAVRAS_DO_MISTER_1_pboksw.png',
    title: 'As palavras do Mister Valter Santos',
    subtitle: 'SUB-10'
  },
  {
    url: 'https://res.cloudinary.com/dytkvxus2/video/upload/q_auto/f_auto/v1778846455/AQNTXLYW-RrZb8PBZw4J63Lmp_92gybyADjinryYNmz4CwMzKKchbGzR36EtzjMrB9j__CMTJ1ntefFPcex78Wzxm8VR02TidArZfPTrgO24og_dorz3p.mp4',
    poster: 'https://res.cloudinary.com/dwthlkkum/image/upload/v1779377810/AS_PALAVRAS_DO_MISTER_cjy1se.png',
    title: 'As palavras do Mister Davide Oliveira',
    subtitle: 'SUB-14'
  },
  {
    url: 'https://res.cloudinary.com/dytkvxus2/video/upload/v1778230435/Flash_Interview_wo8rmw.mp4',
    poster: 'https://res.cloudinary.com/dwthlkkum/image/upload/v1779378554/FLASH_INTERVIEW_cpyr46.png',
    title: 'Flash Interview: Gonçalo Tavares',
    subtitle: 'SUB-16'
  },
  {
    url: 'https://res.cloudinary.com/di8qh6rc0/video/upload/q_auto/f_auto/v1775386390/FDownloader.net-1655148628996808-_1080p_ncpbvm.mp4',
    poster: 'https://res.cloudinary.com/di8qh6rc0/image/upload/q_auto/f_auto/v1775386847/FLASH_INTERVIEW_p4vw82.png',
    title: 'Flash Interview: Mister Davide Oliveira',
    subtitle: 'SUB-14 Allianz 1ª Divisão'
  },
  {
    url: 'https://res.cloudinary.com/dzcwhljmz/video/upload/q_auto/f_auto/v1775296663/ADSR_Flash_Interview_qavcsw.mp4',
    poster: 'https://res.cloudinary.com/di8qh6rc0/image/upload/q_auto/f_auto/v1775298633/FLASH_INTERVIEW_r06owp.png',
    title: 'Flash Interview: Mister Rui Pedro após vitória nos oitavos da Taça',
    subtitle: 'Oitavos Taça'
  },
  {
    url: 'https://res.cloudinary.com/db3y3teyv/video/upload/v1774893509/WhatsApp_Video_2026-03-21_at_23.35.24_mtc54i.mp4',
    poster: 'https://res.cloudinary.com/db3y3teyv/video/upload/so_0,w_800,q_auto,f_jpg/v1774893509/WhatsApp_Video_2026-03-21_at_23.35.24_mtc54i.jpg',
    title: 'Apresentação Website Oficial AD São Romão',
    subtitle: 'Website Oficial'
  },
  {
    url: 'https://res.cloudinary.com/db3y3teyv/video/upload/v1773058821/FDownloader.Net_AQM8YjVeL3RA_YPdMnFh5PqadfRypS8d16sx3hWqnsIBAfEZXChrJNj_FOe4xiCenuF1vq3ZRYwNO6xsLwvFEZgjMuSKLdb2sleNVo-eLpwFaw_720p__HD_n7idaz.mp4',
    poster: 'https://res.cloudinary.com/db3y3teyv/video/upload/so_0,w_800,q_auto,f_jpg/v1773058821/FDownloader.Net_AQM8YjVeL3RA_YPdMnFh5PqadfRypS8d16sx3hWqnsIBAfEZXChrJNj_FOe4xiCenuF1vq3ZRYwNO6xsLwvFEZgjMuSKLdb2sleNVo-eLpwFaw_720p__HD_n7idaz.jpg',
    title: 'Patrocinadores AD São Romão 2025',
    subtitle: 'Patrocinadores'
  },
  {
    url: 'https://res.cloudinary.com/db3y3teyv/video/upload/v1773059307/ADSR_Presi_b5jzsg.mp4',
    poster: 'https://res.cloudinary.com/db3y3teyv/video/upload/so_0,w_800,q_auto,f_jpg/v1773059307/ADSR_Presi_b5jzsg.jpg',
    title: 'Pós-Jogo: Declarações do Presidente',
    subtitle: 'Entrevista'
  },
];
