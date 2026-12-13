import React, { useState } from 'react';
import { Band, Title } from '../ui/kit';
import type { SquadMember } from '../../types';
import { epocaCurta } from '../../lib/epoca';
import { useEditavel } from '../../lib/conteudo';
import { chaveEquipa } from '../../lib/reservas';
import { equipaTecnica, funcao, type DadosEquipa } from './dados';
import { Vazio, iniciais } from './pecas';

const Ficha: React.FC<{ m: SquadMember }> = ({ m }) => {
  const [falhou, setFalhou] = useState(false);
  return (
    <li className="overflow-hidden rounded-lg bg-white shadow-[0_1px_0_#e2e8f1,0_8px_22px_rgba(3,45,97,0.07)]">
      <div className="relative aspect-square bg-[linear-gradient(180deg,#0a4790,#032d61)]">
        {m.image && !falhou ? (
          <img
            src={m.image}
            alt=""
            loading="lazy"
            onError={() => setFalhou(true)}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: 'center 18%' }}
          />
        ) : (
          <span
            aria-hidden="true"
            className="absolute inset-0 grid place-items-center font-display text-[44px] font-bold leading-none text-white/30"
          >
            {iniciais(m.name)}
          </span>
        )}
      </div>
      <p className="flex flex-col gap-1 px-3 pb-3 pt-2.5">
        <b className="truncate font-display text-[15px] font-semibold uppercase leading-[1.1] text-navy-900">{m.name}</b>
        <span className="text-xs text-mut">{funcao(m.role)}</span>
      </p>
    </li>
  );
};

/** Separador Equipa técnica */
export const PainelEquipaTecnica: React.FC<{ d: DadosEquipa }> = ({ d }) => {
  const { secoes } = useEditavel(chaveEquipa(d.escalao.slug));
  const tecnica = equipaTecnica({ ...d.escalao, secoes });
  return (
    <Band tom="bone">
      <Title as="h3">Equipa técnica {epocaCurta()}</Title>
      {tecnica.length ? (
        <ul className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
          {tecnica.map((m) => (
            <Ficha key={m.id} m={m} />
          ))}
        </ul>
      ) : (
        <Vazio>Sem equipa técnica registada neste escalão.</Vazio>
      )}
    </Band>
  );
};
