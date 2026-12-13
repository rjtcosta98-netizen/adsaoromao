import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Band, Btn, Title } from '../ui/kit';
import { useParceiros } from '../patrocinadores/parceiros';

// No telemóvel mostra-se só o início da lista, com um botão para o resto
const NO_TELEMOVEL = 12;

/** «Patrocinadores de 2026» da IV edição e o convite para a de 2027 */
export const Patrocinadores: React.FC = () => {
  const [todos, setTodos] = useState(false);
  const { cup } = useParceiros();

  return (
    <Band tom="bone" id="patrocinadores">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 md:mb-7">
        <Title className="!mb-0">Patrocinadores de 2026</Title>
        <p className="text-[13px] font-semibold text-mut tabular-nums">{cup.length} marcas</p>
      </div>
      <p className="mb-6 max-w-[60ch] leading-relaxed text-mut">
        As marcas que puseram o torneio de pé: primeiro o Grupo Tavfer, depois os patrocinadores do clube e o comércio e
        serviços da região.
      </p>

      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {cup.map(({ nome, logo, fundo }, i) => (
          <li
            key={nome}
            title={nome}
            style={{ background: fundo ?? '#fff' }}
            className={`h-[78px] items-center justify-center rounded-md border border-[#e1e7f0] px-3 py-2 ${
              i >= NO_TELEMOVEL && !todos ? 'hidden md:flex' : 'flex'
            }`}
          >
            {logo ? (
              <img src={logo} alt={nome} width={160} height={62} loading="lazy" className="h-full w-full object-contain" />
            ) : (
              <span className="text-center text-[13px] font-semibold leading-snug text-navy-900">{nome}</span>
            )}
          </li>
        ))}
      </ul>

      {!todos && (
        <Btn variant="outline" tone="light" size="sm" onClick={() => setTodos(true)} className="mt-3.5 md:hidden">
          Ver os {cup.length} patrocinadores
        </Btn>
      )}

      <div className="mt-8 flex flex-col items-start gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-[52ch] text-lg font-medium leading-snug">Queres a tua marca na ADSR Cup 2027? Pede-nos uma proposta de patrocínio.</p>
        <Btn variant="navy" tone="light" to="/patrocinadores#pedido-proposta">
          Patrocinar a edição de 2027
          <ArrowRight size={18} aria-hidden="true" />
        </Btn>
      </div>
    </Band>
  );
};
