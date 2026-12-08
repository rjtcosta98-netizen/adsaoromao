import React from 'react';
import { Play } from 'lucide-react';

interface VideoCapaProps {
  src: string;
  capa: string;
  /** Nome acessível do botão de reprodução */
  rotulo: string;
  aTocar: boolean;
  onTocar: () => void;
  /** Legenda por cima da capa, no canto inferior */
  legenda?: React.ReactNode;
  /** Enquadramento da capa (classe object-position do Tailwind) */
  posicaoCapa?: string;
  className?: string;
}

/**
 * Vídeo com capa: mostra a fotografia e o botão amarelo de reprodução; ao
 * carregar, troca para o leitor nativo, que já trata pausa e ecrã inteiro.
 * Também é usado na página da ADSR Cup.
 */
export const VideoCapa: React.FC<VideoCapaProps> = ({
  src,
  capa,
  rotulo,
  aTocar,
  onTocar,
  legenda,
  posicaoCapa = 'object-center',
  className = '',
}) => (
  <div className={`relative aspect-video overflow-hidden rounded-lg bg-navy-950 ${className}`}>
    {aTocar ? (
      <video src={src} poster={capa} controls autoPlay playsInline className="h-full w-full bg-navy-950 object-contain">
        O teu navegador não consegue reproduzir este vídeo.
      </video>
    ) : (
      <button
        type="button"
        onClick={onTocar}
        aria-label={rotulo}
        className="group absolute inset-0 block h-full w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400"
      >
        <img src={capa} alt="" loading="lazy" className={`absolute inset-0 h-full w-full object-cover ${posicaoCapa}`} />
        <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(0deg,rgba(2,26,60,0.92),rgba(2,26,60,0.08)_62%)]" />
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-[45%] grid h-[74px] w-[74px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-yellow-400 text-navy-950 shadow-[0_10px_30px_rgba(0,0,0,0.35)] transition-transform duration-200 group-hover:scale-105"
        >
          <Play size={28} fill="currentColor" className="ml-1" />
        </span>
        {legenda && (
          <span className="absolute inset-x-[18px] bottom-3.5 flex items-center gap-2 text-[13px] font-semibold leading-tight text-white">
            {legenda}
          </span>
        )}
      </button>
    )}
  </div>
);
