import React from 'react';
import { Camera, CalendarDays } from 'lucide-react';
import { Wrap } from '../ui/kit';
import { useEditavel } from '@/lib/conteudo';

const FACTOS = [
  { texto: 'Desde 10/10/1962', icon: CalendarDays },
  { texto: 'Mais de 469 sócios' },
  { texto: 'Formadora 3 estrelas FPF' },
];

/** Abertura da página: título, apresentação e a fotografia de arquivo */
export const Abertura: React.FC = () => {
  const { fotos } = useEditavel('clube:geral');
  return (
    <section className="bg-navy-950 py-10 text-white md:py-14">
      <Wrap className="grid items-center gap-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-12">
        <div className="flex flex-col items-start gap-[18px]">
          <h1 className="font-display text-[44px] font-bold uppercase leading-none tracking-[0.005em] md:text-[60px] lg:text-[76px]">
            História do clube
          </h1>
          <p className="max-w-[48ch] text-lg leading-relaxed text-white/[0.74]">
            Fundada a 10 de outubro de 1962, a Associação Desportiva de São Romão ostenta um palmarés que orgulha toda
            a região. Juntos e fortes, de azul e amarelo.
          </p>
          <ul className="flex flex-wrap gap-2">
            {FACTOS.map(({ texto, icon: Icon }) => (
              <li
                key={texto}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-[9px] text-[12.5px] font-semibold leading-none shadow-[inset_0_0_0_1px_rgba(255,255,255,0.28)]"
              >
                {Icon && <Icon size={14} aria-hidden="true" />}
                {texto}
              </li>
            ))}
          </ul>
        </div>

        <figure className="relative aspect-[4/3] overflow-hidden rounded-lg bg-[#0a3570]">
          <img
            src={fotos.historia}
            alt="Equipa da AD São Romão numa fotografia de arquivo, jogadores de equipamento escuro em duas filas"
            className="h-full w-full object-cover"
          />
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(0deg,rgba(2,26,60,0.85),transparent)]" />
          <figcaption className="absolute inset-x-3.5 bottom-3 flex items-center gap-2 text-[12.5px] font-medium leading-snug text-white/[0.85]">
            <Camera size={14} aria-hidden="true" className="flex-none" />
            Equipa da ADSR, fotografia de arquivo
          </figcaption>
        </figure>
      </Wrap>
    </section>
  );
};
