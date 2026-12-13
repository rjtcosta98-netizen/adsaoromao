import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileText, Mail, MessageCircle, Pause, Play, type LucideIcon } from 'lucide-react';
import { Wrap } from '../ui/kit';
import { EMAIL, TELEFONE } from '../contactos/dados';
import { participantes, totalEquipas } from '../cup/dados';
import { useEditavel } from '../../lib/conteudo';
import type { ClubeCup } from '../../lib/reservas';
import { MAIL_INSCRICAO, WHATSAPP_INSCRICAO } from '../cup/Torneio';
import { iniciais } from '../cup/Clubes';

/*
 * Anúncio da ADSR Cup 2027, «Está de volta». O cartaz é um recorte com alfa
 * (o preto do original ficou transparente), por isso o emblema e a mascote
 * assentam no navy; por trás, quase apagado, o campo na edição de 2026, sem
 * pessoas. Só o que já está confirmado: edição, escalões, datas e inscrições.
 */

const CAMPO = '/images/adsr-cup/campo-2026.webp';
const CARTAZ = {
  pequeno: '/images/adsr-cup/cartaz-2027-recorte-800.webp',
  grande: '/images/adsr-cup/cartaz-2027-recorte-1240.webp',
};

// O formulário fica no fim da página de contactos (Formulario.tsx, «escreve-nos»)
const CANAIS: { Icone: LucideIcon; canal: string; valor: string; href?: string; to?: string }[] = [
  { Icone: MessageCircle, canal: 'WhatsApp', valor: TELEFONE, href: WHATSAPP_INSCRICAO },
  { Icone: Mail, canal: 'Email', valor: EMAIL, href: MAIL_INSCRICAO },
  { Icone: FileText, canal: 'Formulário', valor: 'Página de contactos', to: '/contactos#escreve-nos' },
];

const FOCO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400';

/*
 * O ponto de «Inscrições abertas» pulsa duas vezes quando entra no ecrã (fica
 * abaixo dos 5 s, sem precisar de pausa) e a faixa dos emblemas anda; com
 * preferência por menos movimento fica tudo parado e o botão de pausa sai.
 */
const MOVIMENTO = `
@keyframes anuncio-pulso { from { transform: scale(1); opacity: .6; } to { transform: scale(2.6); opacity: 0; } }
@media (prefers-reduced-motion: no-preference) {
  .anuncio-pulso::after { animation: anuncio-pulso 1.8s cubic-bezier(0.16, 1, 0.3, 1) 2; }
}
`;

/*
 * O lazy do browser não pede as imagens cortadas pela faixa, e os emblemas
 * apareciam em branco ao entrar. Quando a faixa se aproxima do ecrã, passam
 * todos a carregar de uma vez. Serve também para o pulso só arrancar à vista.
 */
function usePerto<T extends Element>(margem: string) {
  const ref = useRef<T>(null);
  const [perto, setPerto] = useState(false);

  useEffect(() => {
    const alvo = ref.current;
    if (!alvo) return;
    const observador = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setPerto(true);
          observador.disconnect();
        }
      },
      { rootMargin: margem },
    );
    observador.observe(alvo);
    return () => observador.disconnect();
  }, [margem]);

  return [ref, perto] as const;
}

/** Emblema do clube; sem logo ou se não carregar, ficam as iniciais, como na lista da página da ADSR Cup */
const Emblema: React.FC<{ logo: string | null; nome: string; decorativo: boolean; perto: boolean }> = ({ logo, nome, decorativo, perto }) => {
  const [falhou, setFalhou] = useState(false);
  if (falhou || !logo)
    return (
      <span
        {...(decorativo ? {} : { role: 'img', 'aria-label': nome })}
        className="grid h-full w-full place-items-center rounded-full bg-[#dfe6f1] text-[11px] font-bold text-navy-900"
      >
        {iniciais(nome)}
      </span>
    );
  return (
    <img
      src={logo}
      alt={decorativo ? '' : nome}
      width={64}
      height={64}
      loading={perto ? 'eager' : 'lazy'}
      onError={() => setFalhou(true)}
      className="h-full w-full object-contain"
    />
  );
};

/** Uma volta da faixa; a cópia só existe para o ciclo não ter costura e fica escondida do leitor de ecrã */
const Volta: React.FC<{ clubes: ClubeCup[]; perto: boolean; copia?: boolean }> = ({ clubes, perto, copia = false }) => (
  <ul
    aria-label={copia ? undefined : 'Clubes que jogaram em 2026'}
    aria-hidden={copia || undefined}
    className={`flex flex-none gap-2.5 pr-2.5 motion-reduce:flex-1 motion-reduce:flex-wrap motion-reduce:pr-0 ${copia ? 'motion-reduce:hidden' : ''}`}
  >
    {clubes.map(({ nome, logo }) => (
      <li key={nome} title={nome} className="relative aspect-square w-[50px] flex-none rounded-md bg-white md:w-[58px]">
        {/* Caixa absoluta: os emblemas altos não esticam a célula */}
        <span className="absolute inset-[13%] flex">
          <Emblema logo={logo} nome={nome} decorativo={copia} perto={perto} />
        </span>
      </li>
    ))}
  </ul>
);

