import React from 'react';
import { Link } from 'react-router-dom';
import { Image as ImageIcon } from 'lucide-react';
import { Tag } from '../ui/kit';
import type { Album } from './albuns';
import { FOCO } from './EcraInteiro';

/** Álbum na grelha: capa com o número de fotos, escalão, data, jogo e competição */
export const CartaoAlbum: React.FC<{ album: Album; className?: string }> = ({ album, className = '' }) => (
  <Link to={album.rota} className={`group flex min-w-0 flex-col gap-[9px] rounded-lg ${FOCO} ${className}`}>
    <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-navy-900">
      <img
        src={album.capa}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
      />
      <span className="absolute bottom-2.5 right-2.5 flex items-center gap-[5px] rounded bg-navy-950/[0.86] px-2 py-[5px] text-xs font-semibold leading-none text-white tabular-nums">
        <ImageIcon size={13} aria-hidden="true" />
        {album.fotos.length}
        <span className="sr-only"> fotos</span>
      </span>
    </div>
    <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
      {album.escalao && <Tag variant="navy">{album.escalao}</Tag>}
      <span className="text-mut">{album.data}</span>
    </div>
    <h3 className="font-display text-lg font-semibold uppercase leading-[1.15] text-navy-900 group-hover:text-navy-700">
      {album.titulo}
    </h3>
    <p className="text-[13.5px] text-mut">{album.competicao}</p>
  </Link>
);
