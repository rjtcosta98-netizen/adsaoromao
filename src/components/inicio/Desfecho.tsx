import React from 'react';

// Cores escurecidas o suficiente para o branco passar 4,5:1
const COR = { V: 'bg-[#1b7a43]', E: 'bg-[#5f6b85]', D: 'bg-[#b42318]' } as const;
export const NOME_DESFECHO = { V: 'Vitória', E: 'Empate', D: 'Derrota' } as const;

/** Quadrado V/E/D com o nome por extenso para leitores de ecrã */
export const Desfecho: React.FC<{ d: 'V' | 'E' | 'D'; detalhe?: string }> = ({ d, detalhe }) => (
  <span
    title={detalhe ? `${NOME_DESFECHO[d]}: ${detalhe}` : NOME_DESFECHO[d]}
    className={`inline-grid h-6 w-6 flex-none place-items-center rounded font-sans text-[11.5px] font-bold leading-none text-white ${COR[d]}`}
  >
    <span aria-hidden="true">{d}</span>
    <span className="sr-only">{detalhe ? `${NOME_DESFECHO[d]}, ${detalhe}` : NOME_DESFECHO[d]}</span>
  </span>
);
