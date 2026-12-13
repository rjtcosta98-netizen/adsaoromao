import { useEffect, useState } from 'react';
import { supabase, SUPABASE_URL } from './supabase';
import type { NewsItem, Product } from '../types';
import { RESERVAS, juntar, type Chave, type Reservas } from './reservas';

/**
 * Notícias, peças da loja e álbuns publicados pela gestão no telemóvel
 * (tabelas noticias, produtos e albuns, fotografias no bucket `conteudo`).
 *
 * O site junta-os às constantes. Se o Supabase não responder, ficam só as
 * constantes, como antes. O pedido faz-se uma vez por carregamento do site.
 *
 * As consultas filtram o publicado mesmo com o RLS a fazê-lo: um gestor lê tudo,
 * e se este cliente um dia levar a sessão de um, os rascunhos continuam fora do site.
 */

export const BUCKET = 'conteudo';

/** Endereço público de um ficheiro do bucket; '/images/...' do site e endereços completos passam como estão */
export const urlPublico = (caminho: string) =>
  caminho.startsWith('/') || /^https?:\/\//.test(caminho)
    ? caminho
    : `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${caminho.split('/').map(encodeURIComponent).join('/')}`;

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

/** "2026-12-08" -> "8 Dezembro 2026", o formato das constantes */
export const dataDosDados = (iso: string) => {
  const [a, m, d] = iso.split('-').map(Number);
  return `${d} ${MESES[m - 1]} ${a}`;
};

const EUROS = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' });

/** 25 -> "25,00 €"; sem preço, «Sob Consulta» como nas constantes */
export const precoTexto = (preco: number | string | null) =>
  preco === null || preco === '' ? 'Sob Consulta' : EUROS.format(Number(preco));

/** Resumo dos cartões: o primeiro parágrafo, cortado numa palavra perto dos 200 caracteres */
export function resumoDoTexto(texto: string): string {
  const primeiro = (texto.split(/\n\s*\n/)[0] ?? '').replace(/\s+/g, ' ').trim();
  if (primeiro.length <= 220) return primeiro;
  const corte = primeiro.slice(0, 200);
  return `${corte.slice(0, corte.lastIndexOf(' ')).replace(/[\s.,;:!?-]+$/, '')}…`;
}

/** Álbum no formato das constantes; os da gestão trazem ainda o escalão escolhido e as miniaturas */
export interface AlbumBruto {
  id: number;
  title: string;
  subtitle: string;
  date: string;
  coverImage: string;
  photos: { id: number; url: string; mini?: string }[];
  escalao?: string | null;
}

interface LinhaNoticia {
  id: number;
  titulo: string;
  categoria: string;
  data: string;
  texto: string;
  fotos: string[];
}

interface LinhaProduto {
  id: number;
  nome: string;
  preco: number | string | null;
  categoria: Product['category'];
  tamanhos: string[];
  fotos: string[];
  esgotado: boolean;
}

interface LinhaAlbum {
  id: number;
  titulo: string;
  subtitulo: string;
  data: string;
  escalao: string | null;
  capa_id: number | null;
  fotos: { id: number; caminho: string; caminho_mini: string | null; ordem: number }[];
}

const paraNoticia = (r: LinhaNoticia): NewsItem => ({
  id: r.id,
  title: r.titulo,
  date: dataDosDados(r.data),
  category: r.categoria,
  excerpt: resumoDoTexto(r.texto),
  imageUrl: urlPublico(r.fotos[0]),
  content: r.texto,
  images: r.fotos.slice(1).map(urlPublico),
});

const paraProduto = (r: LinhaProduto): Product => ({
  id: r.id,
  name: r.nome,
  category: r.categoria,
  price: precoTexto(r.preco),
  imageUrl: urlPublico(r.fotos[0]),
  sizes: r.tamanhos.length ? r.tamanhos : undefined,
  images: r.fotos.map(urlPublico),
  soldOut: r.esgotado,
});

const paraAlbum = (r: LinhaAlbum): AlbumBruto => {
  const fotos = [...r.fotos].sort((a, b) => a.ordem - b.ordem || a.id - b.id);
  const capa = fotos.find((f) => f.id === r.capa_id) ?? fotos[0];
  return {
    id: r.id,
    title: r.titulo,
    subtitle: r.subtitulo,
    date: dataDosDados(r.data),
    coverImage: urlPublico(capa.caminho),
    photos: fotos.map((f) => ({
      id: f.id,
      url: urlPublico(f.caminho),
      ...(f.caminho_mini ? { mini: urlPublico(f.caminho_mini) } : {}),
    })),
    escalao: r.escalao,
  };
};