/** Anúncio da ADSR Cup 2027 no início: título, datas, inscrições e os clubes de 2026 a passar */
export const AnuncioCup: React.FC = () => {
  const [faixa, perto] = usePerto<HTMLDivElement>('600px 0px');
  const [inscricoes, aVista] = usePerto<HTMLHeadingElement>('0px 0px -10% 0px');
  const [parada, setParada] = useState(false);
  const cup = useEditavel('cup:2027');
  const dadosClubes = useEditavel('cup:clubes');
  // Os clubes que jogaram em 2026, pela ordem da lista da página da ADSR Cup
  const clubes = participantes(dadosClubes);

  return (
    <section id="adsr-cup" className="relative overflow-hidden bg-navy-950 text-white">
      <style>{MOVIMENTO}</style>

      {/* O campo na edição de 2026, desfocado e em tom navy, esbatido do lado do texto */}
      <img
        src={CAMPO}
        alt=""
        width={898}
        height={1365}
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute inset-x-0 top-0 h-[460px] w-full object-cover object-[center_18%] opacity-[0.22] [mask-image:linear-gradient(180deg,#000_40%,transparent)] lg:inset-y-0 lg:left-auto lg:h-full lg:w-[64%] lg:object-[center_20%] lg:opacity-20 lg:[mask-image:linear-gradient(90deg,transparent,#000_50%)]"
      />

      <Wrap className="relative grid gap-3.5 pb-7 pt-6 lg:grid-cols-[minmax(0,504fr)_minmax(0,620fr)] lg:items-center lg:gap-7 lg:pb-9 lg:pt-14">
        <div className="flex flex-col items-start">
          <h2 className="font-display text-[clamp(44px,13.3vw,80px)] font-bold uppercase leading-[0.92] tracking-[0.005em] lg:text-[clamp(52px,6.25vw,80px)]">
            <span className="sr-only">ADSR Cup 2027. </span>
            <span className="mb-[0.35em] block text-[0.425em] font-semibold leading-none tracking-[0.04em]">Mais um ano,</span>
            <span className="block">
              está de <span className="text-yellow-400">volta.</span>
            </span>
          </h2>

          <p className="mt-3.5 max-w-[44ch] text-[15.5px] leading-[1.5] text-white/[0.84] md:mt-5 md:text-lg md:leading-[1.5]">
            O maior torneio de formação da Serra da Estrela regressa a São Romão para a 5.ª edição, do Sub-8 ao Sub-16. Agora
            com cinco dias de jogos.
          </p>

          <ol aria-label={`Dias de jogo: ${cup.datas}`} className="mt-[22px] flex gap-2 min-[360px]:gap-2.5 md:mt-[26px] md:gap-3.5">
            {cup.dias.map(({ grupo, dias }, i) => {
              const feriado = grupo === 'Feriado';
              return (
                <li key={i} className="flex flex-col gap-2">
                  <div className="flex gap-1">
                    {dias.map(({ semana, dia }) => (
                      <span
                        key={dia}
                        className={`flex w-12 flex-col items-center rounded-md pb-[11px] pt-[9px] min-[360px]:w-14 md:w-20 ${
                          feriado ? 'bg-yellow-400 text-navy-950' : 'bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)]'
                        }`}
                      >
                        <span className={`text-xs font-bold uppercase leading-none tracking-[0.1em] ${feriado ? '' : 'text-yellow-400'}`}>
                          {semana}
                        </span>
                        <span className="mt-1.5 font-display text-[32px] font-bold leading-none tabular-nums md:text-[46px]">{dia}</span>
                      </span>
                    ))}
                  </div>
                  <span className="text-[11.5px] text-white/75 md:text-[13px]">{grupo}</span>
                </li>
              );
            })}
          </ol>

          <Link
            to="/adsr-cup"
            className={`group mt-[22px] inline-flex items-center gap-1.5 whitespace-nowrap rounded text-[15px] font-semibold underline decoration-yellow-400 decoration-[1.5px] underline-offset-[5px] transition-colors hover:decoration-white md:mt-[26px] ${FOCO}`}
          >
            Ver a ADSR Cup
            <ArrowRight
              size={16}
              aria-hidden="true"
              className="text-yellow-400 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
            />
          </Link>
        </div>

        {/* O cartaz leva à página da ADSR Cup com o rato; no teclado e no leitor de ecrã chega a ligação «Ver a ADSR Cup» */}
        <Link to="/adsr-cup" tabIndex={-1} aria-hidden="true" className="group order-first block max-w-[560px] lg:order-none lg:max-w-none">
          <img
            src={CARTAZ.pequeno}
            srcSet={`${CARTAZ.pequeno} 800w, ${CARTAZ.grande} 1240w`}
            sizes="(min-width: 1280px) 620px, (min-width: 1024px) 49vw, (min-width: 768px) 560px, calc(100vw - 40px)"
            alt=""
            width={1240}
            height={749}
            loading="lazy"
            decoding="async"
            className="h-auto w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-safe:group-hover:scale-[1.015]"
          />
        </Link>
      </Wrap>

      <Wrap className="relative">
        <div className="mb-8 grid gap-5 rounded-[10px] bg-navy-900 px-4 pb-4 pt-5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] md:px-6 md:pb-6 lg:mb-11 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-center xl:gap-8 xl:py-[22px] xl:pl-7 xl:pr-6">
          <div>
            <h3
              ref={inscricoes}
              className="flex items-center gap-3 font-display text-[26px] font-bold uppercase leading-none tracking-[0.01em] text-yellow-400 md:text-[30px]"
            >
              <span
                aria-hidden="true"
                className={`${aVista ? 'anuncio-pulso' : ''} relative h-3 w-3 flex-none rounded-full bg-yellow-400 after:absolute after:inset-0 after:rounded-full after:bg-yellow-400 after:content-['']`}
              />
              Inscrições abertas
            </h3>
            <p className="mt-2.5 text-[15px] leading-[1.5] text-white/[0.84] md:text-[15.5px]">
              Do Sub-8 ao Sub-16. Inscreve a tua equipa pelo canal que preferires.
            </p>
          </div>

          <ul className="flex flex-col gap-2.5 lg:grid lg:grid-cols-3 xl:flex xl:flex-row">
            {CANAIS.map(({ Icone, canal, valor, href, to }, i) => {
              const destaque = i === 0;
              const classe = `group flex items-center gap-3 rounded-lg px-4 py-[13px] transition-[background-color,box-shadow] duration-150 xl:min-w-[224px] ${FOCO} ${
                destaque
                  ? 'bg-yellow-400 text-navy-950 hover:bg-yellow-500'
                  : 'bg-white/[0.04] shadow-[inset_0_0_0_1.5px_rgba(255,255,255,0.3)] hover:bg-white/[0.08] hover:shadow-[inset_0_0_0_1.5px_#fff]'
              }`;
              const conteudo = (
                <>
                  <Icone size={22} aria-hidden="true" className={`flex-none ${destaque ? '' : 'text-yellow-400'}`} />
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <b className="font-display text-base font-semibold uppercase leading-none tracking-[0.05em]">{canal}</b>
                    <small className={`text-[13px] leading-[1.2] ${destaque ? 'text-navy-950/[0.78]' : 'text-white/75'}`}>{valor}</small>
                  </span>
                  <ArrowRight size={16} aria-hidden="true" className="flex-none opacity-70" />
                </>
              );
              return (
                <li key={canal}>
                  {to ? (
                    <Link to={to} className={classe}>
                      {conteudo}
                    </Link>
                  ) : (
                    <a href={href} className={classe} {...(href?.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                      {conteudo}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </Wrap>

      <div className="relative border-t border-white/[0.12] bg-navy-900">
        <Wrap className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3.5 pb-5 pt-[18px] motion-reduce:grid-cols-1 md:grid-cols-[200px_minmax(0,1fr)_auto] md:gap-x-7 md:py-5 md:motion-reduce:grid-cols-[200px_minmax(0,1fr)]">
          <p className="text-balance text-[14.5px] leading-[1.45] text-white/[0.82]">
            Em 2026 jogaram cá <b className="text-white">{totalEquipas(dadosClubes.escaloes)} equipas</b> de <b className="text-white">{clubes.length} clubes</b>.
          </p>
          {/* Pausa da faixa, como na de patrocinadores; com movimento reduzido a faixa já está parada */}
          <button
            type="button"
            onClick={() => setParada((p) => !p)}
            aria-controls="faixa-clubes"
            aria-label={parada ? 'Retomar a faixa de clubes' : 'Pausar a faixa de clubes'}
            title={parada ? 'Retomar a faixa' : 'Pausar a faixa'}
            className={`grid h-[34px] w-[34px] place-items-center rounded-full text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.3)] transition-shadow hover:shadow-[inset_0_0_0_1px_#fff] motion-reduce:hidden md:col-start-3 md:row-start-1 ${FOCO}`}
          >
            {parada ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
          </button>
          {/* Duas voltas iguais e o trilho recua meia largura (animate-faixa); pára com o rato por cima e com o botão */}
          <div
            ref={faixa}
            id="faixa-clubes"
            className="col-span-full min-w-0 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent)] motion-reduce:[mask-image:none] md:col-span-1 md:col-start-2 md:row-start-1"
          >
            <div
              className="flex w-max animate-faixa hover:[animation-play-state:paused] motion-reduce:w-auto motion-reduce:animate-none"
              style={{ '--dur': `${clubes.length * 2.8}s`, ...(parada && { animationPlayState: 'paused' }) } as React.CSSProperties}
            >
              <Volta clubes={clubes} perto={perto} />
              <Volta clubes={clubes} perto={perto} copia />
            </div>
          </div>
        </Wrap>
      </div>
    </section>
  );
};
