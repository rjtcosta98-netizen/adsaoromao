/*
 * Dados da página do clube. Vêm dos componentes antigos (ClubHistory,
 * ClubTimeline, ClubVideo, ClubMuseum, ClubStadium, ClubManagement), da
 * área de sócio (469 sócios ativos) e, a história e o palmarés, dos PDFs do
 * clube, sem nada acrescentado.
 */

export const FOTOS = {
  historia: 'https://ik.imagekit.io/elementgroup/ADSR/historia%20adsr.jpg',
  equipaAntiga: 'https://ik.imagekit.io/elementgroup/ADSR/ADSR%20Equipa%20antiga',
  sede: 'https://ik.imagekit.io/elementgroup/ADSR/SEDE%20ADSR.jpg',
  trofeus: 'https://ik.imagekit.io/elementgroup/ADSR/Trofeus%20ADSR',
  estadio: 'https://ik.imagekit.io/elementgroup/ADSR/Estadio%20ADSR?updatedAt=1772915710461',
};

/** Anos completos desde a fundação, a 10 de outubro de 1962 */
export const anosDeHistoria = (hoje = new Date()) => {
  const anos = hoje.getFullYear() - 1962;
  const antesDoAniversario = hoje.getMonth() < 9 || (hoje.getMonth() === 9 && hoje.getDate() < 10);
  return antesDoAniversario ? anos - 1 : anos;
};

export const COMO_CHEGAR = 'https://maps.app.goo.gl/SKtjuHyhzjYa8MuL8';

export const DOCUMENTARIO =
  'https://res.cloudinary.com/db3y3teyv/video/upload/v1773052114/FDownloader.Net_AQOPj2aEXlpqSH_jId16wS05HmZTB1hr360SeKz2Tq8iEfTWq8rGqU3wMg1vA_GBLE4BuR8nmjD-GauoRZ9uI4vzOCnSO4WxR52zfyO7JooL1w_720p__HD_teiilb.mp4';

// O Cloudinary gera a capa trocando a extensão para .jpg
export const capaDoDocumentario = (video: string) =>
  video.replace('/video/upload/', '/video/upload/so_0,f_jpg,q_80/').replace('.mp4', '.jpg');

/** Os capítulos da página, pela ordem da sub-navegação */
export const CAPITULOS = [
  { id: 'historia', nome: 'História' },
  { id: 'palmares', nome: 'Palmarés' },
  { id: 'linha-do-tempo', nome: 'Linha do tempo' },
  { id: 'memoria-viva', nome: 'Memória Viva' },
  { id: 'sede', nome: 'Sede' },
  { id: 'estadio', nome: 'Estádio' },
  { id: 'orgaos-sociais', nome: 'Órgãos sociais' },
];

// Os totais dos seniores e da formação são os das tabelas-resumo dos PDFs do clube (ver abaixo)
export const FICHA = [
  { rotulo: 'Fundação', valor: '10 de outubro de 1962' },
  { rotulo: 'Seniores', valor: '4 títulos distritais da 1.ª Divisão e 5 presenças nacionais' },
  { rotulo: 'Formação', valor: '10 títulos distritais e 5 presenças nacionais' },
  { rotulo: 'Atletas no ativo', valor: 'Mais de 180' },
  { rotulo: 'Sócios', valor: 'Mais de 469 ativos' },
];

/*
 * História e palmarés: vêm dos dois PDFs do clube, «História Séniores ADSR»
 * e «História Formação ADSR», com os factos tal como lá estão. A época de
 * 1997/98 dos seniores fica de fora: a linha do tempo do PDF dá-a como título
 * distrital da 1.ª Divisão, mas o resumo do mesmo PDF conta 4 títulos sem ela
 * (1981/82, 1984/85, 1987/88 e 1995/96). Falta o clube confirmar.
 */

/** Título conquistado ou presença numa competição */
export type Feito = 'titulo' | 'presenca';

export interface Conquista {
  tipo: Feito;
  texto: string;
  nota?: string;
}

/** Jogo da Taça de Portugal, com a ADSR primeiro, como no PDF */
export interface JogoHistorico {
  data: string;
  golosAdsr: number;
  adversario: string;
  golosAdversario: number;
}

export interface EpocaHistoria {
  epoca: string;
  titulo: string;
  /** Marca do próprio título da época, quando ele já é a conquista */
  tipo?: Feito;
  texto?: string;
  conquistas?: Conquista[];
  jogo?: JogoHistorico;
  ligacao?: { to: string; rotulo: string };
}

