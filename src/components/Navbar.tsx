import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Building2,
  CalendarDays,
  ChevronDown,
  Facebook,
  Handshake,
  Heart,
  History,
  Home,
  Instagram,
  Landmark,
  Menu,
  MessageCircle,
  Newspaper,
  Phone,
  ShoppingBag,
  Trophy,
  UserPlus,
  Users,
  X,
  Youtube,
  type LucideIcon,
} from 'lucide-react';
import { LOGO_URL } from '../constants';
import { epocaCurta } from '../lib/epoca';
import { MatchBar, ROTA_JOGOS } from './MatchBar';
import { Btn, Wrap } from './ui/kit';

interface NavbarProps {
  activePage: string;
}

interface Entrada {
  nome: string;
  to: string;
  descricao: string;
  icon: LucideIcon;
}

const CLUBE: Entrada[] = [
  { nome: 'História e palmarés', to: '/clube#historia', descricao: 'Desde 10 de outubro de 1962', icon: History },
  { nome: 'Órgãos sociais', to: '/clube#orgaos-sociais', descricao: 'Quem dirige o clube', icon: Landmark },
  { nome: 'Estádio', to: '/clube#estadio', descricao: 'Estádio N.ª S.ª da Conceição', icon: Building2 },
  { nome: 'Patrocinadores', to: '/patrocinadores', descricao: 'Quem apoia o clube e como ser parceiro', icon: Handshake },
  { nome: 'Contactos', to: '/contactos', descricao: 'Secretaria, morada e quem trata de quê', icon: Phone },
];

const FUTEBOL: Entrada[] = [
  { nome: 'Equipas', to: '/equipas', descricao: 'Seniores e os escalões de formação', icon: Users },
  { nome: 'Jogos e classificação', to: ROTA_JOGOS, descricao: 'Calendário, resultados e tabela', icon: CalendarDays },
  { nome: 'ADSR Cup', to: '/adsr-cup', descricao: 'O torneio de formação do clube', icon: Trophy },
  { nome: `Inscrições ${epocaCurta()}`, to: '/inscricoes', descricao: 'Escalão pelo ano de nascimento e documentos', icon: UserPlus },
];

const ADEPTOS = [
  { nome: 'Notícias', to: '/noticias' },
  { nome: 'Galeria', to: '/galeria' },
  { nome: 'Ser sócio', to: '/socios' },
  { nome: 'Loja', to: '/loja' },
];

const SECOES_CLUBE = ['clube', 'patrocinadores', 'contactos'];
const SECOES_FUTEBOL = ['equipas', 'adsr-cup', 'inscricoes'];

export const WHATSAPP_URL = 'https://wa.me/351968966375';

export const REDES = [
  { nome: 'Facebook', href: 'https://facebook.com/adsaoromao', icon: Facebook },
  { nome: 'Instagram', href: 'https://instagram.com/adsaoromao', icon: Instagram },
  { nome: 'YouTube', href: 'https://www.youtube.com/@ADS%C3%83OROM%C3%83O', icon: Youtube },
  { nome: 'TikTok', href: 'https://tiktok.com/@adsromao', icon: null },
] as const;

export const TikTokIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.93a8.2 8.2 0 0 0 4.78 1.52V7.01a4.84 4.84 0 0 1-1.02-.32z" />
  </svg>
);

const FOCO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400';

export const Brand: React.FC = () => (
  <Link to="/" className={`flex shrink-0 items-center gap-3 rounded ${FOCO}`} aria-label="AD São Romão, página inicial">
    <img src={LOGO_URL} alt="" className="h-10 w-10 object-contain lg:h-11 lg:w-11" width={44} height={44} />
    <span>
      <span className="block whitespace-nowrap font-display text-[17px] font-bold uppercase leading-none lg:text-[19px]">
        AD São Romão
      </span>
      <span className="mt-1 block font-display text-[10px] font-bold leading-none tracking-[0.16em] text-yellow-400">
        JUNTOS E FORTES
      </span>
    </span>
  </Link>
);

