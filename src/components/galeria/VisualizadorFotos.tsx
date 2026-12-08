import React from 'react';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import type { Album } from './albuns';
import { EcraInteiro, FOCO } from './EcraInteiro';

interface VisualizadorFotosProps {
  album: Album;
  indice: number;
  onMudar: (indice: number) => void;
  onFechar: () => void;
}

const SETA = `grid h-12 w-12 flex-none place-items-center rounded-full bg-white/[0.12] transition-colors hover:bg-white/25 disabled:opacity-40 disabled:hover:bg-white/[0.12] ${FOCO}`;

/** Fotos do álbum em ecrã inteiro: setas, teclado, contador e descarregar */
export const VisualizadorFotos: React.FC<VisualizadorFotosProps> = ({ album, indice, onMudar, onFechar }) => {
  const total = album.fotos.length;
  const foto = album.fotos[indice];
  const anterior = () => indice > 0 && onMudar(indice - 1);
  const seguinte = () => indice < total - 1 && onMudar(indice + 1);

  if (!foto) return null;

  return (
    <EcraInteiro
      titulo={`${album.titulo}, foto ${indice + 1} de ${total}`}
      onFechar={onFechar}
      onTecla={(e) => {
        if (e.key === 'ArrowLeft') anterior();
        if (e.key === 'ArrowRight') seguinte();
      }}
      topo={
        <div className="flex flex-col gap-1">
          <p className="truncate font-display text-base font-semibold uppercase leading-tight md:text-xl">{album.titulo}</p>
          <p className="text-[13px] text-white/75 tabular-nums" aria-live="polite">
            Foto {indice + 1} de {total}
          </p>
        </div>
      }
      base={
        <>
          <button type="button" onClick={anterior} disabled={indice === 0} aria-label="Foto anterior" className={SETA}>
            <ChevronLeft size={24} aria-hidden="true" />
          </button>
          <a
            href={foto.url}
            download
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-2 rounded-md px-[22px] py-[15px] font-display text-sm font-semibold uppercase leading-none tracking-[0.06em] text-white shadow-[inset_0_0_0_1.5px_rgba(255,255,255,0.45)] transition-shadow hover:shadow-[inset_0_0_0_1.5px_#fff] ${FOCO}`}
          >
            <Download size={16} aria-hidden="true" />
            Descarregar foto
          </a>
          <button type="button" onClick={seguinte} disabled={indice === total - 1} aria-label="Foto seguinte" className={SETA}>
            <ChevronRight size={24} aria-hidden="true" />
          </button>
        </>
      }
    >
      <img
        key={foto.url}
        src={foto.url}
        alt={`${album.titulo}, foto ${indice + 1} de ${total}`}
        className="max-h-full max-w-full rounded-md object-contain"
      />
    </EcraInteiro>
  );
};
