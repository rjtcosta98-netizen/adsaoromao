/**
 * Regras dos parceiros sem Supabase nem Vite, para correrem no node:test
 * (src/gestao/parceiros.test.ts). O acesso à base de dados está em parceiros.ts.
 */

/** Pela ordem em que o site os mostra */
export const NIVEIS = ['Sponsor Principal', 'Parceiro Gold', 'Patrocinador Técnico', 'Parceiro Silver', 'Apoio Local'] as const;
export type Nivel = (typeof NIVEIS)[number];

export type EstadoParceiro = 'ativo' | 'por_renovar' | 'terminado';

export const ESTADOS: { valor: EstadoParceiro; rotulo: string }[] = [
  { valor: 'ativo', rotulo: 'Ativo' },
  { valor: 'por_renovar', rotulo: 'Por renovar' },
  { valor: 'terminado', rotulo: 'Terminado' },
];

/** Tabela parceiros: o que o site mostra */
export interface PublicoParceiro {
  nome: string;
  fundo: string | null;
  sitio: string | null;
  nivel: Nivel | null;
  na_cup: boolean;
  estado: EstadoParceiro;
  ordem: number;
}

/** Tabela parceiros_privado: só a gestão vê */
export interface FichaInterna {
  contacto_nome: string | null;
  contacto_telefone: string | null;
  contacto_email: string | null;
  valor: number | null;
  apoio: string | null;
  inicio: string | null;
  fim: string | null;
  notas: string | null;
}

export interface Parceiro extends PublicoParceiro {
  id: number;
  logo: string | null;
  privado: FichaInterna | null;
}

/** O que está nos campos do editor, em texto enquanto se escreve */
export interface CamposParceiro {
  nome: string;
  fundo: string;
  sitio: string;
  nivel: Nivel | null;
  na_cup: boolean;
  estado: EstadoParceiro;
  ordem: string;
  contacto_nome: string;
  contacto_telefone: string;
  contacto_email: string;
  valor: string;
  apoio: string;
  inicio: string;
  fim: string;
  notas: string;
}

export type ErrosParceiro = Partial<Record<keyof CamposParceiro | 'fotos', string>>;

