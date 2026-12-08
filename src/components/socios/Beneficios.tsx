import React from 'react';
import { Handshake, IdCard, Percent, ShoppingBag, Ticket, TicketPlus, Vote } from 'lucide-react';
import { Band, Title } from '../ui/kit';
import { QUOTA_TEXTO } from './dados';

// O benefício principal vai em grande; os outros numa só lista, sem repetições
const OUTROS = [
  { icon: Percent, titulo: 'Desconto na mensalidade da formação', texto: 'Desconto direto na mensalidade dos atletas da formação.' },
  { icon: Handshake, titulo: 'Rede de parceiros', texto: 'Desconto na bomba de gasolina Alves Bandeira e no comércio local.' },
  { icon: ShoppingBag, titulo: 'Merchandising oficial', texto: 'Desconto nos produtos oficiais e no merchandising do clube.' },
  { icon: Vote, titulo: 'Voto na Assembleia Geral', texto: 'Participas nas Assembleias Gerais e votas nas decisões do clube.' },
  { icon: TicketPlus, titulo: 'Prioridade nos bilhetes extra', texto: 'Quando há bilhetes extra à venda, os sócios compram primeiro.' },
  { icon: IdCard, titulo: 'Cartão de sócio digital', texto: 'Disponível na tua área de sócio.' },
];

export const Beneficios: React.FC = () => (
  <Band tom="bone">
    <Title>O que ganhas</Title>
    <div className="grid items-stretch gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="relative min-h-[380px] overflow-hidden rounded-lg bg-navy-900 text-white">
        <img
          src="/images/estadio.jpeg"
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(0deg,rgba(2,26,60,0.96)_28%,rgba(2,26,60,0)_72%)]"
        />
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-[26px]">
          <Ticket size={26} className="text-yellow-400" aria-hidden="true" />
          <h3 className="font-display text-[clamp(26px,3vw,40px)] font-bold uppercase leading-none">
            Entrada livre em todos os jogos em casa
          </h3>
          <p className="max-w-[60ch] text-white/[0.86]">
            Todos os jogos da AD São Romão em casa, durante toda a época desportiva.
          </p>
        </div>
      </div>

      <ul className="flex flex-col">
        {OUTROS.map(({ icon: Icon, titulo, texto }) => (
          <li key={titulo} className="flex items-start gap-4 border-b border-[#dbe2ec] py-3.5 last:border-b-0">
            <span className="grid h-10 w-10 flex-none place-items-center rounded-lg bg-[#e9eef8] text-navy-900">
              <Icon size={20} aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-[17px] font-bold text-ink">{titulo}</h3>
              <p className="mt-0.5 text-[14.5px] text-mut">{texto}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
    <p className="mt-7 max-w-[75ch] text-[17px] text-ink">
      A tua quota de <b className="tabular-nums">{QUOTA_TEXTO} por ano</b> ajuda a formar os nossos jovens atletas.
    </p>
  </Band>
);
