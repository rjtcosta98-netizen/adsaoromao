import React, { useState } from 'react';
import { Medal, Trophy } from 'lucide-react';
import { Band, Title } from '../ui/kit';
import { VideoCapa } from '../clube/VideoCapa';
import { ESTADIO } from '@/lib/jogos';
import { useEditavel } from '@/lib/conteudo';
import { participantes, totalEquipas } from './dados';

// Galeria: a primeira fotografia grande e a última a ocupar duas colunas
const LUGAR = ['col-span-2 sm:col-span-1 sm:row-span-2', '', '', 'col-span-2'];

/** «Assim foi 2026», a IV edição: os números de 2026, a mensagem do padrinho, as fotografias e os premiados */
export const Edicao: React.FC = () => {
  const [aTocar, setATocar] = useState(false);
  const { noticia, padrinho, premiados } = useEditavel('cup:2026');
  const clubes = useEditavel('cup:clubes');

  return (
    <Band tom="deep" id="iv-edicao">
      <Title more={{ label: 'Notícia do anúncio', to: noticia.to }}>Assim foi 2026</Title>

      <p className="mb-8 max-w-[30ch] text-balance font-display text-[clamp(28px,3.8vw,46px)] font-bold uppercase leading-[1.14] md:mb-12">
        Em 2026, <span className="text-yellow-400">{totalEquipas(clubes.escaloes)} equipas</span> de{' '}
        <span className="text-yellow-400">{participantes(clubes).length} clubes</span> jogaram quatro dias em São Romão, do Sub-8 ao
        Sub-16.
      </p>

      <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-8">
        <VideoCapa
          src={padrinho.video}
          capa={padrinho.capa}
          posicaoCapa="object-[center_20%]"
          rotulo="Ver a mensagem do padrinho Tomás Silva"
          aTocar={aTocar}
          onTocar={() => setATocar(true)}
        />
        <div className="flex flex-col items-start gap-3">
          <h3 className="font-display text-[28px] font-bold uppercase leading-none md:text-[32px] lg:text-[38px]">
            Mensagem do padrinho
          </h3>
          <p className="text-[17px] leading-relaxed">
            <b>Tomás Silva</b>, internacional português de futsal e padrinho da IV edição.
          </p>
          <p className="max-w-[52ch] leading-relaxed text-white/[0.74]">
            Deixou uma mensagem aos jovens que passaram pelo {ESTADIO} durante a ADSR Cup 2026.
          </p>
        </div>
      </div>

      <div className="mt-10 grid items-start gap-8 md:mt-12 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-9">
        <div className="grid auto-rows-[120px] grid-cols-2 gap-2.5 sm:auto-rows-[190px] sm:grid-cols-[2fr_1fr_1fr]">
          {premiados.map(({ foto, alt }, i) => (
            <img
              key={foto}
              src={foto}
              alt={alt}
              width={2048}
              height={1365}
              loading="lazy"
              className={`h-full w-full rounded-lg bg-navy-900 object-cover ${i === 0 ? 'object-[center_30%]' : ''} ${LUGAR[i]}`}
            />
          ))}
        </div>

        <div className="flex flex-col gap-3.5">
          <h3 className="font-display text-2xl font-bold uppercase leading-none">Premiados</h3>
          <ul className="flex flex-col">
            {premiados.map(({ titulo }, i) => {
              const Icon = i === 0 ? Trophy : Medal;
              return (
                <li key={titulo} className="flex items-center justify-between gap-3 border-b border-white/[0.12] py-[13px]">
                  <span className="flex items-center gap-2.5">
                    <Icon size={17} aria-hidden="true" className="flex-none text-yellow-400" />
                    {titulo}
                  </span>
                  <span className="whitespace-nowrap text-[13px] text-white/[0.74]">Foto publicada</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Band>
  );
};
