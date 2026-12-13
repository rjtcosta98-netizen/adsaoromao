import React from 'react';
import { Band, Title } from '../ui/kit';
import { useEditavel } from '../../lib/conteudo';
import { chaveEquipa } from '../../lib/reservas';
import type { DadosEquipa } from './dados';
import { Vazio } from './pecas';

/** Separador Troféus: títulos e presenças do escalão, com as épocas */
export const PainelTrofeus: React.FC<{ d: DadosEquipa }> = ({ d }) => {
  const lista = useEditavel(chaveEquipa(d.escalao.slug)).trofeus;
  return (
    <Band tom="bone">
      <Title as="h3">Troféus</Title>
      {lista.length ? (
        <ul className="max-w-[780px] border-t border-line">
          {lista.map((t) => (
            <li key={t.titulo} className="grid grid-cols-[64px_minmax(0,1fr)] items-baseline gap-4 border-b border-line py-4">
              <span className="font-display text-[34px] font-bold leading-none text-navy-800 tabular-nums">{t.vezes}×</span>
              <span className="flex flex-col gap-1">
                <b className="text-base text-ink">{t.titulo}</b>
                <span className="text-sm text-mut tabular-nums">
                  {[...t.epocas, t.nota].filter(Boolean).join(' · ')}
                </span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <Vazio>Ainda sem títulos registados neste escalão.</Vazio>
      )}
    </Band>
  );
};
