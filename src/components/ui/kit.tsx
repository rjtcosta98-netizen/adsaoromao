import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { caminhoInterno } from '@/lib/caminho';

/*
 * KIT NOVA ÉPOCA: AD SÃO ROMÃO
 *
 * Peças partilhadas pelas páginas redesenhadas. Quatro superfícies:
 * `deep` (navy-950, abertura das páginas), `navy` (navy-900), `bone`
 * (cinzento-azulado claro) e `white`. O amarelo é superfície (botões,
 * etiquetas, a barra do título); sobre claro, o acento de texto é navy.
 *
 * Os títulos de secção abrem com uma barra amarela de 4×22 px, sem
 * eyebrow por cima. É a assinatura do sistema.
 *
 * O anel de foco é amarelo sobre escuro e navy sobre claro: cada superfície
 * (Band, Card, Chip, Btn claro) define a variável `--foco`.
 */

export type Tom = 'deep' | 'navy' | 'bone' | 'white';

const FUNDO: Record<Tom, string> = {
  deep: 'bg-navy-950 text-white [--foco:#FFD700]',
  navy: 'bg-navy-900 text-white [--foco:#FFD700]',
  bone: 'bg-bone text-ink [--foco:#032d61]',
  white: 'bg-white text-ink [--foco:#032d61]',
};

const FOCO_CLARO = '[--foco:#032d61]';
const FOCO_ESCURO = '[--foco:#FFD700]';

export const escuro = (tom: Tom) => tom === 'deep' || tom === 'navy';

/** Largura de conteúdo única: 1152 px úteis em ecrãs largos */
export const Wrap: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = '', children }) => (
  <div className={`mx-auto w-full max-w-[1280px] px-5 md:px-10 xl:px-16 ${className}`}>{children}</div>
);

interface BandProps {
  tom?: Tom;
  id?: string;
  className?: string;
  /** Classes do contentor interior (Wrap) */
  inner?: string;
  children: React.ReactNode;
}

/** Secção com o ritmo vertical do sistema: 40 px no telemóvel, 64 px a partir de md */
export const Band: React.FC<BandProps> = ({ tom = 'white', id, className = '', inner = '', children }) => (
  <section id={id} className={`py-10 md:py-16 ${FUNDO[tom]} ${className}`}>
    <Wrap className={inner}>{children}</Wrap>
  </section>
);

/** Destino de uma ligação: rota interna (`to`), endereço externo (`href`) ou ação (`onClick`) */
interface Destino {
  to?: string;
  href?: string;
  onClick?: () => void;
}

const FOCO =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--foco,#FFD700)]';

