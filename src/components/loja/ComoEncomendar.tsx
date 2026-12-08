import React from 'react';
import { Band, Title } from '../ui/kit';
import { EMAIL, MAIL_HREF, TELEFONE, TEL_HREF } from '../contactos/dados';

const FOCO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400';

const PASSOS = [
  { titulo: 'Escolhe a peça e o tamanho', texto: 'Na ficha da peça escolhes o tamanho e a quantidade.' },
  { titulo: 'Envia o pedido', texto: `Pelo WhatsApp, com a mensagem já escrita, ou por email para ${EMAIL}.` },
  { titulo: 'O clube confirma', texto: 'O clube contacta-te para confirmar o pedido e o pagamento.' },
];

/** Os três passos da encomenda e o contacto alternativo */
export const ComoEncomendar: React.FC = () => (
  <Band tom="deep">
    <Title>Como encomendar</Title>
    <ol className="grid gap-7 md:grid-cols-3">
      {PASSOS.map(({ titulo, texto }, i) => (
        <li key={titulo} className="flex flex-col gap-2.5">
          <span aria-hidden="true" className="font-display text-[40px] font-bold leading-none text-yellow-400">
            {i + 1}
          </span>
          <h3 className="font-display text-xl font-semibold uppercase leading-tight">{titulo}</h3>
          <p className="max-w-[40ch] text-[15px] leading-relaxed text-white/[0.74]">{texto}</p>
        </li>
      ))}
    </ol>
    <p className="mt-8 text-sm text-white/[0.74]">
      Se a mensagem não seguir, liga{' '}
      <a href={TEL_HREF} className={`rounded font-semibold tabular-nums text-white underline underline-offset-2 ${FOCO}`}>
        {TELEFONE}
      </a>{' '}
      ou escreve para{' '}
      <a href={MAIL_HREF} className={`rounded font-semibold text-white underline underline-offset-2 ${FOCO}`}>
        {EMAIL}
      </a>
      .
    </p>
  </Band>
);
