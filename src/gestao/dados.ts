import type { PostgrestError } from '@supabase/supabase-js';
import type { Product } from '@/types';
import { gestao } from './cliente';
import { apagarFicheiros } from './envio';

/**
 * Leituras e escritas da gestão nas tabelas da migração gestao_conteudo_migration.sql.
 * Cada função devolve os dados ou lança um Error com a mensagem a mostrar no ecrã.
 */

export interface FotoAlbum {
  id: number;
  caminho: string;
  caminho_mini: string | null;
  largura: number | null;
  altura: number | null;
  ordem: number;
}

export interface Album {
  id: number;
  titulo: string;
  subtitulo: string;
  data: string;
  escalao: string | null;
  publicado: boolean;
  capa_id: number | null;
  fotos: FotoAlbum[];
}

export type CamposAlbum = Pick<Album, 'titulo' | 'subtitulo' | 'data' | 'escalao'>;

export interface Noticia {
  id: number;
  titulo: string;
  categoria: string;
  data: string;
  texto: string;
  fotos: string[];
  publicada: boolean;
}

export type CamposNoticia = Omit<Noticia, 'id'>;

export type CategoriaProduto = Product['category'];

export interface Produto {
  id: number;
  nome: string;
  preco: number | null;
  categoria: CategoriaProduto;
  tamanhos: string[];
  fotos: string[];
  visivel: boolean;
  esgotado: boolean;
  /** Etiqueta «Novo» na loja do site */
  novo: boolean;
}

export type CamposProduto = Omit<Produto, 'id'>;

export const SEM_REDE = 'Sem ligação à internet. Confirma a rede e tenta outra vez.';
const SEM_BASE = 'A base de dados ainda não está preparada para a gestão. Avisa quem trata do site.';
const SEM_PERMISSAO = 'A tua conta não tem permissão para mudar o site. Pede à direção que te dê acesso.';

/** Mensagem para o ecrã a partir do erro do Supabase */
export function mensagemErro(erro: Partial<PostgrestError> | null | undefined): string {
  const codigo = erro?.code ?? '';
  const texto = `${erro?.message ?? ''} ${erro?.details ?? ''}`;
  if (/failed to fetch|load failed|networkerror|network request failed/i.test(texto) || !navigator.onLine) return SEM_REDE;
  if (['42P01', 'PGRST205', 'PGRST202', '42883'].includes(codigo)) return SEM_BASE;
  if (codigo === '42501') return SEM_PERMISSAO;
  if (codigo === 'PGRST301' || codigo === 'PGRST303' || /jwt/i.test(texto)) return 'A sessão terminou. Sai e volta a entrar para continuar.';
  if (codigo === 'PGRST116') return 'Isto já não existe: pode ter sido apagado noutro telemóvel. Volta à lista.';
  if (codigo === '23514') {
    if (texto.includes('noticias_publicada_completa')) return 'Para publicar, a notícia precisa de texto e de pelo menos uma fotografia.';
    if (texto.includes('produtos_visivel_com_foto')) return 'Para aparecer na loja, a peça precisa de pelo menos uma fotografia.';
    return 'Falta preencher um campo obrigatório.';
  }
  return `Não foi possível guardar (erro ${codigo || 'desconhecido'}). Tenta outra vez.`;
}

export type Resposta<T> = { data: T | null; error: PostgrestError | null };

export async function exigir<T>(consulta: PromiseLike<Resposta<T>>): Promise<T> {
  let resposta: Resposta<T>;
  try {
    resposta = await consulta;
  } catch {
    throw new Error(SEM_REDE);
  }
  if (resposta.error) throw new Error(mensagemErro(resposta.error));
  if (resposta.data === null) throw new Error(mensagemErro({ code: 'PGRST116' }));
  return resposta.data;
}

/** Apagar devolve as linhas que saíram; nenhuma quer dizer que o RLS não deixou ou já não existia */
export async function apagarLinhas(consulta: PromiseLike<Resposta<{ id: number }[]>>): Promise<void> {
  const linhas = await exigir(consulta);
  if (!linhas.length) throw new Error('Não foi possível apagar: já não existe ou a tua conta deixou de ter acesso.');
}

// ── Conta ────────────────────────────────────────────────────

export async function souGestor(): Promise<boolean> {
  return (await exigir(gestao.rpc('e_gestor') as PromiseLike<Resposta<boolean>>)) === true;
}

// ── Galeria ──────────────────────────────────────────────────

const COLUNAS_ALBUM =
  'id, titulo, subtitulo, data, escalao, publicado, capa_id, fotos:album_fotos!album_fotos_album_id_fkey(id, caminho, caminho_mini, largura, altura, ordem)';
const COLUNAS_FOTO = 'id, caminho, caminho_mini, largura, altura, ordem';

const ordenarFotos = (a: Album): Album => ({ ...a, fotos: [...a.fotos].sort((x, y) => x.ordem - y.ordem || x.id - y.id) });

/** A capa escolhida, ou a primeira fotografia, como no site */
export const capaDoAlbum = (a: Album) => a.fotos.find((f) => f.id === a.capa_id) ?? a.fotos[0] ?? null;

export async function listarAlbuns(): Promise<Album[]> {
  const linhas = await exigir(
    gestao.from('albuns').select(COLUNAS_ALBUM).order('data', { ascending: false }).order('id', { ascending: false }) as PromiseLike<
      Resposta<Album[]>
    >,
  );
  return linhas.map(ordenarFotos);
}

