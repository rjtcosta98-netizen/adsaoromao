import React from 'react';
import { Award, Check, Flag } from 'lucide-react';
import { Band, Title } from '../ui/kit';
import { RAZOES } from './dados';

const SELOS = [
  { Icone: Award, titulo: '3 estrelas FPF', texto: 'Entidade Formadora Certificada' },
  { Icone: Flag, titulo: 'Bandeira da Ética', texto: 'Atribuída pelo IPDJ' },
] as const;

/** Porquê a ADSR: a chamada das captações, os dois selos e as seis razões */
export const Porque: React.FC = () => (
  <Band tom="white">
    <div className="grid items-start gap-x-16 gap-y-7 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        <Title className="!mb-0">Porquê a ADSR</Title>
        <p className="max-w-[42ch] text-lg text-[#1e2b44]">
          Sonhas ser jogador? A AD São Romão é uma entidade formadora certificada. Vem aprender, crescer e vencer com a
          nossa camisola.
        </p>
        <ul className="flex flex-wrap gap-2.5">
          {SELOS.map(({ Icone, titulo, texto }) => (
            <li key={titulo} className="flex items-center gap-2.5 rounded-lg bg-[#eef2f9] px-3.5 py-2.5 text-navy-900">
              <Icone size={20} aria-hidden="true" className="flex-none text-navy-800" />
              <span>
                <b className="block font-display text-sm font-semibold uppercase leading-[1.15]">{titulo}</b>
                <span className="text-[12.5px] text-navy-900/80">{texto}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <ul>
        {RAZOES.map((r) => (
          <li key={r} className="flex items-start gap-3.5 border-b border-[#e3e8f0] py-3.5 text-[17px] font-medium text-ink">
            <Check size={20} aria-hidden="true" className="mt-[3px] flex-none text-navy-800" />
            {r}
          </li>
        ))}
      </ul>
    </div>
  </Band>
);
