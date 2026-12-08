import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Handshake, HelpCircle, IdCard, Mail, MessageCircle, Newspaper, Phone, ShoppingBag, Users, type LucideIcon } from 'lucide-react';
import { WHATSAPP_URL } from '../Navbar';
import { Band, Title } from '../ui/kit';
import { EMAIL, TELEFONE, TEL_HREF, mailPara } from './dados';

const FOCO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900';

// O App só desce até à âncora quando o hash muda; repetir o clique também tem de levar ao formulário e pôr lá o foco
const irParaFormulario = () => {
  document.getElementById('escreve-nos')?.scrollIntoView({ block: 'start' });
  document.querySelector<HTMLElement>('#contacto-nome, #contacto-enviado')?.focus({ preventScroll: true });
};

/** Canal: endereço externo (`href`) ou rota do site (`to`) */
interface Canal {
  icon: LucideIcon;
  rotulo: string;
  href?: string;
  to?: string;
}

interface Assunto {
  icon: LucideIcon;
  titulo: string;
  descricao: string;
  quem: string;
  nota: string;
  canais: Canal[];
}

// Só destinos que o site já tem: o telefone é o da secretaria, o email é o da direção
// (que responde ao formulário), as quotas tratam-se no portal QuotaGest e os
// patrocínios no formulário da página de patrocinadores.
const ASSUNTOS: Assunto[] = [
  {
    icon: Users,
    titulo: 'Inscrição de atleta',
    descricao: 'Escalões, documentos e inscrição na época.',
    quem: 'Secretaria',
    nota: 'No horário da secretaria',
    canais: [
      { icon: Phone, rotulo: TELEFONE, href: TEL_HREF },
      { icon: ArrowRight, rotulo: 'Inscrições', to: '/inscricoes' },
    ],
  },
  {
    icon: IdCard,
    titulo: 'Sócios e quotas',
    descricao: 'Ser sócio, quotas, cartão de sócio e benefícios.',
    quem: 'Portal de sócio QuotaGest',
    nota: 'Inscrição e quotas online',
    canais: [
      { icon: ArrowRight, rotulo: 'Ser sócio', to: '/socios' },
      { icon: ArrowRight, rotulo: 'Área de sócio', to: '/socios#area-de-socio' },
    ],
  },
  {
    icon: Handshake,
    titulo: 'Patrocínios e parcerias',
    descricao: 'Propostas de parceria e dossier comercial.',
    quem: 'Direção',
    nota: 'Responde por email',
    canais: [{ icon: ArrowRight, rotulo: 'Propor parceria', to: '/patrocinadores#pedido-proposta' }],
  },
  {
    icon: ShoppingBag,
    titulo: 'Loja e encomendas',
    descricao: 'Peças, tamanhos e encomendas.',
    quem: 'Secretaria',
    nota: 'No horário da secretaria',
    canais: [
      { icon: MessageCircle, rotulo: `WhatsApp ${TELEFONE}`, href: WHATSAPP_URL },
      { icon: ArrowRight, rotulo: 'Ver a loja', to: '/loja' },
    ],
  },
  {
    icon: Newspaper,
    titulo: 'Comunicação e media',
    descricao: 'Imprensa, fotografias, entrevistas e transmissões.',
    quem: 'Direção',
    nota: 'Responde por email',
    canais: [{ icon: Mail, rotulo: EMAIL, href: mailPara('Comunicação e media') }],
  },
  {
    icon: HelpCircle,
    titulo: 'Informações gerais e outros assuntos',
    descricao: 'Tudo o resto, da sede aos eventos do clube.',
    quem: 'Direção',
    nota: 'Responde por email',
    canais: [{ icon: Mail, rotulo: EMAIL, href: mailPara('Informações gerais') }],
  },
];

const COLUNAS = 'md:grid-cols-[44px_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.95fr)] md:gap-5';

const CanalLink: React.FC<{ canal: Canal }> = ({ canal: { icon: Icon, rotulo, href, to } }) => {
  const classe = `inline-flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-[13px] font-semibold leading-none text-navy-900 shadow-[inset_0_0_0_1px_#cfd8e6] transition-shadow hover:shadow-[inset_0_0_0_1px_#032d61] ${FOCO}`;
  const conteudo = (
    <>
      <Icon size={15} aria-hidden="true" className="shrink-0" />
      {rotulo}
    </>
  );
  if (to) return <Link to={to} className={classe}>{conteudo}</Link>;
  const externo = href?.startsWith('http');
  return (
    <a href={href} className={classe} {...(externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {conteudo}
    </a>
  );
};

/** «Ao que vens?»: cada assunto com quem trata dele e por onde se fala */
export const Assuntos: React.FC = () => (
  <Band tom="bone">
    <Title>Ao que vens?</Title>

    <div
      aria-hidden="true"
      className={`hidden border-b border-[#c9d3e3] pb-2.5 text-[11px] font-semibold uppercase leading-none tracking-[0.1em] text-mut md:grid ${COLUNAS}`}
    >
      <span />
      <span>Assunto</span>
      <span>Quem trata</span>
      <span>Como falar</span>
    </div>

    <ul>
      {ASSUNTOS.map(({ icon: Icon, titulo, descricao, quem, nota, canais }) => (
        <li
          key={titulo}
          className={`grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-3.5 gap-y-1.5 border-b border-line py-4 md:py-[18px] ${COLUNAS}`}
        >
          <span className="grid h-10 w-10 place-items-center self-start rounded-lg bg-[#e6ecf7] text-navy-900 md:h-11 md:w-11 md:self-center">
            <Icon size={20} aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-display text-[19px] font-semibold uppercase leading-none text-navy-900">{titulo}</h3>
            <p className="mt-1 text-sm text-mut">{descricao}</p>
          </div>
          <div className="col-start-2 text-sm md:col-start-auto">
            <p className="font-semibold">{quem}</p>
            <p className="text-mut">{nota}</p>
          </div>
          <div className="col-start-2 mt-1.5 flex flex-wrap gap-2 md:col-start-auto md:mt-0">
            {canais.map((canal) => (
              <CanalLink key={canal.rotulo} canal={canal} />
            ))}
          </div>
        </li>
      ))}
    </ul>

    <p className="mt-[18px] text-sm text-mut">
      Não encontras o teu assunto?{' '}
      <Link to="#escreve-nos" onClick={irParaFormulario} className={`rounded font-semibold text-navy-900 underline underline-offset-2 ${FOCO}`}>
        Usa o formulário no fim da página
      </Link>
      .
    </p>
  </Band>
);
