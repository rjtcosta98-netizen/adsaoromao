import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Band, Btn } from '../ui/kit';
import { LOGO_URL } from '../../constants';

const BENEFICIOS = ['Entrada gratuita nos jogos em casa', 'Descontos nos parceiros locais', 'Voto direto nas decisões do clube'];
const AREA_SOCIO = 'https://v5.quotagest.pt/portal/db/login';

/*
 * Cartão de sócio no ImageKit: um PNG de 1197×1600 com a frente em cima e o
 * verso em baixo, cada um com 1000×648 sobre fundo transparente. As duas
 * faces saem da mesma imagem: a imagem inteira vai deslocada dentro de uma
 * janela com a proporção da face, por isso só se descarrega uma vez.
 */
const CARTAO = { src: 'https://ik.imagekit.io/elementgroup/ADSR/Cartao%20Socio%20ADSR', largura: 1197, altura: 1600 };
const FACE = { largura: 1000, altura: 648 };
const FRENTE = { x: 99, y: 98 };
const VERSO = { x: 98, y: 855 };

/** Uma face do cartão, recortada do PNG duplo */
const Face: React.FC<{ x: number; y: number; className: string }> = ({ x, y, className }) => (
  <div className={`absolute aspect-[1000/648] overflow-hidden drop-shadow-[0_24px_40px_rgba(0,0,0,0.5)] ${className}`}>
    <img
      src={CARTAO.src}
      alt=""
      loading="lazy"
      decoding="async"
      width={CARTAO.largura}
      height={CARTAO.altura}
      className="absolute h-auto max-w-none"
      style={{
        width: `${(CARTAO.largura / FACE.largura) * 100}%`,
        left: `${(-x / FACE.largura) * 100}%`,
        top: `${(-y / FACE.altura) * 100}%`,
      }}
    />
  </div>
);

/**
 * Convite para ser sócio: o lema do verso do cartão em letra grande e, por
 * baixo, numa linha, o cartão, o convite com as vantagens e as ações
 */
export const Socios: React.FC = () => (
  <Band tom="deep" id="socios" className="overflow-hidden pt-11 xl:pt-[76px]" inner="relative">
    {/*
     * Emblema fantasma no canto, só decoração. A Band põe o espaço de cima na
     * secção e não no Wrap, por isso o topo desconta esse espaço: fica a 14 px
     * do topo da secção no telemóvel e a 24 px em ecrãs largos.
     */}
    <img
      src={LOGO_URL}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      width={343}
      height={340}
      className="pointer-events-none absolute -right-[70px] -top-[30px] h-auto w-[250px] opacity-[0.07] [filter:grayscale(1)_brightness(2.4)] lg:-top-10 lg:right-5 lg:w-[460px] xl:-top-[52px]"
    />

    <figure className="relative">
      {/* A segunda linha mede 8,7 em: o corpo acompanha a largura útil e fica-se pelos 118 px */}
      <blockquote className="font-cup text-[clamp(48px,calc(10.3vw-8px),118px)] font-extrabold uppercase italic leading-[0.9] tracking-[-0.005em]">
        <p>
          <span className="block">Pelo São Romão,</span>
          <span className="block text-yellow-400">tudo tudo tudo, tudo!</span>
        </p>
      </blockquote>
      <figcaption className="mt-[22px] flex items-center gap-2.5 text-[13.5px] text-white/[0.62] before:h-[1.5px] before:w-7 before:bg-white/40 before:content-['']">
        Do verso do cartão de sócio
      </figcaption>
    </figure>

    <div className="relative mt-[30px] grid gap-6 border-t border-white/[0.14] pt-7 md:mt-[46px] md:grid-cols-[270px_minmax(0,1fr)] md:items-center md:gap-x-11 md:gap-y-8 md:pt-10 xl:grid-cols-[270px_minmax(0,1fr)_auto] xl:gap-[52px]">
      <div
        role="img"
        aria-label="Cartão de sócio da AD São Romão, frente e verso"
        className="relative aspect-[350/190] w-full max-w-[350px] md:aspect-auto md:h-[200px] md:w-[270px]"
      >
        <Face {...FRENTE} className="left-0 top-[3.2%] w-[62.9%] -rotate-[8deg] md:top-[6px] md:w-[220px]" />
        <Face {...VERSO} className="left-[33.7%] top-[22.1%] w-[64.6%] rotate-[4deg] md:left-[30px] md:top-[46px] md:w-[240px]" />
      </div>

      <div>
        <h2 className="mb-3 font-display text-[30px] font-bold uppercase leading-none [text-wrap:balance] md:text-[34px]">
          O teu lugar é no São Romão
        </h2>
        <p className="mb-[18px] max-w-[52ch] text-[17px] leading-[1.55] text-white/80">
          Já somos <b className="text-white">469 sócios</b>. Mais do que um adepto, sê o motor do crescimento do clube.
        </p>
        <ul className="flex flex-col gap-2.5 text-[15.5px] md:flex-row md:flex-wrap md:gap-x-6">
          {BENEFICIOS.map((b) => (
            <li key={b} className="flex items-center gap-2.5">
              <Check size={18} strokeWidth={3} aria-hidden="true" className="flex-none text-yellow-400" />
              {b}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-2.5 md:col-start-2 md:flex-row md:flex-wrap md:items-center xl:col-start-auto xl:min-w-[250px] xl:flex-col xl:items-stretch">
        <Btn to="/socios">
          Quero ser sócio
          <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
        </Btn>
        <Btn variant="outline" to="/socios">
          Pedir informações
        </Btn>
        <p className="mt-1.5 max-w-[30ch] text-sm leading-normal text-white/80 md:max-w-none md:basis-full xl:max-w-[30ch] xl:basis-auto">
          Já és sócio?{' '}
          <a
            href={AREA_SOCIO}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded font-bold text-yellow-400 underline-offset-[3px] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--foco,#FFD700)]"
          >
            Entra na tua área
          </a>{' '}
          para consultar as quotas e atualizar os dados.
        </p>
      </div>
    </div>
  </Band>
);