/** Menu suspenso do desktop: abre ao passar o rato, ao clicar e pelo teclado */
const Suspenso: React.FC<{
  nome: string;
  entradas: Entrada[];
  ativo: boolean;
  aberto: boolean;
  onAbrir: () => void;
  onFechar: () => void;
}> = ({ nome, entradas, ativo, aberto, onAbrir, onFechar }) => {
  const id = `menu-${nome.toLowerCase()}`;
  return (
    <div className="relative" onMouseEnter={onAbrir} onMouseLeave={onFechar}>
      <button
        type="button"
        aria-expanded={aberto}
        aria-controls={id}
        onClick={aberto ? onFechar : onAbrir}
        className={`flex items-center gap-1 rounded py-2 uppercase transition-colors ${ativo ? 'text-yellow-400' : 'text-white/90 hover:text-white'} ${FOCO}`}
      >
        {nome}
        <ChevronDown size={15} aria-hidden="true" className={`transition-transform ${aberto ? 'rotate-180' : ''}`} />
      </button>
      {aberto && (
        <div id={id} className="absolute left-1/2 top-full z-[70] w-[430px] -translate-x-1/2 pt-3">
          <ul className="flex flex-col rounded-[10px] bg-white p-2.5 normal-case tracking-normal shadow-[0_24px_60px_rgba(1,11,28,0.45)]">
            {entradas.map(({ nome: titulo, to, descricao, icon: Icon }) => (
              <li key={to}>
                <Link
                  to={to}
                  onClick={onFechar}
                  className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-3.5 rounded-lg px-3 py-[11px] transition-colors hover:bg-[#eef2f9] focus-visible:bg-[#eef2f9] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-navy-900"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#e9eef8] text-navy-900">
                    <Icon size={19} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-display text-base font-semibold uppercase leading-tight text-navy-900">
                      {titulo}
                    </span>
                    <span className="block font-sans text-[13px] text-mut">{descricao}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

const GrupoMovel: React.FC<{ titulo: string; entradas: Pick<Entrada, 'nome' | 'to'>[]; onIr: () => void }> = ({ titulo, entradas, onIr }) => (
  <div>
    <h2 className="mb-1.5 font-display text-xs font-semibold uppercase leading-none tracking-[0.14em] text-yellow-400">
      {titulo}
    </h2>
    <ul>
      {entradas.map(({ nome, to }) => (
        <li key={to}>
          <Link
            to={to}
            onClick={onIr}
            className={`block border-b border-white/10 py-3 font-display text-xl font-medium uppercase leading-none text-white ${FOCO}`}
          >
            {nome}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

export const Navbar: React.FC<NavbarProps> = ({ activePage }) => {
  const [suspenso, setSuspenso] = useState<'clube' | 'futebol' | null>(null);
  const [menuAberto, setMenuAberto] = useState(false);
  const [topoMenu, setTopoMenu] = useState(64);
  const location = useLocation();
  const navRef = useRef<HTMLElement>(null);

  // Qualquer navegação fecha os menus.
  useEffect(() => {
    setSuspenso(null);
    setMenuAberto(false);
  }, [location.pathname, location.hash]);

  // Escape fecha; um clique fora fecha o suspenso.
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSuspenso(null);
        setMenuAberto(false);
      }
    };
    const clique = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setSuspenso(null);
    };
    document.addEventListener('keydown', tecla);
    document.addEventListener('mousedown', clique);
    return () => {
      document.removeEventListener('keydown', tecla);
      document.removeEventListener('mousedown', clique);
    };
  }, []);

  // Com o menu móvel aberto, a página por trás não rola.
  useEffect(() => {
    document.body.style.overflow = menuAberto ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuAberto]);

  // O menu móvel começa onde acaba a nav, que fica 42 px mais abaixo quando a faixa do jogo está à vista.
  const alternarMenu = () => {
    if (!menuAberto && navRef.current) setTopoMenu(navRef.current.getBoundingClientRect().bottom);
    setMenuAberto((v) => !v);
  };

  const ligacao = (ativo: boolean) =>
    `rounded py-2 uppercase transition-colors ${ativo ? 'text-yellow-400' : 'text-white/90 hover:text-white'} ${FOCO}`;

  const abas = [
    { nome: 'Início', to: '/', icon: Home, ativo: activePage === 'home' },
    { nome: 'Jogos', to: ROTA_JOGOS, icon: CalendarDays, ativo: activePage === 'equipas' },
    { nome: 'Notícias', to: '/noticias', icon: Newspaper, ativo: activePage === 'noticias' },
    { nome: 'Sócio', to: '/socios', icon: Heart, ativo: activePage === 'socios' },
  ];

  return (
    <>
      <MatchBar />

      <nav ref={navRef} aria-label="Principal" className="sticky top-0 z-[60] border-b border-white/[0.08] bg-navy-900 text-white">
        <Wrap className="flex h-16 items-center gap-7 lg:h-[76px]">
          <Brand />

          <div className="ml-auto hidden items-center gap-[26px] font-display text-[14.5px] font-medium leading-none tracking-[0.05em] lg:flex">
            <Suspenso
              nome="Clube"
              entradas={CLUBE}
              ativo={SECOES_CLUBE.includes(activePage)}
              aberto={suspenso === 'clube'}
              onAbrir={() => setSuspenso('clube')}
              onFechar={() => setSuspenso(null)}
            />
            <Suspenso
              nome="Futebol"
              entradas={FUTEBOL}
              ativo={SECOES_FUTEBOL.includes(activePage)}
              aberto={suspenso === 'futebol'}
              onAbrir={() => setSuspenso('futebol')}
              onFechar={() => setSuspenso(null)}
            />
            <Link to="/noticias" className={ligacao(activePage === 'noticias')}>Notícias</Link>
            <Link to="/galeria" className={ligacao(activePage === 'galeria')}>Galeria</Link>
            <Link to="/socios" className={ligacao(activePage === 'socios')}>Sócios</Link>
          </div>

          <div className="hidden items-center gap-2.5 lg:flex">
            <Btn to="/loja" variant="outline" size="sm">
              <ShoppingBag size={16} aria-hidden="true" />
              Loja
            </Btn>
            <Btn to="/socios" size="sm">Ser sócio</Btn>
          </div>

          <div className="ml-auto flex items-center gap-1 lg:hidden">
            <Link to="/loja" aria-label="Loja" className={`grid h-11 w-11 place-items-center rounded ${FOCO}`}>
              <ShoppingBag size={22} aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={alternarMenu}
              aria-expanded={menuAberto}
              aria-controls="menu-movel"
              aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
              className={`grid h-11 w-11 place-items-center rounded ${FOCO}`}
            >
              {menuAberto ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
            </button>
          </div>
        </Wrap>
      </nav>

      {menuAberto && (
        <div
          id="menu-movel"
          style={{ top: topoMenu }}
          className="fixed inset-x-0 bottom-[68px] z-[55] overflow-y-auto bg-navy-900 text-white lg:hidden"
        >
          <div className="flex flex-col gap-7 px-5 pb-8 pt-6">
            <GrupoMovel titulo="Clube" entradas={CLUBE} onIr={() => setMenuAberto(false)} />
            <GrupoMovel titulo="Futebol" entradas={FUTEBOL} onIr={() => setMenuAberto(false)} />
            <GrupoMovel titulo="Adeptos" entradas={ADEPTOS} onIr={() => setMenuAberto(false)} />

            <div className="flex flex-col gap-4 border-t border-white/[0.14] pt-6">
              <Btn href={WHATSAPP_URL} variant="outline">
                <MessageCircle size={17} aria-hidden="true" />
                Falar no WhatsApp
              </Btn>
              <div className="flex gap-2.5">
                {REDES.map(({ nome, href, icon: Icon }) => (
                  <a
                    key={nome}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={nome}
                    className={`grid h-11 w-11 place-items-center rounded-md bg-white/[0.09] ${FOCO}`}
                  >
                    {Icon ? <Icon size={18} aria-hidden="true" /> : <TikTokIcon />}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="Atalhos"
        className="fixed inset-x-0 bottom-0 z-[60] flex h-[68px] items-stretch justify-around border-t border-white/[0.14] bg-navy-900 pb-1 shadow-[0_-10px_30px_rgba(1,11,28,0.35)] lg:hidden"
      >
        {abas.map(({ nome, to, icon: Icon, ativo }) => (
          <Link
            key={nome}
            to={to}
            onClick={() => setMenuAberto(false)}
            aria-current={ativo ? 'page' : undefined}
            className={`flex flex-1 flex-col items-center justify-center gap-[5px] text-[11px] font-semibold leading-none ${ativo && !menuAberto ? 'text-yellow-400' : 'text-white/[0.78]'} ${FOCO}`}
          >
            <Icon size={22} aria-hidden="true" />
            {nome}
          </Link>
        ))}
        <button
          type="button"
          onClick={alternarMenu}
          aria-expanded={menuAberto}
          aria-controls="menu-movel"
          className={`flex flex-1 flex-col items-center justify-center gap-[5px] text-[11px] font-semibold leading-none ${menuAberto ? 'text-yellow-400' : 'text-white/[0.78]'} ${FOCO}`}
        >
          {menuAberto ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          Menu
        </button>
      </nav>
    </>
  );
};
