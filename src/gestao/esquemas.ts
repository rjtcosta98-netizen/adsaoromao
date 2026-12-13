import type { SquadSection } from '@/types';
import { chaveEquipa, type Chave, type ClubeCup } from '@/lib/reservas';
import { ESCALOES, nomeCompleto } from '@/components/equipas/dados';
import { clubesPorChave, nomeDaEquipa } from '@/components/cup/dados';
import type { Esquema, Opcao } from './editor/logica';
import { caminhoInterno } from '@/lib/caminho';

// O site só segue caminhos dentro dele (ver caminhoInterno)
const paginaDoSite = (v: unknown) => (caminhoInterno(typeof v === 'string' ? v : undefined) ? null : 'escreve um endereço do site que comece por /, como /noticias/6.');

/*
 * Um esquema por chave da tabela `conteudos`, com a forma exata da reserva
 * (src/lib/reservas.ts): o site lê o que se grava com essa forma. Os campos que
 * o esquema não mostra (as chaves internas dos clubes, os ids) passam como estão.
 */

export interface Pagina {
  /** Secção do menu Mais */
  grupo: 'Vídeos' | 'Equipas' | 'Clube' | 'ADSR Cup';
  titulo: string;
  /** O que lá se muda, numa linha */
  detalhe: string;
  esquema: Esquema;
}

const juntarTextos = (...partes: unknown[]) => partes.filter((p) => p !== undefined && p !== null && p !== '').join(' · ');

const VIDEO_MP4 = 'O endereço do ficheiro de vídeo, a acabar em .mp4.';

// ── Vídeos ───────────────────────────────────────────────────

const VIDEOS: Esquema = {
  tipo: 'lista',
  rotulo: '',
  novo: 'vídeo',
  modelo: { url: '', poster: '', title: '', subtitle: '' },
  resumo: (v) => juntarTextos(v.title, v.subtitle),
  item: {
    tipo: 'objeto',
    rotulo: '',
    campos: {
      title: { tipo: 'texto', rotulo: 'Título' },
      subtitle: { tipo: 'texto', rotulo: 'Escalão', ajuda: 'Aparece por baixo do título, como SUB-12.' },
      url: { tipo: 'url', rotulo: 'Endereço do vídeo', ajuda: VIDEO_MP4 },
      poster: { tipo: 'imagem', rotulo: 'Imagem de capa', ajuda: 'Aparece antes de o vídeo começar. Envia uma fotografia ou cola o endereço.' },
    },
  },
};

// ── Equipas ──────────────────────────────────────────────────

/** Número seguinte aos das pessoas da equipa: o site usa-o para as distinguir */
const proximoId = (doc: { secoes?: SquadSection[] }) =>
  Math.max(0, ...(doc.secoes ?? []).flatMap((s) => s.members.map((m) => Number(m.id) || 0))) + 1;

const PESSOA: Esquema = {
  tipo: 'objeto',
  rotulo: '',
  campos: {
    name: { tipo: 'texto', rotulo: 'Nome' },
    role: {
      tipo: 'texto',
      rotulo: 'Função ou posição',
      ajuda: 'Na equipa técnica, a função (Treinador Principal, Treinador Adjunto...). Num jogador, a posição; em branco, vale a da secção.',
    },
    image: { tipo: 'imagem', rotulo: 'Fotografia' },
    number: { tipo: 'numero', rotulo: 'Número da camisola', opcional: true },
    isPromoCard: {
      tipo: 'sim',
      rotulo: 'Cartaz do plantel',
      opcional: true,
      ajuda: 'Ligado, a imagem é um cartaz oficial do plantel e não a fotografia de uma pessoa.',
    },
    isTeamPhoto: { tipo: 'sim', rotulo: 'Fotografia de grupo', opcional: true, ajuda: 'Ligado, a imagem é a fotografia da equipa inteira.' },
  },
};