const Alvo: React.FC<Destino & { className: string; children: React.ReactNode; label?: string }> = ({
  to,
  href,
  onClick,
  className,
  children,
  label,
}) => {
  // O `to` pode vir da tabela conteudos: só caminhos do site chegam ao <Link>
  const caminho = caminhoInterno(to);
  if (caminho) return <Link to={caminho} className={className} aria-label={label} onClick={onClick}>{children}</Link>;
  if (href) {
    const externo = /^https?:/.test(href);
    return (
      <a
        href={href}
        className={className}
        aria-label={label}
        onClick={onClick}
        {...(externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
      </a>
    );
  }
  return <button type="button" className={className} aria-label={label} onClick={onClick}>{children}</button>;
};

interface TitleProps {
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  /** Ligação «ver mais» alinhada à direita */
  more?: Destino & { label: string };
  className?: string;
  children: React.ReactNode;
}

/** Título de secção: barra amarela, Oswald em maiúsculas, ligação opcional à direita */
export const Title: React.FC<TitleProps> = ({ as: Tag = 'h2', id, more, className = '', children }) => (
  <div className={`mb-5 flex items-center gap-3 md:mb-7 ${className}`}>
    <span aria-hidden="true" className="h-[22px] w-1 flex-none bg-yellow-400" />
    <Tag id={id} className="font-display text-[23px] font-bold uppercase leading-none md:text-[30px]">
      {children}
    </Tag>
    {more && (
      <Alvo
        to={more.to}
        href={more.href}
        onClick={more.onClick}
        className={`ml-auto flex shrink-0 items-center gap-1.5 rounded font-sans text-[13px] font-semibold opacity-80 transition-opacity hover:opacity-100 ${FOCO}`}
      >
        {more.label}
        <ChevronRight size={15} aria-hidden="true" />
      </Alvo>
    )}
  </div>
);

type Variante = 'yellow' | 'outline' | 'navy';

interface BtnProps extends Destino {
  variant?: Variante;
  /** Superfície por baixo: só muda o botão `outline` */
  tone?: 'dark' | 'light';
  size?: 'md' | 'sm';
  className?: string;
  label?: string;
  children: React.ReactNode;
}

const VARIANTE = {
  yellow: 'bg-yellow-400 text-navy-950 hover:bg-yellow-500',
  navy: 'bg-navy-900 text-white hover:bg-navy-800',
  outlineDark: 'text-white shadow-[inset_0_0_0_1.5px_rgba(255,255,255,0.45)] hover:shadow-[inset_0_0_0_1.5px_#fff]',
  outlineLight: 'text-navy-900 shadow-[inset_0_0_0_1.5px_#032d61] hover:bg-navy-900/5',
};

export const Btn: React.FC<BtnProps> = ({
  variant = 'yellow',
  tone = 'dark',
  size = 'md',
  className = '',
  label,
  children,
  ...destino
}) => {
  const cor = variant === 'outline' ? (tone === 'dark' ? VARIANTE.outlineDark : VARIANTE.outlineLight) : VARIANTE[variant];
  const tamanho = size === 'sm' ? 'px-4 py-[11px]' : 'px-[22px] py-[15px]';
  return (
    <Alvo
      {...destino}
      label={label}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-display text-sm font-semibold uppercase leading-none tracking-[0.06em] transition-colors ${tamanho} ${cor} ${FOCO} ${tone === 'light' ? FOCO_CLARO : ''} ${className}`}
    >
      {children}
    </Alvo>
  );
};

interface ChipProps {
  on?: boolean;
  tone?: 'dark' | 'light';
  onClick?: () => void;
  className?: string;
  children: React.ReactNode;
}

/** Filtro em pílula; o ativo fica amarelo sobre escuro e navy sobre claro */
export const Chip: React.FC<ChipProps> = ({ on = false, tone = 'light', onClick, className = '', children }) => {
  const cor = on
    ? tone === 'dark'
      ? 'bg-yellow-400 text-navy-950'
      : 'bg-navy-900 text-white'
    : tone === 'dark'
      ? 'text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.28)] hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.6)]'
      : 'text-navy-900 shadow-[inset_0_0_0_1px_#cfd8e6] hover:shadow-[inset_0_0_0_1px_#032d61]';
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-[9px] text-[12.5px] font-semibold leading-none transition-colors ${cor} ${FOCO} ${tone === 'dark' ? FOCO_ESCURO : FOCO_CLARO} ${className}`}
    >
      {children}
    </button>
  );
};

/** Etiqueta curta: `yellow` destaca, `navy` classifica, `soft` acompanha */
export const Tag: React.FC<{ variant?: 'yellow' | 'navy' | 'soft'; tone?: 'dark' | 'light'; className?: string; children: React.ReactNode }> = ({
  variant = 'yellow',
  tone = 'light',
  className = '',
  children,
}) => {
  const cor =
    variant === 'yellow'
      ? 'bg-yellow-400 text-navy-950'
      : variant === 'navy'
        ? 'bg-navy-900 text-white'
        : tone === 'dark'
          ? 'bg-white/[0.14] text-white'
          : 'bg-[#e6ecf7] text-navy-900';
  return (
    <span className={`inline-block rounded px-2 py-1.5 text-[10.5px] font-bold uppercase leading-none tracking-[0.08em] ${cor} ${className}`}>
      {children}
    </span>
  );
};

/** Cartão: vidro escuro sobre navy, branco com linha fina sobre claro */
export const Card: React.FC<{ tone?: 'dark' | 'light'; className?: string; children: React.ReactNode }> = ({
  tone = 'light',
  className = '',
  children,
}) => (
  <div
    className={`rounded-lg border ${
      tone === 'dark'
        ? `border-white/[0.12] bg-[#03153a]/[0.58] shadow-[0_22px_70px_rgba(0,0,0,0.35)] backdrop-blur-md ${FOCO_ESCURO}`
        : `border-line bg-white shadow-[0_10px_30px_rgba(3,45,97,0.08)] ${FOCO_CLARO}`
    } ${className}`}
  >
    {children}
  </div>
);
