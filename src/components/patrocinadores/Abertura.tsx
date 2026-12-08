import React from 'react';
import { ArrowRight, List } from 'lucide-react';
import { Btn, Wrap } from '../ui/kit';
import { epocaCurta } from '../../lib/epoca';
import { irPara } from '../socios/dados';

export const Abertura: React.FC = () => (
  <section className="bg-navy-950 text-white">
    <Wrap className="grid items-center gap-x-11 gap-y-8 py-10 md:py-14 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="flex flex-col items-start gap-[18px]">
        <h1 className="font-display text-[clamp(38px,5vw,64px)] font-bold uppercase leading-[0.98]">
          Parceiros &amp; patrocinadores
        </h1>
        <p className="max-w-[52ch] text-[17px] leading-relaxed text-white/[0.74]">
          O apoio das empresas locais é o pilar que sustenta os nossos sonhos. Conheça as marcas que acreditam no
          desporto em São Romão.
        </p>
        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
          <Btn onClick={() => irPara('pedido-proposta')}>
            Pedir dossier {epocaCurta()}
            <ArrowRight size={16} aria-hidden="true" />
          </Btn>
          <Btn variant="outline" onClick={() => irPara('todos-os-parceiros')}>
            <List size={16} aria-hidden="true" />
            Ver lista
          </Btn>
        </div>
      </div>
      <img
        src="/images/estadio.jpeg"
        alt="Estádio da AD São Romão"
        width={640}
        height={440}
        className="aspect-[16/11] w-full rounded-lg object-cover"
      />
    </Wrap>
  </section>
);
