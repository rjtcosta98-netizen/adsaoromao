import React from 'react';
import { Bus, HeartHandshake, Shirt, Wrench } from 'lucide-react';
import { Band, Title } from '../ui/kit';

const DESTINOS = [
  { icon: Shirt, titulo: 'Material desportivo', texto: '10 quotas garantem o kit de treino completo de um atleta da formação.' },
  { icon: Wrench, titulo: 'Manutenção', texto: 'Asseguram a manutenção diária do relvado e das instalações onde os atletas crescem.' },
  { icon: Bus, titulo: 'Transporte', texto: 'Todas as equipas viajam com segurança para os jogos fora.' },
  { icon: HeartHandshake, titulo: 'Inclusão', texto: 'Nenhuma criança de São Romão fica sem desporto por motivos financeiros.' },
];

/** Destino da quota e objetivo do ano juntos, como prova de transparência */
export const DestinoQuota: React.FC = () => (
  <Band tom="white">
    <div className="grid items-start gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <div className="flex flex-col gap-3.5">
        <Title className="!mb-0">Para onde vai a tua quota</Title>
        <p className="max-w-[40ch] text-[17px] text-mut">
          Transparência total: sabes exatamente onde é aplicado o teu dinheiro.
        </p>
      </div>
      <ul>
        {DESTINOS.map(({ icon: Icon, titulo, texto }) => (
          <li key={titulo} className="grid grid-cols-[44px_minmax(0,1fr)] gap-3.5 border-b border-[#e2e8f1] py-4">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#e9eef8] text-navy-900">
              <Icon size={20} aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-[19px] font-semibold uppercase leading-[1.2] text-navy-900">{titulo}</h3>
              <p className="mt-1 text-mut">{texto}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>

    <div className="relative mt-10 overflow-hidden rounded-lg bg-navy-900 text-white">
      <img
        src="/images/estadio.jpeg"
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover object-[center_70%] opacity-50"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(90deg,rgba(2,26,60,0.96)_30%,rgba(2,26,60,0.35))]"
      />
      <div className="relative flex max-w-[660px] flex-col gap-2.5 px-[22px] py-8 md:px-[34px] md:py-[38px]">
        <h3 className="font-display text-[clamp(26px,3vw,40px)] font-bold uppercase leading-none">
          Objetivo 2026: o estádio de <span className="text-yellow-400">amarelo e azul</span>
        </h3>
        <p className="text-base text-white/[0.88]">
          Este ano, as quotas extraordinárias servem para continuar a pintar o estádio de amarelo e azul.
        </p>
      </div>
    </div>
  </Band>
);
