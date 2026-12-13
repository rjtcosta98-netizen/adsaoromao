import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Pause, Play } from 'lucide-react';
import { FOCO_CLARO, dominio } from './patrocinadores/dados';
import { LogoMarca, type Medidas } from './patrocinadores/logos';
import { useParceiros } from './patrocinadores/parceiros';
import { Btn, Title, Wrap } from './ui/kit';

/** Níveis que passam na faixa, pela ordem do rodapé; o principal fica parado à esquerda */
const NIVEIS = [
  { categoria: 'Parceiro Gold', rotulo: 'Parceiro gold' },
  { categoria: 'Patrocinador Técnico', rotulo: 'Patrocinador técnico' },
  { categoria: 'Parceiro Silver', rotulo: 'Parceiros silver' },
  { categoria: 'Apoio Local', rotulo: 'Apoio local' },
];

/** O principal, os níveis da faixa e os sítios das marcas, os mesmos da página de patrocinadores */
const useNiveis = () => {
  const { sponsors, daEpoca, apoiosLocais } = useParceiros();
  return {
    principal: sponsors.find((s) => s.category === 'Sponsor Principal'),
    grupos: NIVEIS.map(({ categoria, rotulo }) => ({
      rotulo,
      marcas: sponsors.filter((s) => s.category === categoria),
    })).filter((g) => g.marcas.length > 0),
    sitios: new Map([...daEpoca, ...apoiosLocais].map((m) => [m.nome, m.sitio])),
  };
};

/** Área ótica, altura e largura máximas: telemóvel e a partir de md */
const PEQUENO: Medidas = [3400, 48, 140];
const GRANDE: Medidas = [5200, 60, 170];

/** Uma volta da faixa: os níveis por ordem e, no fim, o convite. A cópia só existe para o ciclo não ter costura */
const Volta: React.FC<{ reduzido: boolean; copia?: boolean }> = ({ reduzido, copia = false }) => {
  const { grupos, sitios } = useNiveis();
  const foco = copia ? { tabIndex: -1 } : {};
  return (
    <ul
      aria-label={copia ? undefined : 'Parceiros e apoios locais'}
      aria-hidden={copia || undefined}
      className={
        reduzido
          ? 'flex flex-wrap items-start gap-x-8 gap-y-5 md:gap-x-14 md:gap-y-[22px]'
          : 'flex flex-none items-start gap-10 pr-10 md:gap-14 md:pr-14'
      }
    >
      {grupos.map(({ rotulo, marcas }) => (
        <li key={rotulo} className="flex flex-col gap-2.5">
          <span className="order-last whitespace-nowrap border-t border-line pt-2 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-mut">
            {rotulo}
          </span>
          <div
            className={`flex items-center ${
              reduzido ? 'min-h-[60px] flex-wrap gap-x-6 gap-y-3.5 md:min-h-[72px] md:gap-x-10' : 'h-[60px] gap-7 md:h-[72px] md:gap-10'
            }`}
          >
            {marcas.map((s) => {
              const sitio = sitios.get(s.name);
              return sitio ? (
                <a
                  key={s.name}
                  href={sitio}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={dominio(sitio)}
                  className={`group/logo flex flex-none items-center rounded ${FOCO_CLARO}`}
                  {...foco}
                >
                  <LogoMarca nome={s.name} imageUrl={s.imageUrl} pequeno={PEQUENO} grande={GRANDE} />
                </a>
              ) : (
                <span key={s.name} className="flex flex-none items-center">
                  <LogoMarca nome={s.name} imageUrl={s.imageUrl} pequeno={PEQUENO} grande={GRANDE} />
                </span>
              );
            })}
          </div>
        </li>
      ))}
      <li>
        <Link
          to="/patrocinadores"
          className={`flex h-[60px] flex-col justify-center gap-1 whitespace-nowrap rounded-lg border-[1.5px] border-dashed border-[#9fb0cb] px-3.5 transition-colors hover:border-navy-900 md:h-[72px] md:px-[18px] ${FOCO_CLARO}`}
          {...foco}
        >
          <b className="font-display text-sm font-semibold uppercase leading-[1.1] text-navy-900 md:text-[15px]">
            Queres ver a tua marca aqui?
          </b>
          <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-mut">
            Torna-te parceiro
            <ChevronRight size={13} aria-hidden="true" />
          </span>
        </Link>
      </li>
    </ul>
  );
};

/** Velocidade da faixa em px por segundo, igual em todas as larguras */
const VELOCIDADE = 30;
const ESBATIDO = 'linear-gradient(90deg, transparent, #000 var(--fade), #000 calc(100% - var(--fade)), transparent)';

/*
 * Faixa contínua: duas voltas iguais e o trilho recua meia largura, por isso o
 * fim encaixa no início. Pára com o rato por cima, com o botão de pausa e com o
 * foco do teclado; aí deixa de andar e passa a deslizar, para o foco ficar à vista.
 */
