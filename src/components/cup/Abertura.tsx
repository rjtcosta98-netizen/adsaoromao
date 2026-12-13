import React, { useEffect, useState } from 'react';
import { ArrowRight, CalendarPlus, MapPin } from 'lucide-react';
import { Btn, Wrap } from '../ui/kit';
import { ESTADIO } from '@/lib/jogos';
import { useEditavel } from '@/lib/conteudo';
import { guardarDatas } from './calendario';
import { COMO_CHEGAR, irParaInscricao } from './dados';

/*
 * Entrada da abertura, o único movimento da página: os números das datas sobem
 * dentro dos blocos, um a um, e a mascote sobe com eles. Sem preferência por
 * menos movimento; de outro modo fica tudo no lugar desde o início.
 */
const MOVIMENTO = `
@media (prefers-reduced-motion: no-preference) {
  .cup-numero { animation: cup-sobe 0.9s cubic-bezier(0.16, 1, 0.3, 1) both; }
  .cup-mascote { animation: cup-entra 1.1s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both; }
}
@keyframes cup-sobe { from { transform: translateY(110%); } }
@keyframes cup-entra { from { transform: translateY(36px); opacity: 0; } }
`;

/** Hora atual, a contar a cada segundo até ao arranque */
function useAgora(inicio: number) {
  const [agora, setAgora] = useState(() => Date.now());
  const antes = agora < inicio;
  useEffect(() => {
    if (!antes) return;
    const id = window.setInterval(() => setAgora(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [antes]);
  return agora;
}

/** Contagem até 10 de junho; durante e depois do torneio troca por uma frase */
const Contagem: React.FC = () => {
  const cup = useEditavel('cup:2027');
  const inicio = Date.parse(cup.inicio);
  const agora = useAgora(inicio);
  if (agora >= Date.parse(cup.fim)) return <p className="font-display text-lg font-semibold uppercase">A ADSR Cup 2027 terminou a 20 de junho</p>;
  if (agora >= inicio) return <p className="font-display text-lg font-semibold uppercase">A ADSR Cup 2027 está a decorrer</p>;

  const s = Math.floor((inicio - agora) / 1000);
  const partes: [number, string][] = [
    [Math.floor(s / 86400), 'dias'],
    [Math.floor((s % 86400) / 3600), 'horas'],
    [Math.floor((s % 3600) / 60), 'min'],
    [s % 60, 'seg'],
  ];
  return (
    <div className="flex items-center gap-3.5">
      <p className="sr-only">Faltam {partes[0][0]} dias para a ADSR Cup 2027.</p>
      <span aria-hidden="true" className="font-display text-[15px] font-semibold uppercase tracking-[0.06em]">
        Faltam
      </span>
      <div aria-hidden="true" className="flex gap-1.5">
        {partes.map(([n, nome]) => (
          <div
            key={nome}
            className="min-w-[54px] rounded-md bg-navy-950/60 px-2 pb-2 pt-2.5 text-center shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)] sm:min-w-[62px]"
          >
            <b className="block font-display text-[24px] font-bold leading-none tabular-nums sm:text-[28px]">
              {String(n).padStart(2, '0')}
            </b>
            <small className="mt-[5px] block text-[10.5px] uppercase leading-none tracking-[0.1em] text-white/75">{nome}</small>
          </div>
        ))}
      </div>
    </div>
  );
};

/** Abertura da edição de 2027: título, as cinco datas, a inscrição e a contagem */
export const Abertura: React.FC = () => {
  const cup = useEditavel('cup:2027');
  let ordem = 0;

  return (
    <section className="relative overflow-hidden bg-navy-950 text-white [--foco:#FFD700]">
      <style>{MOVIMENTO}</style>
      <Wrap className="grid grid-cols-[minmax(0,1fr)_100px] gap-x-3 pb-8 pt-6 sm:grid-cols-[minmax(0,1fr)_150px] sm:gap-x-6 md:pb-12 md:pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:gap-x-10 lg:pb-14 lg:pt-14">
        <h1 className="col-start-1 row-start-1 self-end font-display text-[clamp(50px,14vw,96px)] font-bold uppercase leading-[0.9] tracking-[0.005em]">
          ADSR Cup <span className="block text-yellow-400 xl:inline">2027</span>
        </h1>

        <p className="relative z-10 col-start-1 row-start-2 mt-3 max-w-[44ch] text-[15px] leading-relaxed text-white/80 sm:text-lg md:mt-5">
          O torneio de futebol de formação do clube volta em junho de 2027: um feriado e dois fins de semana de jogos em São
          Romão, Seia.
        </p>

        {/* Mascote do clube sobre a faixa azul inclinada do cartaz */}
        <div className="relative col-start-2 row-span-2 row-start-1 self-center lg:row-span-4 lg:self-end">
          <span
            aria-hidden="true"
            className="absolute -right-[40vw] left-0 top-[48%] sm:left-[-14%] h-[30%] -skew-x-[14deg] bg-navy-800 shadow-[inset_0_3px_0_rgba(255,255,255,0.1)]"
          />
          <img
            src={cup.mascote}
            alt="A mascote da ADSR Cup, de polegar para cima e com a bola debaixo do braço"
            width={671}
            height={1068}
            className="cup-mascote relative mx-auto h-auto w-full lg:w-[290px]"
          />
        </div>

        <ol
          aria-label="Datas, em junho de 2027"
          className="col-span-2 mt-6 flex flex-wrap items-start gap-x-2.5 gap-y-3 sm:gap-x-4 md:mt-8 lg:col-span-1"
        >
          {cup.dias.map(({ grupo, dias }, i) => (
            <li key={i} className="flex flex-col gap-2">
              <div className="flex gap-1">
                {dias.map(({ semana, dia }) => (
                  <span
                    key={dia}
                    className="flex w-[58px] flex-col items-center rounded-md bg-white/[0.06] pb-2.5 pt-2 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)] sm:w-[76px] xl:w-[88px]"
                  >
                    <span className="text-[11px] font-bold uppercase leading-none tracking-[0.1em] text-yellow-400 sm:text-xs">
                      {semana}
                    </span>
                    <span className="mt-1.5 block overflow-hidden">
                      <span
                        className="cup-numero block font-display text-[34px] font-bold leading-none tabular-nums sm:text-[46px] xl:text-[54px]"
                        style={{ animationDelay: `${0.15 + ordem++ * 0.07}s` }}
                      >
                        {dia}
                      </span>
                    </span>
                  </span>
                ))}
              </div>
              <span className="text-xs text-white/75 sm:text-[13px]">{grupo}</span>
            </li>
          ))}
        </ol>

        <div className="col-span-2 mt-6 flex flex-col gap-2.5 sm:flex-row md:mt-8 lg:col-span-1">
          <Btn onClick={irParaInscricao}>
            Inscrever equipa
            <ArrowRight size={18} aria-hidden="true" />
          </Btn>
          <Btn variant="outline" onClick={() => guardarDatas(cup)}>
            <CalendarPlus size={18} aria-hidden="true" />
            Guardar as datas
          </Btn>
        </div>
      </Wrap>

      <div className="relative border-t border-white/[0.12] bg-navy-900">
        <Wrap className="flex flex-col gap-x-10 gap-y-3.5 py-[18px] md:flex-row md:items-center md:justify-between">
          <Contagem />
          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px]">
            <MapPin size={17} aria-hidden="true" className="flex-none text-yellow-400" />
            <span>{ESTADIO}, São Romão</span>
            <a
              href={COMO_CHEGAR}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded font-semibold text-yellow-400 underline underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400"
            >
              Como chegar
            </a>
          </p>
        </Wrap>
      </div>
    </section>
  );
};
