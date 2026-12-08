import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, ChevronRight } from 'lucide-react';
import { Wrap } from './ui/kit';
import { ESTADIO, equipasDoJogo, horaCurta, marcador, proximos, quando, resultados, useJogos } from '../lib/jogos';

/** Página de jogos dos seniores (separador Jogos da página de equipa) */
export const ROTA_JOGOS = '/equipas/seniores#jogos';

/**
 * Faixa amarela no topo de todas as páginas: próximo jogo dos seniores e o
 * último resultado. Substitui os popups de dia de jogo. Fora de época, sem
 * jogos sincronizados, não aparece.
 */
export const MatchBar: React.FC = () => {
  const { jogos, aCarregar } = useJogos();

  // Reserva a altura enquanto carrega para a página não saltar quando a faixa chega.
  if (aCarregar) return <div className="h-[42px] bg-yellow-400" aria-hidden="true" />;

  const proximo = proximos(jogos, 'Seniores')[0];
  const ultimo = resultados(jogos, 'Seniores')[0];
  if (!proximo && !ultimo) return null;

  const textoUltimo = ultimo ? (() => {
    const [casa, fora] = equipasDoJogo(ultimo);
    return `${casa} ${marcador(ultimo)} ${fora}`;
  })() : null;

  return (
    <div className="bg-yellow-400 text-navy-950">
      <Wrap className="flex h-[42px] items-center gap-4 text-[13.5px] font-medium leading-none">
        {proximo ? (
          <>
            <b className="flex items-center gap-2 whitespace-nowrap font-display text-[13px] font-bold uppercase tracking-[0.06em]">
              <CalendarDays size={15} aria-hidden="true" />
              {quando(proximo.data)}
              {horaCurta(proximo.hora) && ` ${horaCurta(proximo.hora)}`}
            </b>
            <span className="min-w-0 truncate">
              <b>{equipasDoJogo(proximo).join(' × ')}</b>
              <span className="hidden md:inline">
                {' '}
                · Seniores, {proximo.casa ? ESTADIO : 'jogo fora'}
              </span>
            </span>
          </>
        ) : (
          <span className="min-w-0 truncate">
            <b className="font-display font-bold uppercase tracking-[0.06em]">Último jogo</b> · {textoUltimo}
          </span>
        )}

        <div className="ml-auto flex items-center gap-5 whitespace-nowrap">
          {proximo && textoUltimo && (
            <>
              <span className="hidden lg:inline">Último: {textoUltimo}</span>
              <span className="hidden h-[18px] w-px bg-navy-950/25 lg:block" aria-hidden="true" />
            </>
          )}
          <Link
            to={ROTA_JOGOS}
            className="flex items-center gap-1 rounded font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-950"
          >
            Jogos
            <ChevronRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </Wrap>
    </div>
  );
};
