import React from 'react';
import { X } from 'lucide-react';
import type { GalleryVideo } from '../../constants';
import { Tag } from '../ui/kit';
import { EcraInteiro, FOCO } from './EcraInteiro';

/** Vídeo em ecrã inteiro, com o fecho em cima e outro em baixo no telemóvel */
export const LeitorVideo: React.FC<{ video: GalleryVideo; onFechar: () => void }> = ({ video, onFechar }) => (
  <EcraInteiro
    titulo={video.title}
    onFechar={onFechar}
    topo={
      <div className="flex flex-col items-start gap-2">
        <Tag>{video.subtitle}</Tag>
        <p className="font-display text-base font-semibold uppercase leading-tight md:text-xl">{video.title}</p>
      </div>
    }
    base={
      <button
        type="button"
        onClick={onFechar}
        className={`inline-flex items-center gap-2 rounded-md px-[22px] py-[15px] font-display text-sm font-semibold uppercase leading-none tracking-[0.06em] text-white shadow-[inset_0_0_0_1.5px_rgba(255,255,255,0.45)] transition-shadow hover:shadow-[inset_0_0_0_1.5px_#fff] md:hidden ${FOCO}`}
      >
        <X size={16} aria-hidden="true" />
        Fechar vídeo
      </button>
    }
  >
    <video
      src={video.url}
      poster={video.poster}
      controls
      autoPlay
      playsInline
      controlsList="nodownload"
      className="max-h-full max-w-full rounded-md bg-black"
    />
  </EcraInteiro>
);