const Faixa: React.FC<{ parada: boolean; reduzido: boolean }> = ({ parada, reduzido }) => {
  const trilho = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tr = trilho.current;
    const volta = tr?.firstElementChild as HTMLElement | null | undefined;
    if (reduzido || !tr || !volta) return;
    const medir = () => tr.style.setProperty('--dur', `${(volta.offsetWidth / VELOCIDADE).toFixed(1)}s`);
    const ro = new ResizeObserver(medir);
    ro.observe(volta);
    return () => ro.disconnect();
  }, [reduzido]);

  // Movimento reduzido: uma só volta, parada, em linhas
  if (reduzido) {
    return (
      <div id="faixa-patrocinadores" className="min-w-0 md:pl-8">
        <Volta reduzido />
      </div>
    );
  }

  return (
    <div className="group/faixa min-w-0 max-md:-mx-5">
      <div
        id="faixa-patrocinadores"
        onFocus={(e) => {
          // Um item meio tapado na borda não desliza sozinho: o foco do teclado fica todo à vista
          if (e.target.matches(':focus-visible')) e.target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }}
        onBlur={(e) => {
          // O deslize do foco não pode ficar quando a faixa volta a andar
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) e.currentTarget.scrollLeft = 0;
        }}
        className="scroll-px-7 overflow-hidden py-1.5 [--fade:28px] [scrollbar-width:none] group-has-[:focus-visible]/faixa:overflow-x-auto md:scroll-px-14 md:[--fade:56px] [&::-webkit-scrollbar]:hidden"
        style={{ maskImage: ESBATIDO, WebkitMaskImage: ESBATIDO }}
      >
        <div
          ref={trilho}
          className="flex w-max animate-faixa group-hover/faixa:[animation-play-state:paused] group-has-[:focus-visible]/faixa:animate-none"
          style={parada ? { animationPlayState: 'paused' } : undefined}
        >
          <Volta reduzido={false} />
          <Volta reduzido={false} copia />
        </div>
      </div>
    </div>
  );
};

const useMovimentoReduzido = () => {
  const [reduzido, setReduzido] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mudar = () => setReduzido(mq.matches);
    mq.addEventListener('change', mudar);
    return () => mq.removeEventListener('change', mudar);
  }, []);
  return reduzido;
};

/** Patrocinadores por nível, em todas as páginas exceto a dos próprios patrocinadores */
export const QuemApoia: React.FC = () => {
  const reduzido = useMovimentoReduzido();
  const [parada, setParada] = useState(false);
  const { principal: patrocinador, sitios } = useNiveis();
  const sitio = patrocinador && sitios.get(patrocinador.name);

  const principal = patrocinador && (
    <>
      <span className="grid h-[100px] place-items-center rounded-lg transition-transform duration-[250ms] ease-[cubic-bezier(.2,.8,.2,1)] group-hover/principal:-translate-y-0.5 motion-reduce:transition-none md:h-[104px]">
        <img
          src={patrocinador.imageUrl}
          alt={patrocinador.name}
          width={232}
          height={60}
          loading="lazy"
          decoding="async"
          className="h-[65px] w-[252px] max-w-[88%] object-contain md:h-[60px] md:w-[232px]"
        />
      </span>
      <span className="flex items-baseline justify-between gap-2 text-[12.5px] text-mut">
        <b className="font-semibold text-navy-900">Patrocinador principal</b>
        {sitio && <span>{dominio(sitio)}</span>}
      </span>
    </>
  );
  const colunaPrincipal = 'group/principal flex flex-col gap-2.5 rounded md:border-r md:border-line md:pr-8';

  return (
    <section aria-labelledby="quem-apoia" className="border-t border-[#e3e8f0] bg-white py-10 text-ink [--foco:#032d61] md:py-12">
      <Wrap>
        <div className="mb-6 flex items-center gap-[18px] md:mb-8">
          <Title
            id="quem-apoia"
            more={{ label: 'Torna-te parceiro da ADSR', to: '/patrocinadores' }}
            className="!mb-0 min-w-0 flex-1 max-md:[&>a]:hidden"
          >
            Quem apoia a ADSR
          </Title>
          {!reduzido && (
            <button
              type="button"
              onClick={() => setParada((p) => !p)}
              aria-controls="faixa-patrocinadores"
              aria-label={parada ? 'Retomar a faixa de patrocinadores' : 'Pausar a faixa de patrocinadores'}
              title={parada ? 'Retomar a faixa' : 'Pausar a faixa'}
              className={`grid h-[34px] w-[34px] flex-none place-items-center rounded-full text-navy-900 shadow-[inset_0_0_0_1px_rgba(2,26,60,0.22)] transition-shadow hover:shadow-[inset_0_0_0_1px_#032d61] ${FOCO_CLARO}`}
            >
              {parada ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
            </button>
          )}
        </div>

        <div className={`grid gap-y-[26px] md:items-center ${principal ? 'md:grid-cols-[296px_minmax(0,1fr)]' : ''}`}>
          {principal &&
            (sitio ? (
              <a href={sitio} target="_blank" rel="noopener noreferrer" className={`${colunaPrincipal} ${FOCO_CLARO}`}>
                {principal}
              </a>
            ) : (
              <div className={colunaPrincipal}>{principal}</div>
            ))}
          <Faixa parada={parada} reduzido={reduzido} />
        </div>

        {/* Com movimento reduzido o convite já fica à vista no fim da lista */}
        {!reduzido && (
          <Btn to="/patrocinadores" variant="outline" tone="light" className="mt-7 w-full md:hidden">
            Torna-te parceiro da ADSR
          </Btn>
        )}
      </Wrap>
    </section>
  );
};