export async function lerAlbum(id: number): Promise<Album> {
  return ordenarFotos(await exigir(gestao.from('albuns').select(COLUNAS_ALBUM).eq('id', id).single() as PromiseLike<Resposta<Album>>));
}

export async function criarAlbum(campos: CamposAlbum): Promise<number> {
  const linha = await exigir(gestao.from('albuns').insert(campos).select('id').single() as PromiseLike<Resposta<{ id: number }>>);
  return linha.id;
}

export async function mudarAlbum(id: number, campos: Partial<CamposAlbum & Pick<Album, 'publicado' | 'capa_id'>>): Promise<void> {
  await exigir(gestao.from('albuns').update(campos).eq('id', id).select('id').single() as PromiseLike<Resposta<{ id: number }>>);
}

export async function apagarAlbum(album: Album): Promise<void> {
  // As linhas de album_fotos saem com o álbum (ON DELETE CASCADE)
  await apagarLinhas(gestao.from('albuns').delete().eq('id', album.id).select('id') as PromiseLike<Resposta<{ id: number }[]>>);
  await apagarFicheiros(album.fotos.flatMap((f) => [f.caminho, f.caminho_mini ?? '']));
}

export async function juntarFoto(albumId: number, foto: Omit<FotoAlbum, 'id'>): Promise<FotoAlbum> {
  const inserir = gestao
    .from('album_fotos')
    .insert({ album_id: albumId, ...foto })
    .select(COLUNAS_FOTO)
    .single() as PromiseLike<Resposta<FotoAlbum>>;
  return exigir(
    Promise.resolve(inserir).then((r) =>
      // Ao repetir depois de uma resposta perdida, a linha já tinha ficado gravada: basta lê-la
      r.error?.code === '23505'
        ? (gestao.from('album_fotos').select(COLUNAS_FOTO).eq('caminho', foto.caminho).single() as PromiseLike<Resposta<FotoAlbum>>)
        : r,
    ),
  );
}

export async function apagarFotos(fotos: FotoAlbum[]): Promise<void> {
  // Se uma delas era a capa, o capa_id fica a NULL e o site passa à primeira
  await apagarLinhas(
    gestao
      .from('album_fotos')
      .delete()
      .in(
        'id',
        fotos.map((f) => f.id),
      )
      .select('id') as PromiseLike<Resposta<{ id: number }[]>>,
  );
  await apagarFicheiros(fotos.flatMap((f) => [f.caminho, f.caminho_mini ?? '']));
}

// ── Notícias ─────────────────────────────────────────────────

const COLUNAS_NOTICIA = 'id, titulo, categoria, data, texto, fotos, publicada';

export function listarNoticias(): Promise<Noticia[]> {
  return exigir(
    gestao.from('noticias').select(COLUNAS_NOTICIA).order('data', { ascending: false }).order('id', { ascending: false }) as PromiseLike<
      Resposta<Noticia[]>
    >,
  );
}

export function lerNoticia(id: number): Promise<Noticia> {
  return exigir(gestao.from('noticias').select(COLUNAS_NOTICIA).eq('id', id).single() as PromiseLike<Resposta<Noticia>>);
}

/** Cria (id null) ou atualiza; devolve a linha como ficou */
export function guardarNoticia(id: number | null, campos: CamposNoticia): Promise<Noticia> {
  const tabela = gestao.from('noticias');
  const consulta = id === null ? tabela.insert(campos) : tabela.update(campos).eq('id', id);
  return exigir(consulta.select(COLUNAS_NOTICIA).single() as PromiseLike<Resposta<Noticia>>);
}

export async function apagarNoticia(noticia: Noticia): Promise<void> {
  await apagarLinhas(gestao.from('noticias').delete().eq('id', noticia.id).select('id') as PromiseLike<Resposta<{ id: number }[]>>);
  await apagarFicheiros(noticia.fotos);
}

// ── Loja ─────────────────────────────────────────────────────

const COLUNAS_PRODUTO = 'id, nome, preco, categoria, tamanhos, fotos, visivel, esgotado, novo';

// O PostgREST pode devolver o NUMERIC como texto
const comPreco = (p: Produto): Produto => ({ ...p, preco: p.preco === null ? null : Number(p.preco) });

export async function listarProdutos(): Promise<Produto[]> {
  const linhas = await exigir(
    gestao.from('produtos').select(COLUNAS_PRODUTO).order('created_at', { ascending: false }) as PromiseLike<Resposta<Produto[]>>,
  );
  return linhas.map(comPreco);
}

export async function lerProduto(id: number): Promise<Produto> {
  return comPreco(await exigir(gestao.from('produtos').select(COLUNAS_PRODUTO).eq('id', id).single() as PromiseLike<Resposta<Produto>>));
}

export async function guardarProduto(id: number | null, campos: CamposProduto): Promise<Produto> {
  const tabela = gestao.from('produtos');
  const consulta = id === null ? tabela.insert(campos) : tabela.update(campos).eq('id', id);
  return comPreco(await exigir(consulta.select(COLUNAS_PRODUTO).single() as PromiseLike<Resposta<Produto>>));
}

export async function apagarProduto(produto: Produto): Promise<void> {
  await apagarLinhas(gestao.from('produtos').delete().eq('id', produto.id).select('id') as PromiseLike<Resposta<{ id: number }[]>>);
  await apagarFicheiros(produto.fotos);
}
