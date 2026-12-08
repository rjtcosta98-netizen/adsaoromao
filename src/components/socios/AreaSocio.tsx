import React from 'react';
import { Check, ExternalLink } from 'lucide-react';
import { Btn, Card, Wrap } from '../ui/kit';
import { QUOTAGEST_PORTAL } from './dados';

const NO_PORTAL = ['Cartão de sócio digital', 'Consulta das tuas quotas', 'Benefícios e parceiros', 'Atualizar os teus dados'];

/** Área de sócio: o rodapé e o botão «Já sou sócio» apontam para aqui */
export const AreaSocio: React.FC = () => (
  <section id="area-de-socio" className="bg-navy-900 py-10 text-white md:py-14">
    <Wrap className="grid items-center gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-4">
        <h2 className="font-display text-[clamp(30px,3.4vw,44px)] font-bold uppercase leading-none">
          Já és sócio? A tua casa <span className="text-yellow-400">digital</span>
        </h2>
        <p className="max-w-[52ch] leading-relaxed text-white/[0.74]">
          Cartão de sócio, quotas e benefícios no portal seguro do clube. Para tua segurança, o login é feito na
          plataforma certificada QuotaGest.
        </p>
        <ul className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
          {NO_PORTAL.map((item) => (
            <li key={item} className="flex items-center gap-2.5 text-[15px]">
              <Check size={17} className="flex-none text-yellow-400" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <Card tone="dark" className="flex flex-col gap-4 p-[22px] md:p-[26px]">
        <Btn href={QUOTAGEST_PORTAL} className="w-full">
          Entrar na área de sócio
          <ExternalLink size={16} aria-hidden="true" />
        </Btn>
        <p className="flex flex-wrap items-center justify-between gap-2 text-sm text-white/[0.74]">
          Esqueceste-te dos dados?
          <a
            href={QUOTAGEST_PORTAL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded font-bold text-yellow-400 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400"
          >
            Recuperar senha
          </a>
        </p>
      </Card>
    </Wrap>
  </section>
);