const EQUIPA: Esquema = {
  tipo: 'objeto',
  rotulo: '',
  campos: {
    secoes: {
      tipo: 'lista',
      rotulo: 'Plantel e equipa técnica',
      ajuda: 'Cada secção é um grupo de pessoas: Equipa Técnica, Guarda-Redes, Defesas...',
      novo: 'secção',
      modelo: { title: '', members: [] },
      resumo: (s) => juntarTextos(s.title, s.members?.length ? `${s.members.length} ${s.members.length === 1 ? 'pessoa' : 'pessoas'}` : ''),
      item: {
        tipo: 'objeto',
        rotulo: '',
        campos: {
          title: {
            tipo: 'texto',
            rotulo: 'Nome da secção',
            ajuda: 'O site reconhece «Equipa Técnica» e «Novas Contratações» por este nome: escreve-os assim.',
          },
          members: {
            tipo: 'lista',
            rotulo: 'Pessoas',
            novo: 'pessoa',
            modelo: (doc: { secoes?: SquadSection[] }) => ({ id: proximoId(doc), name: '', role: '', image: '' }),
            resumo: (m) => m.name,
            item: PESSOA,
          },
        },
      },
    },
    trofeus: {
      tipo: 'lista',
      rotulo: 'Troféus',
      novo: 'troféu',
      modelo: { titulo: '', vezes: 1, epocas: [] },
      resumo: (t) => t.titulo,
      item: {
        tipo: 'objeto',
        rotulo: '',
        campos: {
          titulo: { tipo: 'texto', rotulo: 'Troféu', ajuda: 'Como Campeão Distrital 1ª Divisão.' },
          vezes: { tipo: 'numero', rotulo: 'Quantas vezes' },
          epocas: { tipo: 'textos-por-linha', rotulo: 'Épocas', ajuda: 'Uma por linha, como 2012/13.' },
          nota: { tipo: 'texto', rotulo: 'Nota', opcional: true, ajuda: 'Aparece junto ao troféu, como AF Guarda.' },
        },
      },
    },
    foto: {
      tipo: 'objeto',
      rotulo: 'Fotografia de grupo',
      opcional: 'nulo',
      ajuda: 'A fotografia do plantel no cabeçalho da página da equipa. Sem ela, aparece o cartaz do plantel ou uma fotografia antiga.',
      modelo: { ficheiro: '', altura: 1066, foco: '50%' },
      campos: {
        ficheiro: {
          tipo: 'imagem',
          rotulo: 'Fotografia',
          // As do site são um nome em public/images/plantel; as enviadas, um endereço completo
          previa: (v) => (/^https?:\/\//.test(v) ? v : `/images/plantel/${v}.jpg`),
          junto: (_url, medidas) => (medidas ? { altura: Math.round((medidas.altura * 1600) / medidas.largura) } : {}),
        },
        altura: {
          tipo: 'numero',
          rotulo: 'Altura da fotografia',
          ajuda: 'Em píxeis, para 1600 de largura. Preenche-se sozinha quando envias a fotografia.',
        },
        foco: {
          tipo: 'texto',
          rotulo: 'Enquadramento',
          ajuda: 'No cabeçalho só cabe uma faixa da fotografia: 0% mostra o topo, 100% o fundo. Escolhe o valor em que se veem as cabeças e os pés, como 68%.',
        },
      },
    },
  },
};

const MELHOR_JOGADOR: Esquema = {
  tipo: 'objeto',
  rotulo: '',
  campos: {
    epoca: { tipo: 'texto', rotulo: 'Época', ajuda: 'Como 25/26.' },
    nome: { tipo: 'texto', rotulo: 'Nome' },
    posicao: { tipo: 'texto', rotulo: 'Posição' },
    imagem: { tipo: 'imagem', rotulo: 'Fotografia' },
  },
};

// ── Clube ────────────────────────────────────────────────────

const FEITOS: Opcao[] = [
  { valor: 'titulo', rotulo: 'Título' },
  { valor: 'presenca', rotulo: 'Presença' },
];

const GERAL: Esquema = {
  tipo: 'objeto',
  rotulo: '',
  campos: {
    fotos: {
      tipo: 'objeto',
      rotulo: 'Fotografias',
      ajuda: 'As fotografias dos capítulos da página do clube.',
      campos: {
        historia: { tipo: 'imagem', rotulo: 'História' },
        equipaAntiga: { tipo: 'imagem', rotulo: 'Equipa antiga' },
        sede: { tipo: 'imagem', rotulo: 'Sede' },
        trofeus: { tipo: 'imagem', rotulo: 'Troféus' },
        estadio: { tipo: 'imagem', rotulo: 'Estádio' },
      },
    },
    documentario: { tipo: 'url', rotulo: 'Vídeo do documentário', ajuda: VIDEO_MP4 },
    ficha: {
      tipo: 'lista',
      rotulo: 'Ficha do clube',
      ajuda: 'Os números ao lado da história, como a fundação e os sócios.',
      novo: 'linha',
      modelo: { rotulo: '', valor: '' },
      resumo: (f) => f.rotulo,
      item: {
        tipo: 'objeto',
        rotulo: '',
        campos: {
          rotulo: { tipo: 'texto', rotulo: 'Título', ajuda: 'Como Fundação.' },
          valor: { tipo: 'texto', rotulo: 'Valor', ajuda: 'Como 10 de outubro de 1962.' },
        },
      },
    },
  },
};

/** Uma época da linha do tempo, nos seniores e na formação */
const EPOCA: Esquema = {
  tipo: 'objeto',
  rotulo: '',
  campos: {
    epoca: { tipo: 'texto', rotulo: 'Época', ajuda: 'Como 1981/82.' },
    titulo: { tipo: 'texto', rotulo: 'Título' },
    tipo: {
      tipo: 'opcao',
      rotulo: 'Marca do título',
      opcional: true,
      ajuda: 'Só quando o título da época já é a conquista ou a presença.',
      opcoes: FEITOS,
    },
    texto: { tipo: 'longo', rotulo: 'Texto', opcional: true },
    conquistas: {
      tipo: 'lista',
      rotulo: 'Conquistas',
      opcional: true,
      novo: 'conquista',
      modelo: { tipo: 'titulo', texto: '' },
      resumo: (c) => c.texto,
      item: {
        tipo: 'objeto',
        rotulo: '',
        campos: {
          tipo: { tipo: 'opcao', rotulo: 'Tipo', opcoes: FEITOS },
          texto: { tipo: 'texto', rotulo: 'Texto' },
          nota: { tipo: 'texto', rotulo: 'Nota', opcional: true },
        },
      },
    },
    jogo: {
      tipo: 'objeto',
      rotulo: 'Jogo',
      opcional: true,
      ajuda: 'O resultado de um jogo marcante dessa época.',
      modelo: { data: '', golosAdsr: 0, adversario: '', golosAdversario: 0 },
      campos: {
        data: { tipo: 'texto', rotulo: 'Data', ajuda: 'Como 11/01/1989.' },
        golosAdsr: { tipo: 'numero', rotulo: 'Golos da ADSR' },
        adversario: { tipo: 'texto', rotulo: 'Adversário' },
        golosAdversario: { tipo: 'numero', rotulo: 'Golos do adversário' },
      },
    },
    ligacao: {
      tipo: 'objeto',
      rotulo: 'Ligação',
      opcional: true,
      ajuda: 'Um botão para outra página do site.',
      modelo: { to: '', rotulo: '' },
      campos: {
        to: { tipo: 'texto', rotulo: 'Página', ajuda: 'O endereço dentro do site, como /adsr-cup.', confere: paginaDoSite },
        rotulo: { tipo: 'texto', rotulo: 'Texto do botão' },
      },
    },
  },
};

const resumoEpoca = (e: { epoca?: string; titulo?: string }) => juntarTextos(e.epoca, e.titulo);

const SENIORES: Esquema = {
  tipo: 'lista',
  rotulo: '',
  novo: 'década',
  modelo: { nome: '', titulo: '', epocas: [] },
  resumo: (d) => juntarTextos(d.nome, d.titulo),
  item: {
    tipo: 'objeto',
    rotulo: '',
    campos: {
      nome: { tipo: 'texto', rotulo: 'Década', ajuda: 'Como Década de 1980.' },
      titulo: { tipo: 'texto', rotulo: 'Título' },
      epocas: { tipo: 'lista', rotulo: 'Épocas', novo: 'época', modelo: { epoca: '', titulo: '' }, resumo: resumoEpoca, item: EPOCA },
    },
  },
};

const FORMACAO: Esquema = { tipo: 'lista', rotulo: '', novo: 'época', modelo: { epoca: '', titulo: '' }, resumo: resumoEpoca, item: EPOCA };

const epocasPalmares = (rotulo: string): Esquema => ({
  tipo: 'lista',
  rotulo,
  novo: 'época',
  modelo: { epoca: '' },
  resumo: (e) => juntarTextos(e.epoca, e.nota),
  item: {
    tipo: 'objeto',
    rotulo: '',
    campos: {
      epoca: { tipo: 'texto', rotulo: 'Época', ajuda: 'Como 1988/89.' },
      nota: { tipo: 'texto', rotulo: 'Nota', opcional: true, ajuda: 'Como 1/16 avos de final ou 2.ª Divisão.' },
    },
  },
});

const PALMARES: Esquema = {
  tipo: 'objeto',
  rotulo: '',
  campos: {
    seniores: {
      tipo: 'lista',
      rotulo: 'Seniores',
      ajuda: 'Uma linha por competição; o total é o número de épocas.',
      novo: 'competição',
      modelo: { competicao: '', tipo: 'titulo', epocas: [] },
      resumo: (c) => c.competicao,
      item: {
        tipo: 'objeto',
        rotulo: '',
        campos: {
          competicao: { tipo: 'texto', rotulo: 'Competição' },
          tipo: { tipo: 'opcao', rotulo: 'Tipo', opcoes: FEITOS },
          epocas: epocasPalmares('Épocas'),
        },
      },
    },
    formacao: {
      tipo: 'lista',
      rotulo: 'Formação',
      ajuda: 'Uma linha por escalão.',
      novo: 'escalão',
      modelo: { escalao: '', titulos: [], nacionais: [] },
      resumo: (f) => f.escalao,
      item: {
        tipo: 'objeto',
        rotulo: '',
        campos: {
          escalao: { tipo: 'texto', rotulo: 'Escalão', ajuda: 'Como Juniores.' },
          titulos: epocasPalmares('Títulos distritais'),
          nacionais: epocasPalmares('Presenças nacionais'),
        },
      },
    },
  },
};

const MEMBRO_ORGAO: Extract<Esquema, { tipo: 'objeto' }> = {
  tipo: 'objeto',
  rotulo: '',
  campos: {
    cargo: { tipo: 'texto', rotulo: 'Cargo' },
    nome: { tipo: 'texto', rotulo: 'Nome' },
    socio: { tipo: 'texto', rotulo: 'N.º de sócio' },
  },
};

const ORGAOS: Esquema = {
  tipo: 'objeto',
  rotulo: '',
  campos: {
    mandato: { tipo: 'texto', rotulo: 'Mandato', ajuda: 'Como 2026/2028.' },
    presidente: { ...MEMBRO_ORGAO, rotulo: 'Presidente da Direção' },
    orgaos: {
      tipo: 'lista',
      rotulo: 'Órgãos',
      novo: 'órgão',
      modelo: { nome: '', funcao: '', membros: [] },
      resumo: (o) => o.nome,
      item: {
        tipo: 'objeto',
        rotulo: '',
        campos: {
          nome: { tipo: 'texto', rotulo: 'Órgão', ajuda: 'Como Direção.' },
          funcao: { tipo: 'texto', rotulo: 'O que faz' },
          membros: {
            tipo: 'lista',
            rotulo: 'Membros',
            novo: 'membro',
            modelo: { cargo: '', nome: '', socio: '' },
            resumo: (m) => [m.cargo, m.nome].filter(Boolean).join(': '),
            item: MEMBRO_ORGAO,
          },
        },
      },
    },
  },
};

// ── ADSR Cup ─────────────────────────────────────────────────

// A contagem decrescente do site faz Date.parse a isto: um valor ilegível deixava-a a NaN
const dataLegivel = (v: unknown) => (Number.isNaN(Date.parse(String(v ?? ''))) ? 'escreve a data na forma 2027-06-10T00:00:00+01:00.' : null);
const DATA_HORA = 'Mantém a forma 2027-06-10T00:00:00+01:00; o +01:00 é a hora de verão de Portugal.';

const CUP_2027: Esquema = {
  tipo: 'objeto',
  rotulo: '',
  campos: {
    datas: { tipo: 'texto', rotulo: 'Datas por extenso', ajuda: 'Como 10, 12 e 13, 19 e 20 de junho de 2027.' },
    inicio: { tipo: 'texto', rotulo: 'Início do torneio', ajuda: `A contagem decrescente chega a zero aqui. ${DATA_HORA}`, confere: dataLegivel },
    fim: { tipo: 'texto', rotulo: 'Fim do torneio', ajuda: `Normalmente a meia-noite a seguir ao último dia. ${DATA_HORA}`, confere: dataLegivel },
    dias: {
      tipo: 'lista',
      rotulo: 'Dias do torneio',
      ajuda: 'Os dias como aparecem no cartaz, por grupos.',
      novo: 'grupo',
      modelo: { grupo: '', dias: [] },
      resumo: (g) => [g.grupo, (g.dias ?? []).map((d: { dia?: number }) => d.dia).join(', ')].filter(Boolean).join(': '),
      item: {
        tipo: 'objeto',
        rotulo: '',
        campos: {
          grupo: { tipo: 'texto', rotulo: 'Grupo', ajuda: 'Como Feriado ou Fim de semana.' },
          dias: {
            tipo: 'lista',
            rotulo: 'Dias',
            novo: 'dia',
            // O cartaz, o .ics e a contagem leem o primeiro dia de cada grupo
            confere: (v) => (Array.isArray(v) && v.length > 0 ? null : 'acrescenta pelo menos um dia.'),
            modelo: { semana: '' },
            resumo: (d) => [d.semana, d.dia].filter((p) => p !== undefined && p !== '').join(' '),
            item: {
              tipo: 'objeto',
              rotulo: '',
              campos: {
                semana: { tipo: 'texto', rotulo: 'Dia da semana', ajuda: 'Abreviado, como Sáb.' },
                dia: { tipo: 'numero', rotulo: 'Dia do mês' },
              },
            },
          },
        },
      },
    },
    cartaz: {
      tipo: 'objeto',
      rotulo: 'Cartaz',
      campos: {
        original: {
          tipo: 'imagem',
          rotulo: 'Cartaz',
          ajuda: 'Envia o cartaz ou cola o endereço: as duas versões de baixo passam a ser iguais a ele.',
          junto: (url) => ({ webp800: url, webp1600: url }),
        },
        webp800: { tipo: 'imagem', rotulo: 'Versão para telemóvel', ajuda: 'Muda sozinha quando mudas o cartaz.' },
        webp1600: { tipo: 'imagem', rotulo: 'Versão para computador', ajuda: 'Muda sozinha quando mudas o cartaz.' },
      },
    },
    mascote: { tipo: 'imagem', rotulo: 'Mascote', transparente: true },
  },
};

const CUP_2026: Esquema = {
  tipo: 'objeto',
  rotulo: '',
  campos: {
    noticia: {
      tipo: 'objeto',
      rotulo: 'Notícia',
      campos: { to: { tipo: 'texto', rotulo: 'Página da notícia', ajuda: 'O endereço dentro do site, como /noticias/6.', confere: paginaDoSite } },
    },
    padrinho: {
      tipo: 'objeto',
      rotulo: 'Padrinho',
      campos: {
        capa: { tipo: 'imagem', rotulo: 'Fotografia' },
        video: { tipo: 'url', rotulo: 'Vídeo', ajuda: VIDEO_MP4 },
      },
    },
    premiados: {
      tipo: 'lista',
      rotulo: 'Premiados',
      novo: 'prémio',
      modelo: { titulo: '', foto: '', alt: '' },
      resumo: (p) => p.titulo,
      item: {
        tipo: 'objeto',
        rotulo: '',
        campos: {
          titulo: { tipo: 'texto', rotulo: 'Prémio', ajuda: 'Como Campeões Sub-12.' },
          foto: { tipo: 'imagem', rotulo: 'Fotografia' },
          alt: { tipo: 'texto', rotulo: 'O que se vê na fotografia', ajuda: 'Para quem não consegue ver a imagem: descreve-a numa frase.' },
        },
      },
    },
  },
};

const opcoesClubes = (doc: { clubes?: ClubeCup[] }): Opcao[] =>
  (doc.clubes ?? []).map((c) => ({ valor: c.chave, rotulo: c.nome || 'Clube sem nome' }));

const CUP_CLUBES: Esquema = {
  tipo: 'objeto',
  rotulo: '',
  campos: {
    clubes: {
      tipo: 'lista',
      rotulo: 'Clubes',
      ajuda: 'Os clubes que jogam a Cup, com o emblema. Depois escolhem-se nas equipas de cada escalão.',
      novo: 'clube',
      // A chave liga as equipas ao clube e nunca se mostra: um nome que se muda não as desliga
      modelo: () => ({ chave: `clube-${Date.now().toString(36)}`, nome: '', logo: null }),
      resumo: (c) => c.nome,
      item: {
        tipo: 'objeto',
        rotulo: '',
        campos: {
          nome: { tipo: 'texto', rotulo: 'Nome' },
          logo: { tipo: 'imagem', rotulo: 'Emblema', opcional: 'nulo', transparente: true, ajuda: 'Sem emblema, aparecem as iniciais do clube.' },
        },
      },
    },
    escaloes: {
      tipo: 'lista',
      rotulo: 'Equipas por escalão',
      novo: 'escalão',
      modelo: () => ({ id: `escalao-${Date.now().toString(36)}`, nome: '', equipas: [] }),
      resumo: (e) => juntarTextos(e.nome, e.equipas?.length ? `${e.equipas.length} equipas` : ''),
      item: {
        tipo: 'objeto',
        rotulo: '',
        campos: {
          nome: { tipo: 'texto', rotulo: 'Escalão', ajuda: 'Como Sub-12.' },
          equipas: {
            tipo: 'lista',
            rotulo: 'Equipas',
            novo: 'equipa',
            modelo: { clube: '' },
            resumo: (q, _i, doc) => (q.clube || q.nome ? nomeDaEquipa(clubesPorChave(doc.clubes ?? []), q) : ''),
            item: {
              tipo: 'objeto',
              rotulo: '',
              campos: {
                clube: { tipo: 'opcao', rotulo: 'Clube', opcoes: opcoesClubes },
                sufixo: {
                  tipo: 'opcao',
                  rotulo: 'Equipa',
                  opcional: true,
                  ajuda: 'A ou B quando o clube leva duas equipas ao mesmo escalão.',
                  opcoes: [
                    { valor: 'A', rotulo: 'A' },
                    { valor: 'B', rotulo: 'B' },
                  ],
                },
                nome: {
                  tipo: 'texto',
                  rotulo: 'Nome próprio',
                  opcional: true,
                  ajuda: 'Só quando a equipa não se chama como o clube, como SL Benfica - EF Coimbra.',
                },
              },
            },
          },
        },
      },
    },
  },
};

// ── Páginas ──────────────────────────────────────────────────

const EQUIPAS = Object.fromEntries(
  ESCALOES.map((e): [string, Pagina] => [
    chaveEquipa(e.slug),
    { grupo: 'Equipas', titulo: nomeCompleto(e), detalhe: 'Plantel, equipa técnica, troféus e fotografia de grupo', esquema: EQUIPA },
  ]),
);

const FIXAS = {
  videos: { grupo: 'Vídeos', titulo: 'Vídeos', detalhe: 'Os vídeos da galeria do site', esquema: VIDEOS },
  melhor_jogador: { grupo: 'Equipas', titulo: 'Melhor jogador', detalhe: 'O jogador do ano votado pelos adeptos', esquema: MELHOR_JOGADOR },
  'clube:geral': { grupo: 'Clube', titulo: 'Geral', detalhe: 'Fotografias, documentário e ficha do clube', esquema: GERAL },
  'clube:seniores': { grupo: 'Clube', titulo: 'História dos seniores', detalhe: 'A linha do tempo, década a década', esquema: SENIORES },
  'clube:formacao': { grupo: 'Clube', titulo: 'História da formação', detalhe: 'A linha do tempo da formação', esquema: FORMACAO },
  'clube:palmares': { grupo: 'Clube', titulo: 'Palmarés', detalhe: 'Títulos e presenças dos seniores e da formação', esquema: PALMARES },
  'clube:orgaos': { grupo: 'Clube', titulo: 'Órgãos sociais', detalhe: 'O mandato, a direção e os outros órgãos', esquema: ORGAOS },
  'cup:2027': { grupo: 'ADSR Cup', titulo: 'Edição 2027', detalhe: 'Datas, contagem decrescente, cartaz e mascote', esquema: CUP_2027 },
  'cup:2026': { grupo: 'ADSR Cup', titulo: 'Edição 2026', detalhe: 'Notícia, padrinho e premiados', esquema: CUP_2026 },
  'cup:clubes': { grupo: 'ADSR Cup', titulo: 'Clubes e equipas', detalhe: 'Os clubes com emblema e as equipas de cada escalão', esquema: CUP_CLUBES },
} satisfies Record<Exclude<Chave, `equipa:${string}`>, Pagina>;

/** O menu Mais agrupa-as por `grupo`; dentro de cada grupo, por esta ordem */
export const PAGINAS: Record<string, Pagina> = { ...EQUIPAS, ...FIXAS };
