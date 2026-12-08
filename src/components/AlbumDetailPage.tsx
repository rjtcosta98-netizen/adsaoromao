import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Expand } from 'lucide-react';
import { Band, Btn, Tag, Wrap } from './ui/kit';
import { useAlbuns } from './galeria/albuns';
import { AcoesAlbum } from './galeria/AcoesAlbum';
import { FOCO } from './galeria/EcraInteiro';
import { VisualizadorFotos } from './galeria/VisualizadorFotos';

interface AlbumDetailPageProps {
  albumId: number;
  onNavigate?: (page: string) => void;
}

/** Fotos carregadas logo; as restantes esperam pelo scroll */
const PRIMEIRO_ECRA = 8;

export const AlbumDetailPage: React.FC<AlbumDetailPageProps> = ({ albumId }) => {
  const { albuns, aCarregar } = useAlbuns();
  const album = albuns.find((a) => a.id === albumId);
  const [aberta, setAberta] = useState<number | null>(null);

  // Um álbum da gestão ainda pode estar a chegar: espera antes de dizer que não existe
  if (!album && aCarregar) {
    return <div role="status" aria-label="A carregar o álbum" className="min-h-[50vh] bg-bone" />;
  }

  if (!album) {
    return (
      <Band tom="bone" inner="flex min-h-[50vh] flex-col items-center justify-center gap-5 text-center">
        <h1 className="font-display text-[clamp(30px,4vw,44px)] font-bold uppercase leading-none text-navy-900">Álbum não encontrado</h1>
        <p className="max-w-[48ch] text-mut">Este álbum já não está na galeria ou a ligação está incompleta.</p>
        <Btn variant="navy" to="/galeria">
          <ArrowLeft size={16} aria-hidden="true" />
          Voltar à galeria
        </Btn>
      </Band>
    );
  }

  return (
    <>
      <div className="bg-bone text-ink">
        <Wrap className="flex flex-col gap-5 pb-9 pt-9 md:pb-11 md:pt-11">
          <Link
            to="/galeria"
            className={`flex w-fit items-center gap-2 rounded text-sm font-semibold text-navy-800 hover:text-navy-900 ${FOCO}`}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Galeria
          </Link>
          <h1 className="max-w-[24ch] font-display text-[clamp(32px,4vw,52px)] font-bold uppercase leading-[1.02] text-navy-900">
            {album.titulo}
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[14.5px] text-mut">
            {album.escalao && <Tag variant="navy">{album.escalao}</Tag>}
            <span>
              {album.competicao} · {album.data} · <span className="tabular-nums">{album.fotos.length}</span> fotos
            </span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <AcoesAlbum album={album} />
          </div>
        </Wrap>
      </div>

      <Band tom="white" className="!pt-8 md:!pt-10">
        <h2 className="sr-only">Fotos</h2>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:gap-3 lg:grid-cols-4">
          {album.fotos.map((foto, i) => (
            <li key={foto.id}>
              <button
                type="button"
                onClick={() => setAberta(i)}
                className={`group relative block aspect-[4/3] w-full overflow-hidden rounded-md bg-navy-900 ${FOCO}`}
              >
                <img
                  src={foto.mini ?? foto.url}
                  alt={`${album.titulo}, foto ${i + 1} de ${album.fotos.length}`}
                  loading={i < PRIMEIRO_ECRA ? 'eager' : 'lazy'}
                  width={400}
                  height={300}
                  className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-navy-950/[0.86] text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  <Expand size={15} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Band>

      {aberta !== null && (
        <VisualizadorFotos album={album} indice={aberta} onMudar={setAberta} onFechar={() => setAberta(null)} />
      )}
    </>
  );
};
