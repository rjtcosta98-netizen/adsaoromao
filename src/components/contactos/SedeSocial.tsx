import React from 'react';
import { Clock, Mail, MapPin, Navigation, Phone, type LucideIcon } from 'lucide-react';
import { REDES } from '../Navbar';
import { Band, Btn, Title } from '../ui/kit';
import { EMAIL, HORARIO, MAIL_HREF, MAPA_EMBED, MAPA_LINK, MORADA, TELEFONE, TEL_HREF } from './dados';

const FOCO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900';

// A página antiga mostrava só estas duas redes
const REDES_SEDE = REDES.filter(({ nome }) => nome === 'Facebook' || nome === 'Instagram');

const Linha: React.FC<{ icon: LucideIcon; children: React.ReactNode }> = ({ icon: Icon, children }) => (
  <li className="flex items-start gap-3.5">
    <span className="grid h-10 w-10 flex-none place-items-center rounded-lg bg-[#e9eef8] text-navy-900">
      <Icon size={19} aria-hidden="true" />
    </span>
    <div className="pt-0.5">{children}</div>
  </li>
);

/** Sede, horário, telefone, redes e mapa num só bloco */
export const SedeSocial: React.FC = () => (
  <Band tom="white">
    <div className="grid items-stretch gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <div className="flex flex-col gap-[26px]">
        <Title className="!mb-0">Sede social</Title>

        <ul className="flex flex-col gap-[18px]">
          <Linha icon={MapPin}>
            <p className="font-semibold">{MORADA.rua}</p>
            <p className="text-sm text-mut">{MORADA.postal}</p>
          </Linha>
          <Linha icon={Clock}>
            <p className="font-semibold tabular-nums">Segunda a sexta, {HORARIO.semana}</p>
            <p className="text-sm tabular-nums text-mut">Sábado, {HORARIO.sabado}</p>
          </Linha>
          <Linha icon={Phone}>
            <a href={TEL_HREF} className={`rounded font-semibold tabular-nums hover:underline ${FOCO}`}>
              +351 {TELEFONE}
            </a>
            <p className="text-sm text-mut">Chamada para rede móvel nacional</p>
          </Linha>
          <Linha icon={Mail}>
            <a href={MAIL_HREF} className={`rounded font-semibold hover:underline ${FOCO}`}>
              {EMAIL}
            </a>
          </Linha>
        </ul>

        <div className="flex flex-col gap-3 border-t border-[#e2e8f1] pt-[22px]">
          <h3 className="font-display text-lg font-semibold uppercase leading-none text-navy-900">Segue-nos nas redes</h3>
          <p className="text-sm text-mut">Novidades, resultados e bastidores da ADSR.</p>
          <div className="flex flex-wrap gap-2.5">
            {REDES_SEDE.map(({ nome, href, icon: Icon }) => (
              <a
                key={nome}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 rounded-md px-4 py-3 text-sm font-semibold leading-none text-navy-900 shadow-[inset_0_0_0_1.5px_#032d61] transition-colors hover:bg-navy-900/5 ${FOCO}`}
              >
                {Icon && <Icon size={17} aria-hidden="true" />}
                {nome}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* O botão fica fora do mapa para não tapar a atribuição do Google */}
      <div className="flex flex-col items-start gap-3.5">
        <div className="relative h-[320px] w-full overflow-hidden rounded-lg bg-bone shadow-[0_10px_30px_rgba(3,45,97,0.12)] md:h-auto md:min-h-[440px] md:flex-1">
          <iframe
            src={MAPA_EMBED}
            title="Localização AD São Romão"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>
        <Btn href={MAPA_LINK} variant="navy" size="sm" className="focus-visible:!outline-navy-900">
          <Navigation size={16} aria-hidden="true" />
          Abrir no Google Maps
        </Btn>
      </div>
    </div>
  </Band>
);
