import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Band, Btn, Card, Tag, Title } from '../ui/kit';
import { epocaCurta } from '../../lib/epoca';
import { QUOTA_TEXTO } from './dados';

/** Três passos e a entrada para a ficha, que abre num passo próprio */
export const ComoAderir: React.FC = () => {
  const passos = [
    { titulo: 'Preenches a ficha', texto: 'Ficha de inscrição 100% digital, processada pela QuotaGest.' },
    { titulo: 'Pagas a quota', texto: `${QUOTA_TEXTO} para a época ${epocaCurta()}.` },
    { titulo: 'Recebes o cartão', texto: 'O cartão de sócio digital fica na tua área de sócio.' },
  ];

  return (
    <Band tom="deep" id="tornar-socio">
      <Title>Como te tornas sócio</Title>
      <div className="grid items-start gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <ol role="list" className="flex flex-col gap-[22px]">
          {passos.map(({ titulo, texto }, i) => (
            <li key={titulo} className="grid grid-cols-[52px_minmax(0,1fr)] items-start gap-3.5">
              <span aria-hidden="true" className="font-display text-[44px] font-bold leading-[0.9] tabular-nums text-yellow-400">
                {i + 1}
              </span>
              <div>
                <h3 className="font-display text-[22px] font-semibold uppercase leading-[1.15]">{titulo}</h3>
                <p className="mt-1 text-white/[0.74] tabular-nums">{texto}</p>
              </div>
            </li>
          ))}
        </ol>

        <Card tone="dark" className="flex flex-col gap-4 p-[22px] md:p-[26px]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-[22px] font-semibold uppercase leading-none">Ficha de inscrição</h3>
            <Tag variant="soft" tone="dark">
              Processo 100% digital
            </Tag>
          </div>
          <p className="text-[15px] leading-relaxed text-white/[0.74]">
            Preenches os teus dados na ficha oficial. A inscrição é processada diretamente pela QuotaGest, a plataforma
            de gestão de sócios do clube.
          </p>
          <Btn to="/socios?passo=ficha" className="w-full sm:w-auto sm:self-start">
            Abrir a ficha de inscrição
            <ArrowRight size={16} aria-hidden="true" />
          </Btn>
          <p className="text-[13px] text-white/[0.74]">
            A ficha abre num ecrã próprio. Podes voltar a esta página quando quiseres.
          </p>
        </Card>
      </div>
    </Band>
  );
};
