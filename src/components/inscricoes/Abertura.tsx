import React, { useState } from 'react';
import { ArrowRight, Heart, Phone, ShieldCheck, Trophy } from 'lucide-react';
import { Btn, Wrap } from '../ui/kit';
import { epocaCurta } from '../../lib/epoca';
import { TELEFONE, TEL_HREF } from '../contactos/dados';
import { FOTO_CAPTACOES } from './dados';

const VALORES = [
  { Icone: Trophy, titulo: 'Competição', texto: 'Campeonatos distritais' },
  { Icone: ShieldCheck, titulo: 'Formação', texto: 'Certificada pela FPF' },
  { Icone: Heart, titulo: 'Valores', texto: 'Respeito e ética' },
] as const;

/** Abertura: chamada para a época, os dois caminhos (passos e telefone) e os três argumentos das captações */
export const Abertura: React.FC = () => {
  const [semFoto, setSemFoto] = useState(false);

  return (
    <section className="relative overflow-hidden bg-navy-950 text-white">
      {!semFoto && (
        <>
          {/* Telemóvel: fotografia por cima do texto */}
          <img
            src={FOTO_CAPTACOES}
            alt=""
            onError={() => setSemFoto(true)}
            className="block h-[220px] w-full object-cover md:hidden"
            style={{ objectPosition: 'center 30%' }}
          />
          {/* Ecrã largo: fotografia à direita, a fundir-se com o navy */}
          <img
            src={FOTO_CAPTACOES}
            alt=""
            onError={() => setSemFoto(true)}
            className="absolute inset-y-0 right-0 hidden h-full w-[58%] object-cover md:block"
            style={{ objectPosition: 'center 30%' }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 hidden bg-[linear-gradient(90deg,#021A3C_42%,rgba(2,26,60,0.6)_70%,rgba(2,26,60,0.15))] md:block"
          />
        </>
      )}

      <Wrap className="relative">
        <div className="flex max-w-[760px] flex-col gap-5 pb-10 pt-10 md:pb-[52px] md:pt-16">
          <h1 className="font-display text-[clamp(46px,6.2vw,82px)] font-bold uppercase leading-[0.95]">
            Junta-te à <span className="text-yellow-400">equipa</span>
          </h1>
          <p className="max-w-[50ch] text-lg text-white/80">
            Inscrições abertas para a época {epocaCurta()} em todos os escalões, dos Traquinas aos Seniores. Encontra o
            escalão, preenche a ficha oficial e entrega os documentos na secretaria.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Btn to="/inscricoes#passos">
              Começar inscrição
              <ArrowRight size={18} aria-hidden="true" />
            </Btn>
            <Btn variant="outline" href={TEL_HREF} label={`Ligar para o clube: ${TELEFONE}`}>
              <Phone size={18} aria-hidden="true" />
              {TELEFONE}
            </Btn>
          </div>
        </div>
      </Wrap>

      <div className="relative border-t border-white/[0.12] bg-[rgba(2,26,60,0.78)]">
        <Wrap>
          <ul className="flex flex-col gap-x-10 gap-y-3.5 py-[22px] sm:flex-row sm:flex-wrap">
            {VALORES.map(({ Icone, titulo, texto }) => (
              <li key={titulo} className="flex items-center gap-3">
                <Icone size={22} aria-hidden="true" className="flex-none text-yellow-400" />
                <span>
                  <b className="block font-display text-[15px] font-semibold uppercase leading-tight tracking-[0.04em]">
                    {titulo}
                  </b>
                  <span className="text-[13.5px] text-white/75">{texto}</span>
                </span>
              </li>
            ))}
          </ul>
        </Wrap>
      </div>
    </section>
  );
};
