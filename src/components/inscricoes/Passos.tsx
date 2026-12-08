import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ExternalLink, IdCard, MapPin, ShieldCheck, SquareUser } from 'lucide-react';
import { Band, Card, Title } from '../ui/kit';
import { FOCO_CLARO } from '../equipas/pecas';
import { DOCUMENTOS, HORARIO_SECRETARIA, MORADA_COMPLETA, QUOTAGEST, escaloesPorIdade } from './dados';

/** Um passo: número e título à esquerda, conteúdo à direita (por baixo no telemóvel) */
const Passo: React.FC<{ n: number; titulo: string; texto: string; children: React.ReactNode }> = ({
  n,
  titulo,
  texto,
  children,
}) => (
  <li className="grid gap-x-12 gap-y-[18px] border-t border-[#d9e0ea] py-8 md:grid-cols-[220px_minmax(0,1fr)]">
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center gap-3.5">
        <span aria-hidden="true" className="font-display text-[clamp(48px,5vw,64px)] font-bold leading-none text-navy-800">
          {n}
        </span>
        <h3 className="font-display text-2xl font-bold uppercase leading-[1.05] text-navy-900">
          <span className="sr-only">Passo {n}: </span>
          {titulo}
        </h3>
      </div>
      <p className="text-[15px] text-mut">{texto}</p>
    </div>
    <div className="min-w-0">{children}</div>
  </li>
);

const TH = 'px-3.5 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-mut';
const TD = 'border-t border-[#e2e8f1] px-3.5 py-3';

/** Passo 1: escalão pelo ano de nascimento, com ligação ao plantel */
const TabelaEscaloes: React.FC = () => (
  <div className="overflow-hidden rounded-lg border border-line bg-white">
    <table className="w-full border-collapse text-[15px] tabular-nums text-ink">
      <thead>
        <tr>
          <th scope="col" className={TH}>
            Escalão
          </th>
          <th scope="col" className={TH}>
            Idade
          </th>
          <th scope="col" className={TH}>
            Nascidos em
          </th>
          <th scope="col" className={`${TH} hidden md:table-cell`}>
            <span className="sr-only">Plantel</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {escaloesPorIdade().map(({ escalao, idade, nascidos }) => (
          <tr key={escalao.slug}>
            <th scope="row" className={`${TD} text-left font-bold`}>
              {escalao.nome}
            </th>
            <td className={TD}>{idade}</td>
            <td className={TD}>{nascidos}</td>
            <td className={`${TD} hidden text-right md:table-cell`}>
              <Link
                to={`/equipas/${escalao.slug}`}
                className={`inline-flex items-center gap-1.5 rounded text-[13px] font-semibold text-navy-800 hover:underline ${FOCO_CLARO}`}
              >
                Ver plantel<span className="sr-only"> dos {escalao.nome}</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** Passo 2: a ficha oficial do QuotaGest embebida, com saída para nova janela */
const Ficha: React.FC = () => {
  const [carregada, setCarregada] = useState(false);
  return (
    <Card className="flex flex-col gap-[18px] p-4 text-ink sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h4 className="font-display text-[22px] font-bold uppercase leading-none text-navy-900">Ficha de inscrição ADSR</h4>
        <span className="flex items-center gap-1.5 text-[13px] text-mut">
          <ShieldCheck size={15} aria-hidden="true" />
          Formulário oficial QuotaGest
        </span>
      </div>
      <div className="relative overflow-hidden rounded-md border border-line bg-bone">
        {!carregada && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-navy-900" role="status">
            <span
              aria-hidden="true"
              className="h-9 w-9 rounded-full border-4 border-navy-900/15 border-t-navy-900 motion-safe:animate-spin"
            />
            <span className="text-[13px] font-semibold">A carregar o formulário…</span>
          </div>
        )}
        <iframe
          src={QUOTAGEST}
          title="Ficha de Inscrição ADSR"
          loading="lazy"
          onLoad={() => setCarregada(true)}
          className="relative block h-[640px] w-full border-0 md:h-[800px]"
        />
      </div>
      <a
        href={QUOTAGEST}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex flex-wrap items-center gap-x-2 gap-y-1 self-start rounded text-[13.5px] text-mut ${FOCO_CLARO}`}
      >
        <ExternalLink size={15} aria-hidden="true" className="flex-none" />
        Não consegues ver o formulário?
        <b className="text-navy-800 underline-offset-2 hover:underline">Abrir numa nova janela</b>
      </a>
    </Card>
  );
};

const ICONES_DOC = [IdCard, IdCard, SquareUser];

/** Passo 3: documentos a entregar, horário e morada da secretaria */
const Secretaria: React.FC = () => (
  <div className="grid items-start gap-x-10 gap-y-6 md:grid-cols-2">
    <ul className="flex flex-col gap-3.5">
      {DOCUMENTOS.map((doc, i) => {
        const Icone = ICONES_DOC[i];
        return (
          <li key={doc} className="flex items-center gap-3.5">
            <span className="grid h-10 w-10 flex-none place-items-center rounded-lg bg-[#e9eef8] text-navy-900">
              <Icone size={20} aria-hidden="true" />
            </span>
            <b className="text-base text-ink">{doc}</b>
          </li>
        );
      })}
    </ul>
    <dl className="flex flex-col gap-3.5 text-[15px] text-[#1e2b44]">
      <div className="flex items-start gap-2.5">
        <Clock size={18} aria-hidden="true" className="mt-0.5 flex-none text-navy-800" />
        <div>
          <dt className="font-bold">Secretaria</dt>
          <dd className="tabular-nums">{HORARIO_SECRETARIA}</dd>
        </div>
      </div>
      <div className="flex items-start gap-2.5">
        <MapPin size={18} aria-hidden="true" className="mt-0.5 flex-none text-navy-800" />
        <div>
          <dt className="font-bold">Morada</dt>
          <dd>{MORADA_COMPLETA}</dd>
        </div>
      </div>
    </dl>
  </div>
);

/** Os três passos da inscrição, por ordem */
export const Passos: React.FC = () => (
  <Band tom="bone" id="passos">
    <Title>Inscrição em 3 passos</Title>
    <ol>
      <Passo n={1} titulo="Encontra o escalão" texto="Conta pelo ano de nascimento do atleta. Na dúvida, a secretaria confirma.">
        <TabelaEscaloes />
      </Passo>
      <Passo n={2} titulo="Preenche a ficha online" texto="É o formulário oficial do clube, no QuotaGest. Demora poucos minutos.">
        <Ficha />
      </Passo>
      <Passo n={3} titulo="Formaliza na secretaria" texto="A inscrição só fica concluída quando entregares os documentos.">
        <Secretaria />
      </Passo>
    </ol>
  </Band>
);