export interface Decada {
  nome: string;
  titulo: string;
  epocas: EpocaHistoria[];
}

export const SENIORES: Decada[] = [
  {
    nome: 'Década de 1960',
    titulo: 'A fundação',
    epocas: [
      {
        epoca: '1962',
        titulo: 'Fundação do clube',
        texto:
          'A 10 de outubro de 1962 nasce oficialmente a Associação Desportiva de São Romão, iniciando o seu percurso ao serviço do desporto e da comunidade.',
      },
    ],
  },
  {
    nome: 'Década de 1980',
    titulo: 'A primeira era de ouro',
    epocas: [
      {
        epoca: '1981/82',
        titulo: 'Campeões distritais da 1.ª Divisão',
        tipo: 'titulo',
        texto: 'Conquista do primeiro título máximo a nível distrital, garantindo a subida aos palcos nacionais.',
      },
      {
        epoca: '1982/83',
        titulo: 'Estreia nacional e na Taça',
        conquistas: [
          { tipo: 'presenca', texto: '1.ª presença da ADSR nos Campeonatos Nacionais de Seniores.' },
          { tipo: 'presenca', texto: 'Estreia na Taça de Portugal, alcançando a 2.ª eliminatória.' },
        ],
      },
      {
        epoca: '1983/84',
        titulo: 'Manutenção do estatuto',
        conquistas: [
          { tipo: 'presenca', texto: '2.ª presença consecutiva nos Campeonatos Nacionais.' },
          { tipo: 'presenca', texto: '2.ª presença na Taça de Portugal (eliminados na 1.ª eliminatória).' },
        ],
      },
      {
        epoca: '1984/85',
        titulo: 'Bicampeões distritais da 1.ª Divisão',
        tipo: 'titulo',
        texto: 'O clube volta a dominar o panorama distrital, carimbando mais um título da 1.ª Divisão.',
      },
      {
        epoca: '1987/88',
        titulo: 'Triplicação do sucesso',
        tipo: 'titulo',
        texto: 'A ADSR sagra-se campeã distrital da 1.ª Divisão pela 3.ª vez na sua história.',
      },
      {
        epoca: '1988/89',
        titulo: 'Campanha histórica na Taça',
        conquistas: [
          { tipo: 'presenca', texto: '3.ª presença nos Campeonatos Nacionais.' },
          {
            tipo: 'presenca',
            texto:
              '3.ª presença na Taça de Portugal, atingindo a sua melhor marca de sempre: os 1/16 avos de final. O percurso culminou a 11/01/1989 num jogo histórico frente ao CF Estrela da Amadora.',
          },
        ],
        jogo: { data: '11/01/1989', golosAdsr: 0, adversario: 'CF Estrela da Amadora', golosAdversario: 3 },
      },
    ],
  },
  {
    nome: 'Década de 1990',
    titulo: 'Regresso aos grandes palcos',
    epocas: [
      {
        epoca: '1995/96',
        titulo: 'Tetra distrital',
        tipo: 'titulo',
        texto: 'A equipa conquista o seu 4.º título de campeão distrital da 1.ª Divisão.',
      },
      {
        epoca: '1996/97',
        titulo: 'Regresso aos nacionais',
        tipo: 'presenca',
        texto: '4.ª presença do clube em campeonatos de âmbito nacional.',
      },
      {
        epoca: '1998/99',
        titulo: 'Consolidação e despedida da Taça',
        conquistas: [
          { tipo: 'presenca', texto: '5.ª e última presença nos Campeonatos Nacionais.' },
          {
            tipo: 'presenca',
            texto:
              '4.ª presença na Taça de Portugal. A 01/12/1998, numa eliminatória muito disputada na 3.ª eliminatória, a ADSR caiu de pé perante o Famalicão.',
          },
        ],
        jogo: { data: '01/12/1998', golosAdsr: 1, adversario: 'FC Famalicão', golosAdversario: 2 },
      },
    ],
  },
  {
    nome: 'Década de 2010',
    titulo: 'Novos títulos distritais',
    epocas: [
      {
        epoca: '2012/13',
        titulo: 'Campeões distritais da 2.ª Divisão',
        tipo: 'titulo',
        texto: 'O clube reconstrói o seu sucesso ao vencer o segundo escalão do distrito.',
      },
      {
        epoca: '2015/16',
        titulo: 'Bis na 2.ª Divisão',
        tipo: 'titulo',
        texto: 'A ADSR repete o feito e sagra-se novamente campeã distrital da 2.ª Divisão.',
      },
    ],
  },
];

