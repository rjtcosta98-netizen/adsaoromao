import React from 'react';
import { Mail, MessageCircle, Wallet, type LucideIcon } from 'lucide-react';
import { WHATSAPP_URL } from '../Navbar';
import { Band } from '../ui/kit';
import { EMAIL, MAIL_HREF, TELEFONE } from '../contactos/dados';

const FOCO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400';

const COMO: { icon: LucideIcon; titulo: string; nota: string; href?: string }[] = [
  { icon: MessageCircle, titulo: `WhatsApp ${TELEFONE}`, nota: 'Mensagem pronta com a peça, o tamanho e a quantidade', href: WHATSAPP_URL },
  { icon: Mail, titulo: EMAIL, nota: 'Pedidos por email e contacto se o envio falhar', href: MAIL_HREF },
  { icon: Wallet, titulo: 'Pagamento', nota: 'O clube contacta-te para o confirmar' },
];

/** Abertura da loja: o que há e como se encomenda */
export const TopoLoja: React.FC = () => (
  <Band tom="deep">
    <div className="grid items-end gap-9 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-4">
        <h1 className="font-display text-[clamp(42px,5.4vw,70px)] font-bold uppercase leading-none">Loja ADSR</h1>
        <p className="max-w-[54ch] text-[17px] leading-relaxed text-white/[0.74]">
          A coleção oficial da ADSR: equipamentos de jogo, roupa de treino, sweatshirts, t-shirts e acessórios. Encomendas
          pelo WhatsApp ou por email.
        </p>
      </div>
      <ul className="flex flex-col gap-3.5">
        {COMO.map(({ icon: Icon, titulo, nota, href }) => {
          const conteudo = (
            <>
              <Icon size={19} aria-hidden="true" className="mt-0.5 shrink-0 text-yellow-400" />
              <span>
                <b className="block text-[15px] font-semibold group-hover:underline">{titulo}</b>
                <span className="block text-[13.5px] text-white/[0.74]">{nota}</span>
              </span>
            </>
          );
          return (
            <li key={titulo}>
              {href ? (
                <a
                  href={href}
                  {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className={`group flex items-start gap-3 rounded ${FOCO}`}
                >
                  {conteudo}
                </a>
              ) : (
                <div className="flex items-start gap-3">{conteudo}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  </Band>
);
