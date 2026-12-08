import React from 'react';
import { Band, Btn } from '../ui/kit';
import { ESTADIO } from '../../lib/jogos';

// A mesma fotografia do estádio usada na página do Clube
const FOTO_ESTADIO = 'https://ik.imagekit.io/elementgroup/ADSR/Estadio%20ADSR?updatedAt=1772915710461';

/** O nosso legado: os números da história do clube */
export const Legado: React.FC = () => (
  <Band tom="deep" id="legado">
    <div className="grid items-center gap-11 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-[52px]">
      <div className="flex flex-col items-start gap-[18px]">
        <h2 className="font-display text-[clamp(34px,4.2vw,56px)] font-bold uppercase leading-none">O nosso legado</h2>
        <p className="max-w-[52ch] text-lg leading-relaxed text-white/85">
          Fundada em <b className="text-white">1962</b>, a AD São Romão foi <b className="text-white">quatro vezes campeã distrital</b> em
          seniores, esteve <b className="text-white">cinco vezes no Campeonato de Portugal</b> e tem hoje{' '}
          <b className="text-white">mais de 180 atletas</b> no ativo.
        </p>
        <Btn variant="outline" to="/clube#historia">
          Ler a história
        </Btn>
      </div>
      <img src={FOTO_ESTADIO} alt={ESTADIO} loading="lazy" className="aspect-[16/10] w-full rounded-lg bg-navy-900 object-cover" />
    </div>
  </Band>
);
