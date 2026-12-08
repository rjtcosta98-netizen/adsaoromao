import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { NewsItem } from '../../types';
import { getPageRoute } from '../../lib/routes';
import { Btn, Card, Tag } from '../ui/kit';
import { dataTexto } from './datas';
import { limparTexto, nomeCategoria } from './texto';

export const FOCO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400';

export const rotaNoticia = (n: NewsItem) => getPageRoute('noticia-detalhe', n.id);

/** Imagem inteira sobre azul: os cartazes não se cortam */
export const ImagemNoticia: React.FC<{ noticia: NewsItem; className?: string; lazy?: boolean }> = ({
  noticia,
  className = '',
  lazy = true,
}) => (
  <span className={`relative block overflow-hidden bg-navy-900 ${className}`}>
    <img
      src={noticia.imageUrl}
      alt=""
      loading={lazy ? 'lazy' : 'eager'}
      className="absolute inset-0 h-full w-full object-contain"
    />
  </span>
);

/** Notícia mais recente, em cima da grelha */
export const NoticiaDestaque: React.FC<{ noticia: NewsItem }> = ({ noticia }) => (
  <article className="grid items-center gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-10">
    <Link to={rotaNoticia(noticia)} tabIndex={-1} aria-hidden="true" className="block">
      <ImagemNoticia noticia={noticia} lazy={false} className="aspect-[16/10] rounded-lg" />
    </Link>
    <div className="flex flex-col items-start gap-4">
      <h2 className="font-display text-[clamp(28px,3.3vw,44px)] font-bold uppercase leading-[1.02] text-navy-900">
        {limparTexto(noticia.title)}
      </h2>
      <p className="line-clamp-4 max-w-[52ch] text-[17px] leading-relaxed text-[#33415c]">{limparTexto(noticia.excerpt)}</p>
      <div className="flex items-center gap-2.5 text-[13px]">
        <Tag variant="navy">{nomeCategoria(noticia.category)}</Tag>
        <span className="text-mut">{dataTexto(noticia.date)}</span>
      </div>
      <Btn variant="navy" to={rotaNoticia(noticia)}>
        Ler notícia
        <ArrowRight size={16} aria-hidden="true" />
      </Btn>
    </div>
  </article>
);

/** Cartão da grelha (tablet e computador) */
export const CartaoNoticia: React.FC<{ noticia: NewsItem }> = ({ noticia }) => (
  <Link to={rotaNoticia(noticia)} className={`group block h-full rounded-lg ${FOCO}`}>
    <Card className="flex h-full flex-col overflow-hidden">
      <span className="relative block">
        <ImagemNoticia noticia={noticia} className="aspect-[4/3]" />
        <Tag variant="navy" className="absolute left-3 top-3">
          {nomeCategoria(noticia.category)}
        </Tag>
      </span>
      <span className="flex flex-1 flex-col gap-2.5 px-5 pb-5 pt-[18px]">
        <h3 className="font-display text-[19px] font-semibold uppercase leading-[1.15] text-navy-900">{limparTexto(noticia.title)}</h3>
        <p className="line-clamp-3 text-sm leading-normal text-mut">{limparTexto(noticia.excerpt)}</p>
        <span className="mt-auto flex items-center justify-between gap-2.5 pt-1.5">
          <span className="text-[12.5px] text-mut">{dataTexto(noticia.date)}</span>
          <span className="flex items-center gap-1.5 text-[13.5px] font-semibold text-navy-900 group-hover:underline group-hover:underline-offset-4">
            Ler notícia
            <ArrowRight size={15} aria-hidden="true" />
          </span>
        </span>
      </span>
    </Card>
  </Link>
);

/** Linha compacta da lista no telemóvel */
export const LinhaNoticia: React.FC<{ noticia: NewsItem }> = ({ noticia }) => (
  <Link
    to={rotaNoticia(noticia)}
    className={`grid grid-cols-[92px_minmax(0,1fr)] items-start gap-3.5 border-t border-[#e3e8f0] py-4 ${FOCO}`}
  >
    <ImagemNoticia noticia={noticia} className="aspect-[4/5] rounded-md" />
    <span className="flex min-w-0 flex-col gap-1.5">
      <span className="font-display text-[17px] font-semibold uppercase leading-[1.15] text-navy-900">{limparTexto(noticia.title)}</span>
      <span className="line-clamp-2 text-[13.5px] leading-[1.45] text-mut">{limparTexto(noticia.excerpt)}</span>
      <span className="text-[12.5px] text-mut">
        {nomeCategoria(noticia.category)} · {dataTexto(noticia.date)}
      </span>
    </span>
  </Link>
);
