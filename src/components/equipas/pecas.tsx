import React from 'react';
import { dataCurta } from '../../lib/jogos';

/* Peças pequenas partilhadas pelos painéis da página de equipa */

export const FOCO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400';
export const FOCO_CLARO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900';

export const iniciais = (nome: string) => {
  const p = nome.trim().split(/\s+/);
  return ((p[0]?.[0] ?? '') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
};

/** "A", "A e B", "A, B e C" */
export const juntar = (nomes: string[]) =>
  nomes.length > 1 ? `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}` : nomes[0] ?? '';

/** "1 vitória", "3 vitórias" */
export const contar = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

/** Estado vazio ou de erro, sempre com texto honesto */
export const Vazio: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="rounded-lg border border-dashed border-[#c9d3e2] px-4 py-5 text-sm text-mut">{children}</p>
);

/** Linhas cinzentas enquanto os dados do zerozero carregam */
export const Esqueleto: React.FC<{ linhas?: number }> = ({ linhas = 3 }) => (
  <div className="flex flex-col gap-3" aria-hidden="true">
    {Array.from({ length: linhas }, (_, i) => (
      <div key={i} className="h-11 rounded bg-navy-900/[0.07] motion-safe:animate-pulse" />
    ))}
  </div>
);

/** Data em coluna: dia grande e mês por baixo */
export const DataColuna: React.FC<{ iso: string; escuro?: boolean }> = ({ iso, escuro = false }) => {
  const [dia, mes] = dataCurta(iso).split(' ');
  return (
    <span className={`flex flex-col items-center leading-none ${escuro ? 'text-white' : 'text-navy-800'}`}>
      <span className="font-display text-[20px] font-bold tabular-nums">{dia}</span>
      <span className={`mt-1 text-[11px] font-semibold uppercase ${escuro ? 'text-white/75' : 'text-mut'}`}>{mes}</span>
    </span>
  );
};
