import React from 'react';
import { Band, Card } from '../ui/kit';
import { ANCORA } from './Capitulos';
import { anosDeHistoria } from './dados';
import { useEditavel } from '@/lib/conteudo';
import { LinhaDoTempo } from './LinhaDoTempo';
import { Palmares } from './Palmares';

/** Capítulo «História»: texto com a ficha ao lado, a fotografia de arquivo, o palmarés e a linha do tempo */
export const Historia: React.FC = () => {
  const { fotos, ficha } = useEditavel('clube:geral');
  return (
    <Band tom="bone" id="historia" className={ANCORA}>
      <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-14">
        <div className="flex flex-col gap-4">
          <h2 className="font-display text-[30px] font-bold uppercase leading-none text-navy-900 md:text-[38px] lg:text-[46px]">
            {anosDeHistoria()} anos de história
          </h2>
          <p className="max-w-[65ch] text-[17px] leading-relaxed">
            Fundada a 10 de outubro de 1962, a Associação Desportiva de São Romão conta, nos seniores, 4 títulos de campeã
            distrital da 1.ª Divisão, 2 da 2.ª Divisão e 5 presenças nos Campeonatos Nacionais. Na Taça de Portugal, a melhor
            marca de sempre chegou em 1988/89: os 1/16 avos de final, frente ao CF Estrela da Amadora.
          </p>
          <p className="max-w-[65ch] leading-relaxed text-mut">
            Na formação, o ciclo de ouro abriu em 2008/09, com títulos distritais de Infantis a Juniores e 5 presenças nos
            Campeonatos Nacionais. Desde 2023, o clube organiza a ADSR Cup, o maior torneio de formação da Serra da Estrela.
          </p>
        </div>

        <Card className="px-5 py-2 sm:px-6">
          <dl>
            {ficha.map(({ rotulo, valor }, i) => (
              <div
                key={rotulo}
                className={`grid grid-cols-[112px_minmax(0,1fr)] gap-3.5 py-3 sm:grid-cols-[150px_minmax(0,1fr)] ${i ? 'border-t border-[#e2e8f1]' : ''}`}
              >
                <dt className="pt-px text-[13.5px] text-mut">{rotulo}</dt>
                <dd className="text-[15px] font-semibold tabular-nums">{valor}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      <figure className="mt-10 md:mt-[60px]">
        <img
          src={fotos.equipaAntiga}
          alt="Duas equipas alinhadas à noite, sob os projetores, antes de um jogo da AD São Romão"
          loading="lazy"
          className="aspect-[4/3] w-full rounded-lg bg-navy-900 object-cover object-[center_70%] sm:aspect-[21/9]"
        />
        <figcaption className="mt-2.5 text-[13px] text-mut">Equipa antiga da ADSR, fotografia de arquivo.</figcaption>
      </figure>

      <Palmares />
      <LinhaDoTempo />
    </Band>
  );
};
