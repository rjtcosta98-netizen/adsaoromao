import React from 'react';
import { ArrowRight, LogIn } from 'lucide-react';
import { Btn, Wrap } from '../ui/kit';
import { epocaCurta } from '../../lib/epoca';
import { CARTAO_URL, MENSAL_TETO, QUOTA_TEXTO, SOCIOS_ATIVOS, irPara } from './dados';

/** Primeiro ecrã: preço, cartão e o benefício principal; a seguir, os números do clube */
export const Abertura: React.FC = () => (
  <>
    <section className="relative overflow-hidden bg-navy-950 text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center opacity-20"
        style={{ backgroundImage: 'url("/images/encerramento-epoca-2026.jpg")' }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(90deg,rgba(2,26,60,0.97)_38%,rgba(2,26,60,0.72))]"
      />
      <Wrap className="relative grid items-center gap-x-14 gap-y-9 pb-[68px] pt-[60px] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-[22px]">
          <h1 className="font-display text-[clamp(44px,5.8vw,80px)] font-bold uppercase leading-none tracking-[0.005em]">
            Orgulho em ser <span className="text-yellow-400">sócio ADSR</span>
          </h1>
          <p className="max-w-[46ch] text-lg leading-relaxed text-white/[0.74]">
            Mais do que um apoio, a tua quota é a força que mantém viva a nossa história desde 1962. Apoias o desporto
            local e entras de graça em todos os jogos em casa.
          </p>
          <div className="flex items-end gap-4">
            <span className="font-display text-[clamp(60px,6.4vw,88px)] font-bold leading-none tabular-nums text-yellow-400">
              {QUOTA_TEXTO}
            </span>
            <span className="pb-1.5 text-base leading-[1.35] text-white/[0.74]">
              por ano, época {epocaCurta()}
              <br />
              menos de <span className="tabular-nums">{MENSAL_TETO}</span> por mês
            </span>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Btn to="/socios?passo=ficha">
              Quero ser sócio
              <ArrowRight size={16} aria-hidden="true" />
            </Btn>
            <Btn variant="outline" onClick={() => irPara('area-de-socio')}>
              <LogIn size={16} aria-hidden="true" />
              Já sou sócio
            </Btn>
          </div>
        </div>

        <div className="grid px-2 py-5">
          <img
            src={CARTAO_URL}
            alt="Cartão de sócio efetivo da AD São Romão"
            width={420}
            height={265}
            className="aspect-[1.586] w-full max-w-[420px] -rotate-3 justify-self-center rounded-2xl object-cover shadow-[0_30px_70px_rgba(0,0,0,0.5)]"
          />
        </div>
      </Wrap>
    </section>

    <section className="border-y border-white/[0.08] bg-navy-900 py-[26px] text-white">
      <Wrap>
        <p className="max-w-[75ch] font-display text-[clamp(18px,1.9vw,24px)] font-medium leading-[1.4] tracking-[0.01em] tabular-nums">
          Somos <b className="text-yellow-400">mais de {SOCIOS_ATIVOS} sócios</b>, formámos{' '}
          <b className="text-yellow-400">mais de 180 atletas</b>, temos <b className="text-yellow-400">64 anos</b> de
          história e <b className="text-yellow-400">mais de 25 parceiros</b> locais.
        </p>
      </Wrap>
    </section>
  </>
);
