import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Flag, Trophy } from 'lucide-react';
import { Title } from '../ui/kit';
import { ANCORA } from './Capitulos';
import type { EpocaHistoria, Feito, JogoHistorico } from './dados';
import { useEditavel } from '@/lib/conteudo';
import { caminhoInterno } from '@/lib/caminho';

const FOCO =
  'rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--foco,#032d61)]';

/** Taça amarela para um título, bandeira azul clara para uma presença; o texto ao lado já diz qual é */
const Marca: React.FC<{ tipo: Feito }> = ({ tipo }) => (
  <span
    aria-hidden="true"
    className={`mt-px inline-grid h-[22px] w-[22px] flex-none place-items-center rounded ${
      tipo === 'titulo' ? 'bg-yellow-400 text-navy-950' : 'bg-[#e6ecf7] text-navy-900'
    }`}
  >
    {tipo === 'titulo' ? <Trophy size={13} strokeWidth={2.25} /> : <Flag size={12} strokeWidth={2.25} />}
  </span>
);

/** Resultado de um jogo da Taça, com o traço curto do resto do site */
const Jogo: React.FC<{ j: JogoHistorico }> = ({ j }) => (
  <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 self-start rounded-md bg-white px-3.5 py-2.5 shadow-[inset_0_0_0_1px_#dfe5ef]">
    <span className="text-[12.5px] font-semibold tabular-nums text-mut">{j.data}</span>
    <span className="flex flex-wrap items-center gap-x-2.5 text-[15px] font-semibold">
      ADSR
      <b className="font-display text-xl font-bold leading-none tabular-nums text-navy-900">
        {j.golosAdsr}–{j.golosAdversario}
      </b>
      {j.adversario}
    </span>
  </p>
);

/** Uma época: o ano à esquerda, o título, o texto, as conquistas e o jogo da Taça quando o há */
const Epoca: React.FC<{ e: EpocaHistoria; nivel: 'h4' | 'h5' }> = ({ e, nivel: Nivel }) => (
  <li className="grid gap-x-6 gap-y-2.5 border-t border-[#cfd8e6] py-5 first:border-t-0 sm:grid-cols-[104px_minmax(0,1fr)] md:py-6">
    <p className="font-display text-[22px] font-bold leading-none tabular-nums text-navy-900 sm:text-[26px]">{e.epoca}</p>
    <div className="flex max-w-[62ch] flex-col gap-2.5">
      <Nivel className="flex items-start gap-2.5 text-[17px] font-bold leading-snug">
        {e.tipo && <Marca tipo={e.tipo} />}
        {e.titulo}
      </Nivel>
      {e.texto && <p className="text-[15.5px] leading-relaxed text-mut">{e.texto}</p>}
      {e.conquistas && (
        <ul className="flex flex-col gap-2.5">
          {e.conquistas.map(({ tipo, texto, nota }) => (
            <li key={texto} className="flex items-start gap-2.5 text-[15.5px] leading-relaxed">
              <Marca tipo={tipo} />
              <span className="-mt-px">
                <span className="font-medium">{texto}</span>
                {nota && <span className="block text-mut">{nota}</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
      {e.jogo && <Jogo j={e.jogo} />}
      {e.ligacao && caminhoInterno(e.ligacao.to) && (
        <Link
          to={caminhoInterno(e.ligacao.to)!}
          className={`inline-flex items-center gap-1 self-start text-sm font-semibold text-navy-900 underline-offset-4 hover:underline ${FOCO}`}
        >
          {e.ligacao.rotulo}
          <ChevronRight size={15} aria-hidden="true" />
        </Link>
      )}
    </div>
  </li>
);

/** Uma parte da linha do tempo; nos ecrãs largos o nome fica preso à esquerda enquanto se lê */
const Parte: React.FC<{ id: string; nome: string; periodo: string; className?: string; children: React.ReactNode }> = ({
  id,
  nome,
  periodo,
  className = '',
  children,
}) => (
  <section id={id} className={`grid gap-5 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-14 ${ANCORA} ${className}`}>
    <header className="lg:sticky lg:top-40 lg:self-start">
      <h3 className="font-display text-[26px] font-bold uppercase leading-none text-navy-900 md:text-[30px]">
        {nome}
      </h3>
      <p className="mt-2 text-[14.5px] tabular-nums text-mut">{periodo}</p>
    </header>
    <div>{children}</div>
  </section>
);

// O App só desce até à âncora quando o hash muda; repetir o clique também tem de levar lá
const irParaFormacao = () => document.getElementById('historia-formacao')?.scrollIntoView({ block: 'start' });

/** Capítulo «Linha do tempo»: os seniores por década e a formação por época, como nos PDFs do clube */
export const LinhaDoTempo: React.FC = () => {
  const seniores = useEditavel('clube:seniores');
  const formacao = useEditavel('clube:formacao');
  return (
    <div id="linha-do-tempo" className={`mt-12 md:mt-[72px] ${ANCORA}`}>
      <Title more={{ label: 'Ir para a formação', to: '#historia-formacao', onClick: irParaFormacao }}>Linha do tempo</Title>

      <Parte id="historia-seniores" nome="Seniores" periodo="De 1962 a 2015/16">
        {seniores.map(({ nome, titulo, epocas }) => (
          <div key={nome} className="[&+&]:mt-10 md:[&+&]:mt-12">
            <h4 className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b-[3px] border-navy-900 pb-3">
              <span className="font-display text-xl font-bold uppercase leading-none text-navy-900 md:text-2xl">{nome}</span>
              <span className="sr-only">: </span>
              <span className="text-[15px] font-semibold text-mut">{titulo}</span>
            </h4>
            <ol>
              {epocas.map((e) => (
                <Epoca key={e.epoca} e={e} nivel="h5" />
              ))}
            </ol>
          </div>
        ))}
      </Parte>

      <Parte id="historia-formacao" nome="Formação" periodo="De 2008/09 a 2024/25" className="mt-14 md:mt-20">
        <ol className="border-t-[3px] border-navy-900">
          {formacao.map((e) => (
            <Epoca key={e.epoca} e={e} nivel="h4" />
          ))}
        </ol>
      </Parte>
    </div>
  );
};
