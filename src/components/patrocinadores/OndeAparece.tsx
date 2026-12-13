import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Band, Btn, Title } from '../ui/kit';
import { epocaCurta } from '../../lib/epoca';
import { ESTADIO } from '../../lib/jogos';
import { irPara } from '../socios/dados';
import { useParceiros } from './parceiros';

const lugares = (marcasCup: number) => [
  {
    titulo: 'Equipamentos oficiais',
    nota: 'Presença garantida nos equipamentos oficiais do clube',
    img: 'https://ik.imagekit.io/elementgroup/ADSR/Equipa%20ADSR',
  },
  {
    titulo: 'Lonas no estádio',
    nota: ESTADIO,
    img: 'https://ik.imagekit.io/elementgroup/ADSR/Estadio%20ADSR?updatedAt=1772915710461',
  },
  { titulo: 'ADSR Cup', nota: `${marcasCup} marcas no torneio de formação do clube`, img: '/images/adsrcup-sub12.jpg' },
  { titulo: 'Site e redes sociais', nota: 'No rodapé do site e nas redes sociais do clube', img: '/images/festa-taca.jpg' },
];

// Mosaico: a primeira foto ocupa duas linhas no computador; a última fecha a fila
const POSICAO = ['col-span-2 md:col-span-1 md:row-span-2', '', '', 'col-span-2'];

export const OndeAparece: React.FC = () => {
  const { marcasCup } = useParceiros();
  return (
    <Band tom="white">
      <Title>Onde a sua marca aparece</Title>
      <ul
        role="list"
        className="grid auto-rows-[120px] grid-cols-2 gap-3 md:auto-rows-[190px] md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]"
      >
        {lugares(marcasCup.length).map(({ titulo, nota, img }, i) => (
          <li key={titulo} className={`relative overflow-hidden rounded-lg bg-navy-900 ${POSICAO[i]}`}>
            <img src={img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-[linear-gradient(0deg,rgba(2,26,60,0.94)_45%,rgba(2,26,60,0))] px-[18px] pb-4 pt-8 md:pt-10">
              <h3
                className={`font-display font-bold uppercase leading-none text-white ${
                  i === 0 ? 'text-[22px] md:text-[26px]' : 'text-[17px]'
                }`}
              >
                {titulo}
              </h3>
              <span className={`text-[13px] text-white/[0.84] ${i === 0 ? '' : 'hidden md:block'}`}>{nota}</span>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-[26px] flex flex-wrap items-center justify-between gap-5 rounded-lg border-[1.5px] border-dashed border-[#9fb0cb] px-5 py-[22px] md:px-6">
        <div className="flex max-w-[58ch] flex-col gap-1.5">
          <h3 className="font-display text-2xl font-bold uppercase leading-none text-navy-900">O seu logo aqui</h3>
          <p className="text-[14.5px] text-mut">
            Parceiro oficial ADSR. Associe a sua marca a um clube histórico e chegue a centenas de pessoas todas as
            semanas.
          </p>
        </div>
        <Btn variant="navy" onClick={() => irPara('pedido-proposta')}>
          Pedir dossier {epocaCurta()}
          <ArrowRight size={16} aria-hidden="true" />
        </Btn>
      </div>
    </Band>
  );
};