export const CAMPOS_NOVO: CamposParceiro = {
  nome: '',
  fundo: '',
  sitio: '',
  nivel: null,
  na_cup: false,
  estado: 'ativo',
  ordem: '0',
  contacto_nome: '',
  contacto_telefone: '',
  contacto_email: '',
  valor: '',
  apoio: '',
  inicio: '',
  fim: '',
  notas: '',
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALOR = /^\d{1,8}([.,]\d{1,2})?$/;
const ORDEM = /^-?\d{1,6}$/;
const DIA = 86_400_000;

/** "2026-02-30" e "30/06/2027" não passam; o Chrome passa o 30 de fevereiro a março, o Safari dá NaN */
function dataValida(iso: string): boolean {
  const t = Date.parse(`${iso}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) && !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === iso;
}

/** '#032D61' ou '032d61' -> '#032d61'; null se não for uma cor #rrggbb */
export function corNormal(texto: string): string | null {
  const t = texto.trim().replace(/^#/, '').toLowerCase();
  return /^[0-9a-f]{6}$/.test(t) ? `#${t}` : null;
}

/** Por nível do site (sem nível no fim), depois pela ordem e pelo nome */
export function ordenarParceiros<T extends Pick<PublicoParceiro, 'nivel' | 'ordem' | 'nome'>>(lista: T[]): T[] {
  const peso = (n: Nivel | null) => (n === null ? NIVEIS.length : NIVEIS.indexOf(n));
  return [...lista].sort((a, b) => peso(a.nivel) - peso(b.nivel) || a.ordem - b.ordem || a.nome.localeCompare(b.nome, 'pt'));
}

/** Aviso para um parceiro ainda ativo com o acordo a acabar nos próximos 30 dias ou já acabado; datas "AAAA-MM-DD" */
export function avisoDoFim(estado: EstadoParceiro, fim: string | null, hoje: string): string | null {
  if (estado !== 'ativo' || !fim) return null;
  // As duas datas lidas em UTC: a diferença dá dias inteiros, mesmo com a mudança da hora
  const dias = Math.round((Date.parse(fim) - Date.parse(hoje)) / DIA);
  if (dias > 30) return null;
  if (dias < 0) return 'O acordo já acabou';
  if (dias === 0) return 'O acordo acaba hoje';
  return dias === 1 ? 'O acordo acaba amanhã' : `O acordo acaba daqui a ${dias} dias`;
}

export function validarParceiro(c: CamposParceiro): ErrosParceiro {
  const erros: ErrosParceiro = {};
  const fundo = c.fundo.trim();
  const email = c.contacto_email.trim();
  const valor = c.valor.trim();
  const ordem = c.ordem.trim();
  if (!c.nome.trim()) erros.nome = 'Escreve o nome do parceiro.';
  if (fundo && !corNormal(fundo)) erros.fundo = 'Escreve a cor como #032d61, ou escolhe-a no quadrado ao lado.';
  if (ordem && !ORDEM.test(ordem)) erros.ordem = 'Escreve um número inteiro, como 1 ou 10.';
  if (email && !EMAIL.test(email)) erros.contacto_email = 'Este email não parece certo. Confirma, como nome@empresa.pt.';
  if (valor && !VALOR.test(valor)) erros.valor = 'Escreve só o número, como 1500 ou 250,50.';
  if (c.inicio && !dataValida(c.inicio)) erros.inicio = 'Esta data não existe.';
  if (c.fim && !dataValida(c.fim)) erros.fim = 'Esta data não existe.';
  else if (c.inicio && c.fim && dataValida(c.inicio) && c.fim < c.inicio) erros.fim = 'O fim não pode ser antes do início.';
  return erros;
}

const ouNull = (texto: string) => texto.trim() || null;

/** Os campos já validados, prontos para as duas tabelas; o logótipo vem das fotografias */
export function paraGravar(c: CamposParceiro): { publico: PublicoParceiro; privado: FichaInterna } {
  const sitio = c.sitio.trim();
  const valor = c.valor.trim();
  return {
    publico: {
      nome: c.nome.trim(),
      fundo: corNormal(c.fundo),
      // Sem http, o site tratava «www.empresa.pt» como uma página dele
      sitio: sitio ? (/^https?:\/\//i.test(sitio) ? sitio : `https://${sitio}`) : null,
      nivel: c.nivel,
      na_cup: c.na_cup,
      estado: c.estado,
      ordem: Number(c.ordem.trim() || 0),
    },
    privado: {
      contacto_nome: ouNull(c.contacto_nome),
      contacto_telefone: ouNull(c.contacto_telefone),
      contacto_email: ouNull(c.contacto_email),
      valor: valor ? Number(valor.replace(',', '.')) : null,
      apoio: ouNull(c.apoio),
      inicio: c.inicio || null,
      fim: c.fim || null,
      notas: ouNull(c.notas),
    },
  };
}

export function camposDe(p: Parceiro): CamposParceiro {
  const f = p.privado;
  return {
    nome: p.nome,
    fundo: p.fundo ?? '',
    sitio: p.sitio ?? '',
    nivel: p.nivel,
    na_cup: p.na_cup,
    estado: p.estado,
    ordem: String(p.ordem),
    contacto_nome: f?.contacto_nome ?? '',
    contacto_telefone: f?.contacto_telefone ?? '',
    contacto_email: f?.contacto_email ?? '',
    valor: f?.valor == null ? '' : String(f.valor).replace('.', ','),
    apoio: f?.apoio ?? '',
    inicio: f?.inicio ?? '',
    fim: f?.fim ?? '',
    notas: f?.notas ?? '',
  };
}
