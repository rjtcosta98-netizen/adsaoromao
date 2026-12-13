import React from 'react';
import { MapPin } from 'lucide-react';
import { Btn, Wrap } from '../ui/kit';
import { ANCORA } from './Capitulos';
import { COMO_CHEGAR } from './dados';
import { useEditavel } from '@/lib/conteudo';

const FICHA_TECNICA = [
  { rotulo: 'Inauguração', valor: '1962' },
  { rotulo: 'Piso', valor: 'Relvado sintético' },
  { rotulo: 'Lotação', valor: '975 lugares' },
];

/** Capítulo «Estádio»: a fotografia de fundo, a ficha técnica e o caminho até lá */
export const Estadio: React.FC = () => {
  const { fotos } = useEditavel('clube:geral');
  return (
    <section id="estadio" className={`relative overflow-hidden bg-navy-950 text-white ${ANCORA}`}>
      <img src={fotos.estadio} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      {/* No telemóvel o texto ocupa a largura toda: o véu é uniforme para manter o contraste */}
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-navy-950/90 md:bg-transparent md:bg-[linear-gradient(90deg,rgba(2,26,60,0.97)_0%,rgba(2,26,60,0.86)_48%,rgba(2,26,60,0.25)_100%)]"
      />
      <Wrap className="relative py-14 md:py-20">
        <div className="flex max-w-[780px] flex-col items-start gap-[18px]">
          <h2 className="font-display text-[30px] font-bold uppercase leading-none md:text-[38px] lg:text-[46px]">A nossa casa</h2>
          <p className="max-w-[65ch] text-[17px] leading-relaxed">
            Mais do que um relvado, o Estádio da Nossa Senhora da Conceição é a nossa fortaleza. É aqui que gerações se
            cruzam, onde o suor se transforma em glória e onde o coração da nossa comunidade bate mais forte a cada
            domingo.
          </p>
          <dl className="flex flex-wrap gap-x-[30px] gap-y-4">
            {FICHA_TECNICA.map(({ rotulo, valor }) => (
              <div key={rotulo}>
                <dt className="text-[12.5px] text-white/[0.74]">{rotulo}</dt>
                <dd className="font-display text-[22px] font-bold uppercase leading-tight tabular-nums">{valor}</dd>
              </div>
            ))}
          </dl>
          <Btn href={COMO_CHEGAR} label="Como chegar ao estádio, no Google Maps">
            <MapPin size={16} aria-hidden="true" />
            Como chegar
          </Btn>
        </div>
      </Wrap>
    </section>
  );
};
