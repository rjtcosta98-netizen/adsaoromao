import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Tag, Wrap } from '../ui/kit';
import { irPara } from '../socios/dados';
import { APOIOS_LOCAIS, DA_EPOCA, FOCO_CLARO, MARCAS_CUP, dominio } from './dados';

/** Os patrocinadores da época logo a seguir ao topo, como prova */
export const JaConfiam: React.FC = () => (
  <section className="bg-white py-9 text-ink">
    <Wrap>
      <div className="mb-[18px] flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
        <h2 className="font-display text-xl font-bold uppercase leading-none text-navy-900">Já confiam em nós</h2>
        <button
          type="button"
          onClick={() => irPara('todos-os-parceiros')}
          className={`inline-flex items-center gap-1.5 self-start rounded text-[13.5px] text-mut tabular-nums transition-colors hover:text-navy-900 ${FOCO_CLARO}`}
        >
          {MARCAS_CUP.length} marcas na ADSR Cup e {APOIOS_LOCAIS.length} apoios locais
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>

      <ul role="list" className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {DA_EPOCA.map(({ nome, etiqueta, logo, sitio }) => {
          const conteudo = (
            <>
              <Tag variant="soft">{etiqueta}</Tag>
              {logo ? (
                <img src={logo} alt={nome} className="h-11 w-auto max-w-full object-contain object-left" />
              ) : (
                <span className="font-display text-lg font-semibold uppercase text-navy-900">{nome}</span>
              )}
              <small className="block min-h-[1.25em] max-w-full truncate text-[12.5px] text-mut">{sitio ? dominio(sitio) : ''}</small>
            </>
          );
          const caixa =
            'flex h-full min-h-[118px] flex-col items-start justify-between gap-3 rounded-lg bg-white p-4 shadow-[inset_0_0_0_1px_#dfe5ef] md:p-5';
          return (
            <li key={nome}>
              {sitio ? (
                <a
                  href={sitio}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${caixa} transition-shadow hover:shadow-[inset_0_0_0_1px_#032d61] ${FOCO_CLARO}`}
                >
                  {conteudo}
                </a>
              ) : (
                <div className={caixa}>{conteudo}</div>
              )}
            </li>
          );
        })}
      </ul>
    </Wrap>
  </section>
);
