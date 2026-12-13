import React from 'react';
import { ArrowUpRight, Mail, MessageCircle, Phone, type LucideIcon } from 'lucide-react';
import { Band, Card, Tag, Title } from '../ui/kit';
import { ESTADIO } from '@/lib/jogos';
import { useEditavel } from '@/lib/conteudo';
import { REDES, WHATSAPP_URL } from '../Navbar';
import { EMAIL, TELEFONE, TEL_HREF, mailPara } from '../contactos/dados';
import { COMO_CHEGAR } from './dados';

const LIGACAO =
  'rounded font-semibold text-navy-900 underline underline-offset-4 hover:text-navy-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900';

// O email já leva os campos que o clube precisa de saber para responder
const CORPO = 'Clube:\nEscalões:\nNúmero de equipas:\nResponsável e contacto:\n';
export const MAIL_INSCRICAO = `${mailPara('Inscrição na ADSR Cup 2027')}&body=${encodeURIComponent(CORPO)}`;
export const WHATSAPP_INSCRICAO = `${WHATSAPP_URL}?text=${encodeURIComponent('Olá! Queremos inscrever equipas na ADSR Cup 2027.')}`;

const CANAIS: { Icone: LucideIcon; canal: string; valor: string; nota: string; href: string }[] = [
  { Icone: Mail, canal: 'Email', valor: EMAIL, nota: 'Abre já com os campos para preencher', href: MAIL_INSCRICAO },
  { Icone: MessageCircle, canal: 'WhatsApp', valor: TELEFONE, nota: 'A mensagem segue pronta a enviar', href: WHATSAPP_INSCRICAO },
  { Icone: Phone, canal: 'Telefone', valor: TELEFONE, nota: 'Para falar diretamente com o clube', href: TEL_HREF },
];

const REDES_CUP = REDES.filter((r) => r.nome === 'Facebook' || r.nome === 'Instagram');

const PorAnunciar: React.FC = () => <Tag variant="soft">Por anunciar</Tag>;

const Datas: React.FC = () => <span className="font-medium text-ink">{useEditavel('cup:2027').datas}</span>;

const FICHA: { rotulo: string; valor: React.ReactNode }[] = [
  { rotulo: 'Datas', valor: <Datas /> },
  {
    rotulo: 'Local',
    valor: (
      <>
        <span className="font-medium text-ink">{ESTADIO}, São Romão, Seia.</span>{' '}
        <a href={COMO_CHEGAR} target="_blank" rel="noopener noreferrer" className={`${LIGACAO} whitespace-nowrap`}>
          Como chegar
        </a>
      </>
    ),
  },
  {
    rotulo: 'Escalões',
    valor: (
      <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <PorAnunciar />
        <span>Em 2026 jogaram do Sub-8 ao Sub-16</span>
      </span>
    ),
  },
  { rotulo: 'Horários', valor: <PorAnunciar /> },
  { rotulo: 'Preço e prazo', valor: <PorAnunciar /> },
];

/** «Inscreve a tua equipa»: os três contactos e a ficha da edição de 2027 */
export const Torneio: React.FC = () => (
  <Band tom="bone" id="inscricao" inner="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
    <div className="flex flex-col gap-4">
      <Title className="!mb-0">Inscreve a tua equipa</Title>
      <p className="max-w-[44ch] text-lg font-medium leading-snug">
        Queres trazer a tua equipa a São Romão em junho? Fala connosco pelo canal que te der mais jeito.
      </p>
      <p className="max-w-[56ch] leading-relaxed text-mut">
        Diz-nos o clube, os escalões e quantas equipas queres inscrever, e quem fica como responsável.
      </p>

      <ul className="mt-2 divide-y divide-line overflow-hidden rounded-lg border border-line bg-white">
        {CANAIS.map(({ Icone, canal, valor, nota, href }) => (
          <li key={canal}>
            <a
              href={href}
              {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="group flex items-center gap-4 px-4 py-4 transition-colors hover:bg-bone-100 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-navy-900 sm:px-5"
            >
              <span className="grid h-11 w-11 flex-none place-items-center rounded-full bg-yellow-400 text-navy-950">
                <Icone size={20} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-[17px] font-semibold uppercase leading-tight tracking-[0.03em]">
                  {canal} <span className="font-sans text-[15px] font-medium normal-case tracking-normal text-navy-900">{valor}</span>
                </span>
                <span className="mt-0.5 block text-[13.5px] text-mut">{nota}</span>
              </span>
              <ArrowUpRight
                size={18}
                aria-hidden="true"
                className="flex-none text-navy-900 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          </li>
        ))}
      </ul>
    </div>

    <Card className="p-5 sm:p-7">
      <h3 className="font-display text-[22px] font-bold uppercase leading-none">A edição de 2027</h3>
      <dl className="mt-3">
        {FICHA.map(({ rotulo, valor }) => (
          <div
            key={rotulo}
            className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 border-b border-line py-3.5 last:border-b-0 sm:grid-cols-[124px_minmax(0,1fr)]"
          >
            <dt className="font-bold">{rotulo}</dt>
            <dd className="text-mut">{valor}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 rounded-md bg-bone px-4 py-3.5 text-[14.5px] leading-relaxed text-mut">
        Segue o clube no{' '}
        {REDES_CUP.map(({ nome, href }, i) => (
          <React.Fragment key={nome}>
            {i > 0 && ' e no '}
            <a href={href} target="_blank" rel="noopener noreferrer" className={LIGACAO}>
              {nome}
            </a>
          </React.Fragment>
        ))}{' '}
        para saberes os escalões, os horários e os preços assim que saírem.
      </p>
    </Card>
  </Band>
);
