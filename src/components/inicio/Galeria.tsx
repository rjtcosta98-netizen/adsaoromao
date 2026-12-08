import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, X } from 'lucide-react';
import { Band, Title } from '../ui/kit';
import { GALLERY_ALBUMS, GALLERY_VIDEOS, type GalleryVideo } from '../../constants';
import { useConteudo } from '../../lib/conteudo';

type Album = (typeof GALLERY_ALBUMS)[number];

const FOCO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400';
const MOSAICO = 'group relative min-h-[120px] overflow-hidden rounded-lg text-left';
const LEGENDA = 'absolute bottom-3 left-3.5 right-3.5 text-white';

const fotos = (n: number) => (n === 1 ? '1 foto' : `${n} fotos`);

const TileAlbum: React.FC<{ album: Album; className?: string }> = ({ album, className = '' }) => (
  <Link to={`/galeria/${album.id}`} className={`${MOSAICO} ${FOCO} ${className}`}>
    <img src={album.coverImage} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
    <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(0deg,rgba(2,26,60,.92),rgba(2,26,60,0)_62%)]" />
    <span className={LEGENDA}>
      <b className="line-clamp-2 block text-[15px] font-semibold leading-[1.25]">{album.title}</b>
      <span className="text-xs text-white/85">
        {album.date} · {fotos(album.photos.length)}
      </span>
    </span>
  </Link>
);

const TileVideo: React.FC<{ video: GalleryVideo; onAbrir: () => void }> = ({ video, onAbrir }) => (
  <button type="button" onClick={onAbrir} className={`${MOSAICO} ${FOCO}`}>
    <img src={video.poster} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
    <span aria-hidden="true" className="absolute inset-0 bg-navy-950/50" />
    <span
      aria-hidden="true"
      className="absolute left-1/2 top-[42%] grid h-[54px] w-[54px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-yellow-400 text-navy-950 transition-transform group-hover:scale-105"
    >
      <Play size={22} className="ml-0.5 fill-current" />
    </span>
    <span className={LEGENDA}>
      <b className="line-clamp-2 block text-[15px] font-semibold leading-[1.25]">{video.title}</b>
      <span className="text-xs text-white/85">Vídeo · {video.subtitle}</span>
    </span>
  </button>
);

/** Vídeo em ecrã inteiro; fecha com Esc, no botão ou fora do vídeo */
const Leitor: React.FC<{ video: GalleryVideo; onFechar: () => void }> = ({ video, onFechar }) => {
  const fechar = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    fechar.current?.focus();
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && onFechar();
    window.addEventListener('keydown', tecla);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', tecla);
      anterior?.focus();
    };
  }, [onFechar]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      onClick={onFechar}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 p-2 md:p-4"
    >
      <button
        ref={fechar}
        type="button"
        onClick={onFechar}
        aria-label="Fechar vídeo"
        className={`absolute right-2 top-2 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 md:right-4 md:top-4 ${FOCO}`}
      >
        <X size={20} aria-hidden="true" />
      </button>
      <div className="flex h-full w-full max-w-7xl items-center justify-center" onClick={(e) => e.stopPropagation()}>
        <video
          src={video.url}
          poster={video.poster}
          controls
          autoPlay
          playsInline
          controlsList="nodownload"
          className="h-auto max-h-[calc(100vh-80px)] w-auto max-w-full md:rounded-lg"
        />
      </div>
    </div>
  );
};

/** Últimos álbuns e vídeos num mosaico: o primeiro álbum em grande */
export const Galeria: React.FC = () => {
  const [video, setVideo] = useState<GalleryVideo | null>(null);
  const fecharVideo = React.useCallback(() => setVideo(null), []);
  // Os álbuns publicados na gestão (já do mais recente para o mais antigo) abrem o mosaico
  const { albuns: novos } = useConteudo();
  const [a1, a2, a3] = [...novos.filter((r) => !GALLERY_ALBUMS.some((a) => a.id === r.id)), ...GALLERY_ALBUMS];
  const [v1, v2] = GALLERY_VIDEOS;

  return (
    <Band tom="deep" id="galeria">
      <Title more={{ to: '/galeria', label: 'Ver toda a galeria' }}>Galeria</Title>
      <div className="grid auto-rows-[120px] grid-cols-2 gap-3 md:auto-rows-[190px] md:grid-cols-[2fr_1fr_1fr]">
        {a1 && <TileAlbum album={a1} className="col-span-2 md:col-span-1 md:row-span-2" />}
        {a2 && <TileAlbum album={a2} />}
        {v1 && <TileVideo video={v1} onAbrir={() => setVideo(v1)} />}
        {a3 && <TileAlbum album={a3} />}
        {v2 && <TileVideo video={v2} onAbrir={() => setVideo(v2)} />}
      </div>
      {video && <Leitor video={video} onFechar={fecharVideo} />}
    </Band>
  );
};
