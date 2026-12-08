import React from 'react';
import { Link } from 'react-router-dom';
import { Images } from 'lucide-react';
import { Btn, Card, Tag } from '../ui/kit';
import type { Album } from './albuns';
import { AcoesAlbum } from './AcoesAlbum';

/** Álbum mais recente, aberto em cima da grelha */
export const DestaqueAlbum: React.FC<{ album: Album }> = ({ album }) => {
  const miniaturas = album.fotos.slice(0, 4);
  const resto = album.fotos.length - miniaturas.length;
  return (
    <Card className="grid overflow-hidden md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <Link to={album.rota} tabIndex={-1} aria-hidden="true" className="relative block min-h-[clamp(220px,28vw,380px)]">
        <img src={album.capa} alt="" className="absolute inset-0 h-full w-full object-cover object-[center_30%]" />
      </Link>
      <div className="flex flex-col gap-3.5 p-5 md:p-[clamp(20px,2.4vw,32px)]">
        <h2 className="font-display text-[clamp(26px,2.6vw,34px)] font-bold uppercase leading-[1.05] text-navy-900">{album.titulo}</h2>
        <div className="flex flex-wrap gap-2">
          <Tag>Destaque da semana</Tag>
          {album.escalao && <Tag variant="navy">{album.escalao}</Tag>}
        </div>
        <p className="text-[14.5px] text-mut">
          {album.competicao} · {album.data} · <span className="tabular-nums">{album.fotos.length}</span> fotos
        </p>
        {miniaturas.length > 0 && (
          <Link to={album.rota} tabIndex={-1} aria-hidden="true" className="grid grid-cols-4 gap-2">
            {miniaturas.map((f, i) => (
              <span key={f.id} className="relative aspect-square overflow-hidden rounded-md bg-navy-900">
                <img src={f.mini ?? f.url} alt="" className="absolute inset-0 h-full w-full object-cover" />
                {i === miniaturas.length - 1 && resto > 0 && (
                  <span className="absolute inset-0 grid place-items-center bg-navy-950/[0.74] font-display text-xl font-bold text-white tabular-nums">
                    +{resto}
                  </span>
                )}
              </span>
            ))}
          </Link>
        )}
        <div className="flex flex-wrap gap-2.5">
          <Btn variant="navy" to={album.rota}>
            <Images size={16} aria-hidden="true" />
            Abrir as {album.fotos.length} fotos
          </Btn>
          <AcoesAlbum album={album} />
        </div>
      </div>
    </Card>
  );
};
