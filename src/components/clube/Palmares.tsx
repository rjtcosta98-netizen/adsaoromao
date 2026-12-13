import React from 'react';
import { Title } from '../ui/kit';
import { ANCORA } from './Capitulos';
import type { EpocaPalmares, Feito } from './dados';
import { useEditavel } from '@/lib/conteudo';

// Títulos a amarelo, presenças a azul claro: a mesma regra das marcas da linha do tempo
const COR: Record<Feito, string> = {
  titulo: 'bg-yellow-400 text-navy-950',
  presenca: 'bg-[#e6ecf7] text-navy-900',
};

const CABECALHO = 'pb-2.5 pt-3 text-left align-bottom text-[11.5px] font-semibold uppercase tracking-[0.08em] text-mut';
const CELULA = 'border-t border-[#cfd8e6] py-4 align-top';

const Epocas: React.FC<{ lista: EpocaPalmares[]; tipo: Feito }> = ({ lista, tipo }) => (
  <ul className="flex flex-wrap gap-1.5">
    {lista.map(({ epoca, nota }) => (
      <li key={epoca} className={`rounded px-2 py-[5px] text-[13px] font-semibold leading-tight tabular-nums ${COR[tipo]}`}>
        {epoca}
        {nota && <span className="font-medium"> · {nota}</span>}
      </li>
    ))}
  </ul>
);

/** Total em Oswald; sem épocas fica um traço, como no resumo do clube */
const Total: React.FC<{ n: number }> = ({ n }) =>
  n ? (
    <b className="font-display text-[26px] font-bold leading-none tabular-nums text-navy-900">{n}</b>
  ) : (
    <span className="font-display text-[26px] leading-none text-[#8a96ad]">
      <span aria-hidden="true">–</span>
      <span className="sr-only">Nenhuma</span>
    </span>
  );

/** Total com a palavra por baixo; no telemóvel passa para baixo do nome da competição */
const Contagem: React.FC<{ n: number; tipo: Feito; className: string }> = ({ n, tipo, className }) => (
  <span className={className}>
    <Total n={n} />
    <span className="text-[12.5px] font-normal text-mut">{tipo === 'titulo' ? 'títulos' : 'presenças'}</span>
  </span>
);

const Subtitulo: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
  <h3 id={id} className="mb-1 font-display text-xl font-bold uppercase leading-none text-navy-900 md:text-[22px]">
    {children}
  </h3>
);

/** Capítulo «Palmarés»: o resumo dos títulos e presenças, dos seniores e da formação */
export const Palmares: React.FC = () => {
  const { seniores, formacao } = useEditavel('clube:palmares');
  return (
    <div id="palmares" className={`mt-10 md:mt-[60px] ${ANCORA}`}>
      <Title>Palmarés</Title>
      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
        <section>
          <Subtitulo id="palmares-seniores">Seniores</Subtitulo>
          <table aria-labelledby="palmares-seniores" className="w-full border-collapse">
            <thead>
              <tr className="border-b-[3px] border-navy-900">
                <th scope="col" className={`${CABECALHO} pr-4`}>
                  Competição
                </th>
                <th scope="col" className={`${CABECALHO} hidden pr-4 sm:table-cell`}>
                  Total
                </th>
                <th scope="col" className={CABECALHO}>
                  Épocas
                </th>
              </tr>
            </thead>
            <tbody>
              {seniores.map(({ competicao, tipo, epocas }) => (
                <tr key={competicao} className="[&:first-child>*]:border-t-0">
                  <th scope="row" className={`${CELULA} pr-4 text-left text-[15px] font-bold leading-snug`}>
                    {competicao}
                    <Contagem n={epocas.length} tipo={tipo} className="mt-2 flex items-baseline gap-1.5 sm:hidden" />
                  </th>
                  <td className={`${CELULA} hidden pr-4 sm:table-cell`}>
                    <Contagem n={epocas.length} tipo={tipo} className="flex flex-col items-start gap-1" />
                  </td>
                  <td className={CELULA}>
                    <Epocas lista={epocas} tipo={tipo} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section>
          <Subtitulo id="palmares-formacao">Formação</Subtitulo>
          <table aria-labelledby="palmares-formacao" className="w-full border-collapse">
            <thead>
              <tr className="border-b-[3px] border-navy-900">
                <th scope="col" className={`${CABECALHO} pr-4`}>
                  Escalão
                </th>
                <th scope="col" className={`${CABECALHO} pr-4`}>
                  Títulos distritais
                </th>
                <th scope="col" className={CABECALHO}>
                  Presenças nacionais
                </th>
              </tr>
            </thead>
            <tbody>
              {formacao.map(({ escalao, titulos, nacionais }) => (
                <tr key={escalao} className="[&:first-child>*]:border-t-0">
                  <th scope="row" className={`${CELULA} pr-4 text-left text-[15px] font-bold leading-snug`}>
                    {escalao}
                  </th>
                  {[
                    { lista: titulos, tipo: 'titulo' as const },
                    { lista: nacionais, tipo: 'presenca' as const },
                  ].map(({ lista, tipo }) => (
                    <td key={tipo} className={`${CELULA} ${tipo === 'titulo' ? 'pr-4' : ''}`}>
                      <div className="flex flex-col items-start gap-2 sm:flex-row sm:gap-3">
                        <Total n={lista.length} />
                        {lista.length > 0 && <Epocas lista={lista} tipo={tipo} />}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
};
