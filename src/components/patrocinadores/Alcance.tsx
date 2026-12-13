import React from 'react';
import { Band, Title } from '../ui/kit';
import { SQUAD_DATA } from '../../constants';
import { SOCIOS_ATIVOS } from '../socios/dados';
import { useParceiros } from './parceiros';

// Só números que o site já publica; os seguidores nas redes ficam de fora até o clube os dar
const ficha = (marcasCup: number): { rotulo: string; valor: string; nota?: string }[] => [
  { rotulo: 'Fundação', valor: '1962', nota: '64 anos de história' },
  { rotulo: 'Sócios', valor: `Mais de ${SOCIOS_ATIVOS}` },
  { rotulo: 'Atletas ativos', valor: 'Mais de 180' },
  { rotulo: 'Escalões', valor: String(Object.keys(SQUAD_DATA).length), nota: 'dos Traquinas aos Seniores' },
  { rotulo: 'ADSR Cup', valor: 'IV edição', nota: 'competição de formação da Serra da Estrela' },
  { rotulo: 'Marcas na ADSR Cup', valor: String(marcasCup) },
  { rotulo: 'Formação', valor: '3 estrelas', nota: 'Entidade Formadora FPF' },
  { rotulo: 'Ética no desporto', valor: 'Bandeira da Ética', nota: 'IPDJ · PNED' },
];

const PORQUE = [
  {
    titulo: 'Exposição de marca',
    ganho: 'Alcance local e regional',
    texto: 'Presença garantida nos equipamentos oficiais, nas redes sociais e nas lonas do estádio.',
  },
  {
    titulo: 'Benefícios fiscais',
    ganho: 'Rentabilidade direta',
    texto: 'Otimize os custos da empresa com a Lei do Mecenato Desportivo: os donativos ao clube têm dedução fiscal.',
  },
  {
    titulo: 'Exclusividade setorial',
    ganho: 'Posicionamento de elite',
    texto: 'Opções de patrocínio com exclusividade no seu setor, para se destacar por completo da concorrência.',
  },
];

export const Alcance: React.FC = () => {
  const { marcasCup } = useParceiros();
  return (
    <Band tom="deep">
      <Title>O que a sua marca alcança</Title>
      <div className="grid items-start gap-x-[52px] gap-y-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <table className="w-full border-collapse text-left tabular-nums">
          <caption className="sr-only">Números do clube</caption>
          <tbody>
            {ficha(marcasCup.length).map(({ rotulo, valor, nota }) => (
              <tr key={rotulo} className="border-b border-white/10">
                <th scope="row" className="w-[40%] px-3.5 py-3 align-top font-normal text-white/[0.74]">
                  {rotulo}
                </th>
                <td className="px-3.5 py-3">
                  <b>{valor}</b>
                  {nota && <span className="ml-1.5 text-[13.5px] text-white/[0.74]">{nota}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div>
          <h3 className="mb-1.5 font-display text-[22px] font-bold uppercase leading-none">Porquê a ADSR</h3>
          {PORQUE.map(({ titulo, ganho, texto }) => (
            <div key={titulo} className="flex flex-col gap-1.5 border-b border-white/[0.14] py-[18px]">
              <div className="flex flex-wrap items-center justify-between gap-x-3.5 gap-y-1">
                <h4 className="font-display text-[19px] font-semibold uppercase leading-[1.1]">{titulo}</h4>
                <span className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-yellow-400">{ganho}</span>
              </div>
              <p className="max-w-[60ch] text-[14.5px] text-white/[0.74]">{texto}</p>
            </div>
          ))}
        </div>
      </div>
    </Band>
  );
};
