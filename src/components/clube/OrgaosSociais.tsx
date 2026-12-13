import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { Band, Card, Title } from '../ui/kit';
import { ANCORA } from './Capitulos';
import type { Orgao } from './dados';
import { useEditavel } from '@/lib/conteudo';

const CELULA = 'border-b border-[#e2e8f1] px-2 py-2.5 sm:px-3.5 sm:py-3';

// Cabeça e ombros a 336 px (densidade 3 para 112 px), já sobre o amarelo do clube
const FOTO_PRESIDENTE = '/images/clube/presidente.webp';

// Iniciais do primeiro e do último nome
const iniciais = (nome: string) => {
  const partes = nome.split(' ');
  return `${partes[0][0]}${partes[partes.length - 1][0]}`;
};

const Tabela: React.FC<{ orgao: Orgao }> = ({ orgao }) => {
  const id = `orgao-${orgao.nome.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <Card className="px-4 pb-2 pt-[18px] sm:px-[22px]">
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 id={id} className="font-display text-[22px] font-bold uppercase leading-none text-navy-900">
          {orgao.nome}
        </h3>
        <p className="text-[13px] text-mut">{orgao.funcao}</p>
      </div>
      <table aria-labelledby={id} className="w-full border-collapse text-sm tabular-nums">
        <thead>
          <tr className="whitespace-nowrap text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-mut">
            <th scope="col" className={CELULA}>Cargo</th>
            <th scope="col" className={CELULA}>Nome</th>
            <th scope="col" className={`${CELULA} text-right`}>Sócio n.º</th>
          </tr>
        </thead>
        <tbody>
          {orgao.membros.map(({ cargo, nome, socio }) => (
            <tr key={nome}>
              <td className={`${CELULA} w-[31%] text-[13px] text-mut`}>{cargo}</td>
              <td className={`${CELULA} font-semibold`}>{nome}</td>
              <td className={`${CELULA} text-right`}>{socio}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
};

/** Capítulo «Órgãos sociais»: o presidente em destaque e cada órgão na sua tabela */
export const OrgaosSociais: React.FC = () => {
  const { mandato, presidente, orgaos } = useEditavel('clube:orgaos');
  const [direcao, ...outros] = orgaos;
  const [semFoto, setSemFoto] = useState(false);
  return (
    <Band tom="bone" id="orgaos-sociais" className={ANCORA}>
      <Title>Órgãos sociais {mandato}</Title>
      <div className="grid items-start gap-7 lg:grid-cols-[340px_minmax(0,1fr)]">
        <Card className="flex flex-col items-start gap-4 p-[26px]">
          {semFoto ? (
            <span
              aria-hidden="true"
              className="grid size-[112px] place-items-center rounded-full bg-navy-900 font-display text-[40px] font-bold text-yellow-400"
            >
              {iniciais(presidente.nome)}
            </span>
          ) : (
            // Decorativa: o nome e o cargo vêm logo abaixo, não se leem duas vezes
            <img
              src={FOTO_PRESIDENTE}
              alt=""
              width={112}
              height={112}
              loading="lazy"
              onError={() => setSemFoto(true)}
              className="size-[112px] rounded-full bg-yellow-400"
            />
          )}
          <div>
            <p className="font-display text-[28px] font-bold uppercase leading-[1.05] text-navy-900">{presidente.nome}</p>
            <p className="mt-2 text-mut">
              {presidente.cargo} · <span className="whitespace-nowrap tabular-nums">sócio n.º {presidente.socio}</span>
            </p>
          </div>
          <Link
            to="/contactos"
            className="inline-flex items-center gap-2 rounded text-sm font-semibold text-navy-900 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900"
          >
            <Mail size={16} aria-hidden="true" />
            Falar com a direção
          </Link>
        </Card>
        {direcao && <Tabela orgao={direcao} />}
      </div>
      <div className="mt-7 grid items-start gap-7 md:grid-cols-2">
        {outros.map((orgao) => (
          <Tabela key={orgao.nome} orgao={orgao} />
        ))}
      </div>
    </Band>
  );
};
