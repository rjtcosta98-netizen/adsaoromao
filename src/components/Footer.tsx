import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { EVENTO_COOKIES } from './CookieConsent';
import { epocaCurta } from '../lib/epoca';
import { ROTA_JOGOS } from './MatchBar';
import { Brand, REDES, TikTokIcon, WHATSAPP_URL } from './Navbar';
import { QuemApoia } from './QuemApoia';
import { Btn, Wrap } from './ui/kit';

const COLUNAS = [
  {
    titulo: 'Clube',
    ligacoes: [
      { nome: 'História e palmarés', to: '/clube#historia' },
      { nome: 'Órgãos sociais', to: '/clube#orgaos-sociais' },
      { nome: 'Estádio', to: '/clube#estadio' },
      { nome: 'Notícias', to: '/noticias' },
      { nome: 'Galeria', to: '/galeria' },
    ],
  },
  {
    titulo: 'Futebol',
    ligacoes: [
      { nome: 'Seniores', to: '/equipas/seniores' },
      { nome: 'Escalões de formação', to: '/equipas' },
      { nome: 'Jogos e classificação', to: ROTA_JOGOS },
      { nome: 'ADSR Cup', to: '/adsr-cup' },
      { nome: `Inscrições ${epocaCurta()}`, to: '/inscricoes' },
    ],
  },
  {
    titulo: 'Adeptos',
    ligacoes: [
      { nome: 'Ser sócio', to: '/socios' },
      { nome: 'Área de sócio', to: '/socios#area-de-socio' },
      { nome: 'Loja', to: '/loja' },
      { nome: 'Patrocinadores', to: '/patrocinadores' },
    ],
  },
];

const CONTACTOS = [
  { icon: MapPin, linha: 'Praça de São Pedro, Nº1 A', nota: '6270-287 São Romão', href: undefined },
  { icon: Phone, linha: '968 966 375', nota: 'Secretaria', href: 'tel:+351968966375' },
  { icon: Mail, linha: 'geral@adsaoromao.pt', nota: 'Assuntos gerais', href: 'mailto:geral@adsaoromao.pt' },
  { icon: Clock, linha: 'Seg a sex, 18h às 20h', nota: 'Sábado, 10h às 12h30', href: undefined },
];

const SELOS = [
  {
    nome: 'Entidade Formadora 3 estrelas',
    entidade: 'FPF',
    imagem: 'https://ik.imagekit.io/elementgroup/ADSR/Entidade%20Formadora%203%20Estrelas.png',
  },
  {
    nome: 'Bandeira da Ética',
    entidade: 'IPDJ',
    imagem: 'https://ik.imagekit.io/elementgroup/ADSR/Bandeira%20da%20E%CC%81tica.png',
  },
];

const FOCO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400';

export const Footer: React.FC = () => {
  const { pathname } = useLocation();

  return (
    <>
      {pathname !== '/patrocinadores' && <QuemApoia />}

      <footer className="bg-navy-900 pb-[30px] pt-14 text-white">
        <Wrap>
          <div className="grid gap-x-7 gap-y-10 sm:grid-cols-3 lg:grid-cols-[1.35fr_1fr_1fr_1fr_1.35fr]">
            <div className="flex flex-col gap-[18px] sm:col-span-3 lg:col-span-1">
              <Brand />
              <p className="max-w-[34ch] text-sm leading-relaxed text-white/[0.74]">
                O coração da Serra da Estrela bate aqui. Desde 1962, a formar campeões e cidadãos.
              </p>
              <div className="flex gap-2.5">
                {REDES.map(({ nome, href, icon: Icon }) => (
                  <a
                    key={nome}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={nome}
                    className={`grid h-10 w-10 place-items-center rounded-md bg-white/[0.09] transition-colors hover:bg-white/[0.16] ${FOCO}`}
                  >
                    {Icon ? <Icon size={18} aria-hidden="true" /> : <TikTokIcon />}
                  </a>
                ))}
              </div>
            </div>

            {COLUNAS.map(({ titulo, ligacoes }) => (
              <nav key={titulo} aria-label={titulo}>
                <h3 className="mb-4 font-display text-base font-bold uppercase leading-none tracking-[0.06em] text-yellow-400">
                  {titulo}
                </h3>
                <ul className="flex flex-col gap-[11px] text-[14.5px]">
                  {ligacoes.map(({ nome, to }) => (
                    <li key={to}>
                      <Link to={to} className={`rounded text-white/[0.84] transition-colors hover:text-white ${FOCO}`}>
                        {nome}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            <div className="sm:col-span-3 lg:col-span-1">
              <h3 className="mb-4 font-display text-base font-bold uppercase leading-none tracking-[0.06em] text-yellow-400">
                Contactos
              </h3>
              <ul className="flex flex-col gap-[13px] text-sm">
                {CONTACTOS.map(({ icon: Icon, linha, nota, href }) => (
                  <li key={linha} className="flex items-start gap-[11px]">
                    <Icon size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-yellow-400" />
                    <span>
                      {href ? (
                        <a href={href} className={`block rounded font-medium text-white hover:underline ${FOCO}`}>{linha}</a>
                      ) : (
                        <span className="block font-medium text-white">{linha}</span>
                      )}
                      <span className="block text-[12.5px] text-white/[0.66]">{nota}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-4 border-y border-white/[0.12] py-5 md:flex-row md:items-center">
            <ul className="flex flex-col gap-x-[26px] gap-y-2.5 text-[13.5px] text-white/[0.88] sm:flex-row sm:flex-wrap">
              {SELOS.map(({ nome, entidade, imagem }) => (
                <li key={nome} className="flex items-center gap-2.5">
                  <img src={imagem} alt="" loading="lazy" className="h-9 w-9 rounded bg-white object-contain p-0.5" />
                  <span>
                    <b className="font-semibold">{nome}</b> · {entidade}
                  </span>
                </li>
              ))}
            </ul>
            <Btn href={WHATSAPP_URL} variant="outline" size="sm" className="self-start md:self-auto">
              <MessageCircle size={16} aria-hidden="true" />
              Falar no WhatsApp
            </Btn>
          </div>

          <div className="mt-[22px] flex flex-col justify-between gap-x-6 gap-y-3 text-[13px] text-white/[0.62] lg:flex-row lg:items-center">
            <span>© {new Date().getFullYear()} Associação Desportiva de São Romão</span>
            <span className="flex flex-wrap gap-x-4 gap-y-1.5">
              <Link to="/privacidade" className={`rounded hover:text-white ${FOCO}`}>Privacidade</Link>
              <Link to="/termos" className={`rounded hover:text-white ${FOCO}`}>Termos</Link>
              <Link to="/cookies" className={`rounded hover:text-white ${FOCO}`}>Cookies</Link>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event(EVENTO_COOKIES))}
                className={`rounded hover:text-white ${FOCO}`}
              >
                Preferências de cookies
              </button>
              <a
                href="https://www.livroreclamacoes.pt"
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-1 rounded font-semibold text-yellow-400 hover:underline ${FOCO}`}
              >
                Livro de Reclamações
                <ChevronRight size={13} aria-hidden="true" />
              </a>
            </span>
            <a
              href="https://elementgroup.pt"
              target="_blank"
              rel="noopener noreferrer"
              className={`rounded hover:text-white ${FOCO}`}
            >
              Site por Element Group
            </a>
          </div>
        </Wrap>
      </footer>
    </>
  );
};
