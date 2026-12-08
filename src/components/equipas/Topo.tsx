import React, { useLayoutEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Chip } from '../ui/kit';
import { ESCALOES, nomeCompleto, type Escalao } from './dados';

/**
 * Título da página e seletor dos sete escalões, no topo da capa da equipa.
 * No telemóvel os escalões deslizam numa linha; a partir de md quebram linha
 * e em ecrãs largos ficam ao lado do título.
 */
export const Topo: React.FC<{ atual?: Escalao }> = ({ atual }) => {
  const navigate = useNavigate();
  const listaRef = useRef<HTMLDivElement>(null);

  // Na linha que desliza, o escalão aberto fica à vista sem mexer na página (antes de pintar, sem salto)
  useLayoutEffect(() => {
    const lista = listaRef.current;
    const ativo = lista?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!lista || !ativo || lista.scrollWidth <= lista.clientWidth) return;
    lista.scrollLeft = ativo.offsetLeft - (lista.clientWidth - ativo.offsetWidth) / 2;
  }, [atual?.slug]);

  return (
    <div className="flex flex-col gap-3.5 xl:flex-row xl:items-center xl:justify-between xl:gap-8">
      <h1 className="whitespace-nowrap font-display text-[18px] font-bold uppercase leading-none tracking-[0.02em] md:text-[22px]">
        As nossas equipas
      </h1>
      <div
        ref={listaRef}
        role="group"
        aria-label="Escalões"
        className="relative -mx-5 -my-1 flex gap-2 overflow-x-auto px-5 py-1 [mask-image:linear-gradient(90deg,#000_calc(100%-20px),transparent)] [scrollbar-width:none] md:mx-0 md:my-0 md:flex-wrap md:overflow-visible md:px-0 md:py-0 md:[mask-image:none] [&::-webkit-scrollbar]:hidden"
      >
        {ESCALOES.map((e) => (
          <Chip key={e.slug} tone="dark" on={e.slug === atual?.slug} onClick={() => navigate(`/equipas/${e.slug}`)}>
            {nomeCompleto(e)}
          </Chip>
        ))}
      </div>
    </div>
  );
};
