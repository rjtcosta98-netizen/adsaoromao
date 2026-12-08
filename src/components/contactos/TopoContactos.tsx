import React from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { WHATSAPP_URL } from '../Navbar';
import { Band, Btn } from '../ui/kit';
import { EMAIL, HORARIO, MAIL_HREF, MAPA_LINK, MORADA, TELEFONE, TEL_HREF } from './dados';

const FOCO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400';

/** Abertura: os contactos diretos logo à mão, sem fotografia */
export const TopoContactos: React.FC = () => (
  <Band tom="deep">
    <div className="grid items-end gap-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-4">
        <h1 className="font-display text-[clamp(44px,5.6vw,72px)] font-bold uppercase leading-none">Fala connosco</h1>
        <p className="max-w-[46ch] text-lg leading-relaxed text-white/[0.74]">
          Tens dúvidas sobre inscrições, quotas ou parcerias? Escolhe o assunto e falas logo com quem trata dele.
        </p>
      </div>
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap md:justify-end">
        <Btn href={TEL_HREF} label={`Ligar para o ${TELEFONE}`}>
          <Phone size={17} aria-hidden="true" />
          {TELEFONE}
        </Btn>
        <Btn href={WHATSAPP_URL} variant="outline">
          <MessageCircle size={17} aria-hidden="true" />
          WhatsApp
        </Btn>
        <Btn href={MAIL_HREF} variant="outline">
          <Mail size={17} aria-hidden="true" />
          Enviar email
        </Btn>
      </div>
    </div>

    <ul className="mt-[30px] flex flex-col gap-x-8 gap-y-2.5 border-t border-white/[0.14] pt-5 text-[14.5px] md:flex-row md:flex-wrap">
      <li className="flex items-center gap-2">
        <Clock size={17} aria-hidden="true" className="shrink-0 text-yellow-400" />
        Secretaria: seg a sex {HORARIO.semana}, sáb {HORARIO.sabado}
      </li>
      <li>
        <a href={MAPA_LINK} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 rounded hover:underline ${FOCO}`}>
          <MapPin size={17} aria-hidden="true" className="shrink-0 text-yellow-400" />
          {MORADA.rua}, {MORADA.postal}
        </a>
      </li>
      <li>
        <a href={MAIL_HREF} className={`flex items-center gap-2 rounded hover:underline ${FOCO}`}>
          <Mail size={17} aria-hidden="true" className="shrink-0 text-yellow-400" />
          {EMAIL}
        </a>
      </li>
    </ul>
  </Band>
);