export interface ConteudoRemoto {
  noticias: NewsItem[];
  produtos: Product[];
  albuns: AlbumBruto[];
  /** Tabela conteudos, por chave (vídeos, plantéis, clube, Cup); vazio enquanto carrega ou se falhou */
  conteudos: Record<string, unknown>;
  /**
   * A semente (gestao_tudo_dados.sql) já correu: a base de dados manda e as constantes
   * deixam de se juntar. Antes dela, o site junta como sempre e nada se perde.
   */
  migrado: boolean;
}

// Sem resposta ao fim deste tempo, o site fica com as constantes
const LIMITE_MS = 8000;

let pedido: Promise<ConteudoRemoto> | null = null;
let pronto: ConteudoRemoto | null = null;

/** Linhas da consulta, ou null se falhou (rede, tabela ainda por criar, tempo esgotado) */
const linhas = <T,>(consulta: PromiseLike<{ data: unknown; error: unknown }>): Promise<T[] | null> =>
  Promise.resolve(consulta).then(
    ({ data, error }) => (error || !Array.isArray(data) ? null : (data as T[])),
    () => null,
  );

/** Converte linha a linha: uma linha estragada fica de fora sem levar as outras nem o site */
const converter = <L extends { fotos: unknown[] | null }, R>(lista: L[] | null, para: (l: L) => R): R[] =>
  (lista ?? []).flatMap((l) => {
    if (!l.fotos?.length) return [];
    try {
      return [para(l)];
    } catch {
      return [];
    }
  });

function carregarConteudo(): Promise<ConteudoRemoto> {
  if (!pedido) {
    const corte = new AbortController();
    const relogio = setTimeout(() => corte.abort(), LIMITE_MS);
    pedido = Promise.all([
      linhas<LinhaNoticia>(
        supabase
          .from('noticias')
          .select('id, titulo, categoria, data, texto, fotos')
          .eq('publicada', true)
          .order('data', { ascending: false })
          .abortSignal(corte.signal),
      ),
      linhas<LinhaProduto>(
        supabase
          .from('produtos')
          .select('id, nome, preco, categoria, tamanhos, fotos, esgotado')
          .eq('visivel', true)
          .order('created_at', { ascending: false })
          .abortSignal(corte.signal),
      ),
      linhas<LinhaAlbum>(
        supabase
          .from('albuns')
          .select('id, titulo, subtitulo, data, escalao, capa_id, fotos:album_fotos!album_fotos_album_id_fkey(id, caminho, caminho_mini, ordem)')
          .eq('publicado', true)
          .order('data', { ascending: false })
          .abortSignal(corte.signal),
      ),
      linhas<{ chave: string; dados: unknown }>(supabase.from('conteudos').select('chave, dados').abortSignal(corte.signal)),
    ]).then(([noticias, produtos, albuns, conteudos]) => {
      clearTimeout(relogio);
      const conteudo: ConteudoRemoto = {
        noticias: converter(noticias, paraNoticia),
        produtos: converter(produtos, paraProduto),
        albuns: converter(albuns, paraAlbum),
        conteudos: Object.fromEntries((conteudos ?? []).map((c) => [c.chave, c.dados])),
        migrado: !!conteudos?.length,
      };
      // Falhou alguma: a próxima montagem volta a tentar em vez de ficar presa ao erro.
      // A tabela conteudos fica de fora: antes de gestao_tudo_migration.sql ainda não existe.
      if (!noticias || !produtos || !albuns) pedido = null;
      else pronto = conteudo;
      return conteudo;
    });
  }
  return pedido;
}

/** Vazio enquanto carrega e quando o Supabase não responde; `aCarregar` só no primeiro pedido */
export function useConteudo() {
  const [estado, setEstado] = useState<ConteudoRemoto & { aCarregar: boolean }>(() =>
    pronto ? { ...pronto, aCarregar: false } : { noticias: [], produtos: [], albuns: [], conteudos: {}, migrado: false, aCarregar: true },
  );

  useEffect(() => {
    // Só quem começou já com o conteúdo pronto fica por aqui; quem começou a carregar
    // espera pelo pedido, mesmo que ele tenha acabado entre o render e este efeito
    if (!estado.aCarregar) return;
    let vivo = true;
    carregarConteudo().then((c) => {
      if (vivo) setEstado({ ...c, aCarregar: false });
    });
    return () => {
      vivo = false;
    };
  }, []);

  return estado;
}

/** Uma parte editável do site (vídeos, plantel, clube, Cup): a da gestão, ou a do código enquanto carrega ou se falhar */
export function useEditavel<K extends Chave>(chave: K): Reservas[K] {
  const { conteudos } = useConteudo();
  return juntar(RESERVAS[chave], conteudos[chave]);
}