export const FORMACAO: EpocaHistoria[] = [
  {
    epoca: '2008/09',
    titulo: 'O arranque dos títulos nos Iniciados',
    conquistas: [
      {
        tipo: 'titulo',
        texto: 'Campeão distrital de Iniciados',
        nota: 'Primeiro título registado nesta categoria dentro deste ciclo de ouro.',
      },
    ],
  },
  {
    epoca: '2009/10',
    titulo: 'A afirmação distrital e estreia nacional',
    conquistas: [
      { tipo: 'titulo', texto: 'Campeão distrital de Juvenis' },
      {
        tipo: 'presenca',
        texto: 'Campeonato Nacional de Iniciados',
        nota: '1.ª presença histórica na competição nacional deste escalão.',
      },
    ],
  },
  {
    epoca: '2010/11',
    titulo: 'Domínio nos Infantis e dupla presença nacional',
    conquistas: [
      { tipo: 'titulo', texto: 'Campeão distrital de Infantis' },
      { tipo: 'presenca', texto: 'Campeonato Nacional de Juvenis', nota: '1.ª presença nacional neste escalão.' },
      { tipo: 'presenca', texto: 'Campeonato Nacional de Iniciados', nota: '2.ª presença consecutiva no escalão nacional.' },
    ],
  },
  {
    epoca: '2011/12',
    titulo: 'O ano de ouro da formação',
    conquistas: [
      { tipo: 'titulo', texto: 'Campeão distrital de Juniores' },
      { tipo: 'titulo', texto: 'Campeão distrital de Iniciados' },
      {
        tipo: 'presenca',
        texto: 'Campeonato Nacional de Iniciados',
        nota: '3.ª presença consecutiva da equipa no escalão nacional.',
      },
    ],
  },
  {
    epoca: '2012/13',
    titulo: 'Juniores ao mais alto nível e bicampeonato de Iniciados',
    conquistas: [
      { tipo: 'titulo', texto: 'Campeão distrital de Iniciados (bicampeonato)' },
      { tipo: 'titulo', texto: 'Campeão distrital de Infantis' },
      {
        tipo: 'presenca',
        texto: 'Campeonato Nacional de Juniores (2.ª Divisão Nacional)',
        nota: 'Presença marcante da equipa de Sub-19 nos palcos nacionais.',
      },
    ],
  },
  {
    epoca: '2014/15',
    titulo: 'Mais um trunfo na base',
    conquistas: [{ tipo: 'titulo', texto: 'Campeão distrital de Infantis' }],
  },
  {
    epoca: '2016/17',
    titulo: 'O regresso dos Iniciados ao topo distrital',
    conquistas: [{ tipo: 'titulo', texto: 'Campeão distrital de Iniciados' }],
  },
  {
    epoca: '2022/23',
    titulo: 'O início da ADSR Cup',
    texto:
      'Início do maior torneio de formação da Serra da Estrela: a Associação Desportiva de São Romão sonhou com a sua organização e o evento nasceu. Já vai na 5.ª edição (2023, 2024, 2025, 2026 e 2027).',
    ligacao: { to: '/adsr-cup', rotulo: 'Conhecer a ADSR Cup' },
  },
  {
    epoca: '2024/25',
    titulo: 'A glória recente',
    conquistas: [
      {
        tipo: 'titulo',
        texto: 'Campeão distrital de Infantis',
        nota: 'O mais recente troféu conquistado para as vitrines do clube.',
      },
    ],
  },
];

/** Época de uma linha do palmarés, com a nota (eliminatória, divisão) quando a há */
export interface EpocaPalmares {
  epoca: string;
  nota?: string;
}

/** Resumo do palmarés sénior: o total de cada linha é o número de épocas */
export const PALMARES_SENIORES: { competicao: string; tipo: Feito; epocas: EpocaPalmares[] }[] = [
  {
    competicao: 'Campeonato Distrital da 1.ª Divisão',
    tipo: 'titulo',
    epocas: [{ epoca: '1981/82' }, { epoca: '1984/85' }, { epoca: '1987/88' }, { epoca: '1995/96' }],
  },
  {
    competicao: 'Campeonato Distrital da 2.ª Divisão',
    tipo: 'titulo',
    epocas: [{ epoca: '2012/13' }, { epoca: '2015/16' }],
  },
  {
    competicao: 'Campeonatos Nacionais',
    tipo: 'presenca',
    epocas: [{ epoca: '1982/83' }, { epoca: '1983/84' }, { epoca: '1988/89' }, { epoca: '1996/97' }, { epoca: '1998/99' }],
  },
  {
    competicao: 'Taça de Portugal',
    tipo: 'presenca',
    epocas: [{ epoca: '1982/83' }, { epoca: '1983/84' }, { epoca: '1988/89', nota: '1/16 avos de final' }, { epoca: '1998/99' }],
  },
];

