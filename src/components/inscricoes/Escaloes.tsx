import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { Band, Title } from '../ui/kit';
import { epocaCurta } from '../../lib/epoca';
import { EMAIL, MAIL_HREF, TELEFONE, TEL_HREF } from '../contactos/dados';
import { ESCALOES, FOTO_SENIORES, type ChaveEscalao, type Escalao } from '../equipas/dados';
import { FOCO, FOCO_CLARO } from '../equipas/pecas';
import { FOTO_CAPTACOES, FOTO_TRAQUINAS, HORARIO_SECRETARIA, MORADA_COMPLETA } from './dados';

const porChave = (chave: ChaveEscalao) => ESCALOES.find((e) => e.chave === chave) as Escalao;

/** Nome do escalão com a idade (ou a época, nos seniores) em amarelo */
const Nome: React.FC<{ e: Escalao; className: string }> = ({ e, className }) => (
  <b className={`font-display font-bold uppercase leading-none ${className}`}>
    {e.nome} <span className="text-yellow-400">{e.idade ?? epocaCurta()}</span>
  </b>
);

const Foto: React.FC<{ e: Escalao; src: string; className?: string }> = ({ e, src, className = '' }) => {
  const [falhou, setFalhou] = useState(false);
  return (
    <Link
      to={`/equipas/${e.slug}`}
      className={`group relative overflow-hidden rounded-lg bg-navy-900 ${FOCO} ${className}`}
    >
      {!falhou && (
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={() => setFalhou(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
          style={{ objectPosition: 'center 30%' }}
        />
      )}
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-[linear-gradient(0deg,rgba(2,26,60,0.95),rgba(2,26,60,0))] px-4 pb-3.5 pt-8">
        <Nome e={e} className="text-xl" />
        <ArrowRight size={18} aria-hidden="true" className="flex-none" />
      </span>
    </Link>
  );
};

const Mosaico: React.FC<{ chaves: ChaveEscalao[] }> = ({ chaves }) => (
  <ul className="flex flex-col justify-center gap-2.5 rounded-lg bg-navy-800 px-[18px] py-3.5">
    {chaves.map((c) => {
      const e = porChave(c);
      return (
        <li key={c}>
          <Link to={`/equipas/${e.slug}`} className={`flex items-center justify-between gap-2 rounded ${FOCO}`}>
            <Nome e={e} className="text-[17px] sm:text-lg" />
            <ArrowRight size={16} aria-hidden="true" className="flex-none" />
          </Link>
        </li>
      );
    })}
  </ul>
);

/** Os nossos escalões: fotografia dos mais vistos e ligação ao plantel de todos */
export const Escaloes: React.FC = () => (
  <Band tom="deep">
    <Title more={{ label: 'Ver todas as equipas', to: '/equipas' }}>Os nossos escalões</Title>
    <div className="grid auto-rows-[120px] grid-cols-2 gap-3.5 md:auto-rows-[190px] md:grid-cols-[2fr_1fr_1fr]">
      <Foto e={porChave('SENIORES')} src={FOTO_SENIORES} className="col-span-2 row-span-2 md:col-span-1" />
      <Foto e={porChave('BENJAMINS (U10)')} src={FOTO_CAPTACOES} />
      <Foto e={porChave('TRAQUINAS (U8)')} src={FOTO_TRAQUINAS} />
      <Mosaico chaves={['INFANTIS (U12)', 'INICIADOS (U14)']} />
      <Mosaico chaves={['JUVENIS (U16)', 'JUNIORES (U19)']} />
    </div>
  </Band>
);

/** Dúvidas: os contactos da secretaria no fim da página */
export const Duvidas: React.FC = () => {
  const itens = [
    { Icone: Clock, rotulo: 'Secretaria', valor: HORARIO_SECRETARIA },
    { Icone: MapPin, rotulo: 'Morada', valor: MORADA_COMPLETA },
    { Icone: Phone, rotulo: 'Telefone', valor: TELEFONE, href: TEL_HREF },
    { Icone: Mail, rotulo: 'Email', valor: EMAIL, href: MAIL_HREF },
  ];
  return (
    <Band tom="bone" className="!py-11">
      <div className="grid items-center gap-x-12 gap-y-5 lg:grid-cols-[220px_minmax(0,1fr)]">
        <h2 className="font-display text-[clamp(26px,2.6vw,34px)] font-bold uppercase leading-[1.05] text-navy-900">
          Dúvidas sobre a inscrição?
        </h2>
        <ul className="grid gap-x-7 gap-y-[18px] sm:grid-cols-2 xl:grid-cols-4">
          {itens.map(({ Icone, rotulo, valor, href }) => (
            <li key={rotulo} className="flex items-start gap-3">
              <Icone size={18} aria-hidden="true" className="mt-0.5 flex-none text-navy-800" />
              <span className="min-w-0 text-sm">
                <b className="block text-ink">{rotulo}</b>
                {href ? (
                  <a href={href} className={`break-words rounded text-mut underline-offset-2 hover:text-navy-900 hover:underline ${FOCO_CLARO}`}>
                    {valor}
                  </a>
                ) : (
                  <span className="text-mut tabular-nums">{valor}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Band>
  );
};
