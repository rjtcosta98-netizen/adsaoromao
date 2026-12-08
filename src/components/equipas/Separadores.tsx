import React, { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { Wrap } from '../ui/kit';
import { SEPARADORES, type Separador } from './dados';
import { FOCO_CLARO } from './pecas';

/**
 * Separadores da equipa, um por âncora (#plantel, #jogos...). São ligações:
 * a ligação direta a um separador funciona e o App desce até ao painel.
 * No telemóvel passam a pílulas que quebram linha.
 */
export const Separadores = forwardRef<HTMLElement, { slug: string; ativo: Separador }>(({ slug, ativo }, ref) => (
  <nav ref={ref} aria-label="Secções da equipa" className="bg-white text-ink">
    <Wrap>
      <ul className="flex flex-wrap gap-1.5 py-3.5 md:flex-nowrap md:gap-1 md:border-b md:border-[#d5dde9] md:py-0">
        {SEPARADORES.map((s) => {
          const on = s.id === ativo;
          return (
            <li key={s.id}>
              <Link
                to={`/equipas/${slug}#${s.id}`}
                replace
                aria-current={on ? 'true' : undefined}
                className={`block whitespace-nowrap rounded-full border px-3 py-[9px] font-display text-[12.5px] font-semibold uppercase leading-none tracking-[0.06em] transition-colors md:-mb-px md:rounded-none md:border-0 md:border-b-[3px] md:px-[18px] md:pb-[15px] md:pt-[18px] md:text-sm ${
                  on
                    ? 'border-navy-900 bg-navy-900 text-white md:bg-transparent md:text-navy-900'
                    : 'border-[#cfd8e6] text-mut hover:text-navy-900 md:border-transparent'
                } ${FOCO_CLARO}`}
              >
                {s.rotulo}
              </Link>
            </li>
          );
        })}
      </ul>
    </Wrap>
  </nav>
));

Separadores.displayName = 'Separadores';