/** Resumo do palmarés da formação, por escalão */
export const PALMARES_FORMACAO: { escalao: string; titulos: EpocaPalmares[]; nacionais: EpocaPalmares[] }[] = [
  { escalao: 'Juniores', titulos: [{ epoca: '2011/12' }], nacionais: [{ epoca: '2012/13', nota: '2.ª Divisão' }] },
  { escalao: 'Juvenis', titulos: [{ epoca: '2009/10' }], nacionais: [{ epoca: '2010/11' }] },
  {
    escalao: 'Iniciados',
    titulos: [{ epoca: '2008/09' }, { epoca: '2011/12' }, { epoca: '2012/13' }, { epoca: '2016/17' }],
    nacionais: [{ epoca: '2009/10' }, { epoca: '2010/11' }, { epoca: '2011/12' }],
  },
  {
    escalao: 'Infantis',
    titulos: [{ epoca: '2010/11' }, { epoca: '2012/13' }, { epoca: '2014/15' }, { epoca: '2024/25' }],
    nacionais: [],
  },
];

/*
 * Lista eleita para o mandato 2026/2028: é a mesma, nome a nome e número a
 * número, da notícia «Lista de Órgãos Sociais 26/28» (public/images/listafinal.png).
 */
export const MANDATO = '2026/2028';

export interface Membro {
  cargo: string;
  nome: string;
  socio: string;
}

export interface Orgao {
  nome: string;
  funcao: string;
  membros: Membro[];
}

export const PRESIDENTE: Membro = { cargo: 'Presidente da Direção', nome: 'Rafael Eduardo Marques Figueiredo', socio: '69' };

export const ORGAOS: Orgao[] = [
  {
    nome: 'Direção',
    funcao: 'Gestão executiva e administração do clube',
    membros: [
      { cargo: 'Vice-presidente', nome: 'Luís Manuel Mendes Silva', socio: '24' },
      { cargo: '1.º secretário', nome: 'Ana Piedade Pereira Martins', socio: '159' },
      { cargo: '2.º secretário', nome: 'Pedro Nuno Veloso Loureiro', socio: '89' },
      { cargo: 'Tesoureiro', nome: 'Manuel António Silva Martins', socio: '51' },
      { cargo: '1.º vogal', nome: 'João Carlos Silva Martins', socio: '63' },
      { cargo: '2.º vogal', nome: 'José António Martins da Costa', socio: '43' },
      { cargo: '3.º vogal', nome: 'Carlos Jorge Pinheiro Carvalho', socio: '120' },
      { cargo: '4.º vogal', nome: 'Nuno Tiago Santos Freitas', socio: '218' },
      { cargo: '5.º vogal', nome: 'Carlos Alberto Matias da Silva', socio: '138' },
      { cargo: '6.º vogal', nome: 'Ivo Ricardo Moura Cosme', socio: '81' },
      { cargo: '7.º vogal', nome: 'António Manuel Ribeiro dos Santos', socio: '95' },
    ],
  },
  {
    nome: 'Mesa da Assembleia Geral',
    funcao: 'Órgão deliberativo supremo',
    membros: [
      { cargo: 'Presidente', nome: 'Duarte José Draque Marvanejo', socio: '106' },
      { cargo: '1.º secretário', nome: 'Daniel Marques Valentim', socio: '71' },
      { cargo: '2.º secretário', nome: 'Sílvia Alexandra Almeida Abreu Saraiva', socio: '460' },
    ],
  },
  {
    nome: 'Conselho Fiscal',
    funcao: 'Fiscalização e rigor financeiro',
    membros: [
      { cargo: 'Presidente', nome: 'Jason Silva', socio: '216' },
      { cargo: 'Secretário', nome: 'Márcio Rafael Correia Brito', socio: '92' },
      { cargo: 'Relator', nome: 'Sérgio Paulo Martins Saraiva', socio: '217' },
    ],
  },
];
