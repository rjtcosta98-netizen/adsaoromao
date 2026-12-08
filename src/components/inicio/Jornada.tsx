import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { LOGO_URL, TEAM_LOGOS } from '../../constants';
import { Band, Btn, Tag, Title } from '../ui/kit';
import {
  CLUBE,
  dataCurta,
  desfecho,
  diaCurto,
  diasAte,
  equipasDoJogo,
  escaloesDosJogos,
  horaCurta,
  marcador,
  proximos,
  resultados,
  type Jogo,
} from '../../lib/jogos';
import { Desfecho } from './Desfecho';
import { rotaEquipa, rotuloEscalao } from './util';

const FOCO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900';

// Colunas da tabela a partir de xl (abaixo de 1280 px os nomes partiam em três linhas e
// as palavras longas pisavam a etiqueta Casa/Fora): escalão, próximo jogo, último resultado e a seta
const COLUNAS = 'xl:grid-cols-[160px_minmax(0,1fr)_minmax(0,1fr)_18px] xl:gap-x-8';

/** "Juniores U19" -> ["Juniores", "Sub-19"] */
function partesEscalao(escalao: string): [string, string | null] {
  const rotulo = rotuloEscalao(escalao);
  const m = rotulo.match(/^(.*?)\s+(Sub-\d+)$/);
  return m ? [m[1], m[2]] : [rotulo, null];
}

/** Escudo de uma equipa; sem imagem nos dados, as iniciais num círculo */
const Escudo: React.FC<{ nome: string; logo: string | null; tamanho: number }> = ({ nome, logo, tamanho }) => {
  const src = nome === CLUBE ? LOGO_URL : (logo ?? TEAM_LOGOS[nome] ?? null);
  if (src) {
    return (
      <img src={src} alt="" width={tamanho} height={tamanho} loading="lazy" className="flex-none object-contain" style={{ width: tamanho, height: tamanho }} />
    );
  }
  const iniciais = nome
    .split(/\s+/)
    .filter((p) => p.length > 2)
    .map((p) => p[0])
    .join('')
    .slice(0, 3)
    .toUpperCase() || nome.slice(0, 2).toUpperCase(); // "UD": só palavras curtas, o círculo ficava vazio
  return (
    <span
      className="inline-grid flex-none place-items-center rounded-full bg-[#0d2f63] font-bold leading-none text-white"
      style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.32 }}
    >
      {iniciais}
    </span>
  );
};

/** Os dois escudos pela ordem casa × fora */
const Par: React.FC<{ j: Jogo; tamanho: number }> = ({ j, tamanho }) => {
  const [casa, fora] = equipasDoJogo(j);
  return (
    <span aria-hidden="true" className="inline-flex flex-none items-center gap-[5px]">
      <Escudo nome={casa} logo={j.adversario_logo} tamanho={tamanho} />
      <i className="text-[12px] font-semibold not-italic text-[#5d6a82]">×</i>
      <Escudo nome={fora} logo={j.adversario_logo} tamanho={tamanho} />
    </span>
  );
};

const CasaFora: React.FC<{ casa: boolean; className: string }> = ({ casa, className }) =>
  casa ? (
    <Tag variant="soft" className={className}>
      Casa
    </Tag>
  ) : (
    <span
      className={`inline-block rounded px-2 py-1.5 text-[10.5px] font-bold uppercase leading-none tracking-[0.08em] text-navy-900 shadow-[inset_0_0_0_1px_rgba(2,26,60,0.4)] ${className}`}
    >
      Fora
    </span>
  );

/** Rótulo das colunas no telemóvel, onde não há cabeçalho; na tabela fica para os leitores de ecrã */
const Rotulo: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="text-[12px] leading-[1.35] text-[#5d6a82] xl:sr-only">{children}</span>
);

const Nada: React.FC<{ className: string; children: React.ReactNode }> = ({ className, children }) => (
  <span className={`text-[14.5px] text-[#5d6a82] ${className}`}>{children}</span>
);

const Proximo: React.FC<{ j?: Jogo }> = ({ j }) => {
  if (!j) {
    return (
      <>
        <Rotulo>Próximo</Rotulo>
        <Nada className="col-span-2 col-start-2 xl:col-span-3 xl:col-start-1">Sem jogo marcado</Nada>
      </>
    );
  }
  const dias = diasAte(j.data);
  const relativo = dias === 0 ? 'Hoje' : dias === 1 ? 'Amanhã' : null;
  const hora = horaCurta(j.hora);
  return (
    <>
      <Rotulo>Próximo</Rotulo>
      <span className="col-start-2 row-start-1 flex items-center gap-2 xl:col-start-1 xl:flex-col xl:items-start xl:gap-[5px]">
        {relativo ? (
          <Tag>{relativo}</Tag>
        ) : (
          <small className="whitespace-nowrap text-[13.5px] font-semibold leading-none text-ink xl:text-[12.5px] xl:font-normal xl:text-mut">
            {diaCurto(j.data)} {dataCurta(j.data)}
          </small>
        )}
        {hora && <b className="font-display text-[17px] font-bold leading-none tabular-nums xl:text-[21px]">{hora}</b>}
      </span>
      <span className="col-span-2 col-start-2 row-start-2 flex min-w-0 items-center gap-2.5 xl:col-span-1 xl:col-start-2 xl:row-start-1">
        <Par j={j} tamanho={24} />
        <span className="text-[15px] font-semibold leading-tight xl:text-[15.5px]">{j.adversario}</span>
      </span>
      <CasaFora casa={j.casa} className="col-start-3 row-start-1" />
    </>
  );
};

const Ultimo: React.FC<{ j?: Jogo }> = ({ j }) => {
  if (!j) {
    return (
      <>
        <Rotulo>Último</Rotulo>
        <Nada className="col-span-3 xl:col-span-full">Ainda sem jogos realizados</Nada>
      </>
    );
  }
  return (
    <>
      <Rotulo>
        Último
        <span className="block xl:hidden">{dataCurta(j.data)}</span>
      </Rotulo>
      <Desfecho d={desfecho(j)} />
      <b className="whitespace-nowrap text-center font-display text-[22px] font-bold leading-none tabular-nums">{marcador(j)}</b>
      <span className="flex min-w-0 items-center gap-2.5">
        <Par j={j} tamanho={22} />
        <span className="text-[15px] font-medium leading-tight xl:text-[15.5px]">{j.adversario}</span>
      </span>
      <span className="hidden whitespace-nowrap text-[12.5px] text-[#5d6a82] xl:inline">
        {diaCurto(j.data)} {dataCurta(j.data)}
      </span>
    </>
  );
};

/** Linha que leva à página da equipa quando ela existe */
const Linha: React.FC<{ rota: string | null; className: string; children: React.ReactNode }> = ({ rota, className, children }) =>
  rota ? (
    <Link to={rota} className={`group rounded transition-colors hover:bg-navy-950/[0.04] ${FOCO} ${className}`}>
      {children}
    </Link>
  ) : (
    <div className={className}>{children}</div>
  );

/** Uma linha por escalão: o próximo jogo e o último resultado */
const Escalao: React.FC<{ escalao: string; proximo?: Jogo; ultimo?: Jogo }> = ({ escalao, proximo, ultimo }) => {
  const rota = rotaEquipa(escalao);
  const [nome, sub] = partesEscalao(escalao);
  return (
    <li className="border-b border-navy-950/10">
      <Linha rota={rota} className={`grid grid-cols-[minmax(0,1fr)_auto] gap-y-3 py-4 xl:items-center xl:px-3 xl:py-3.5 ${COLUNAS}`}>
        <span className="col-start-1 row-start-1 flex items-baseline gap-2 xl:block">
          <b className="font-display text-[19px] font-bold uppercase leading-none xl:block xl:text-[20px]">{nome}</b>
          {sub && <span className="text-[13px] text-mut xl:mt-[5px] xl:block">{sub}</span>}
        </span>
        <span className="col-span-2 row-start-2 grid grid-cols-[54px_minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-2 xl:col-span-1 xl:col-start-2 xl:row-start-1 xl:grid-cols-[84px_minmax(0,1fr)_auto] xl:gap-x-3.5">
          <Proximo j={proximo} />
        </span>
        <span className="relative col-span-2 row-start-3 grid grid-cols-[54px_24px_38px_minmax(0,1fr)] items-center gap-x-2.5 xl:col-span-1 xl:col-start-3 xl:row-start-1 xl:grid-cols-[24px_44px_minmax(0,1fr)_auto] xl:gap-x-3 xl:before:absolute xl:before:-bottom-3.5 xl:before:-left-4 xl:before:-top-3.5 xl:before:w-px xl:before:bg-navy-950/10 xl:before:content-['']">
          <Ultimo j={ultimo} />
        </span>
        {rota && (
          <ChevronRight
            size={18}
            aria-hidden="true"
            className="col-start-2 row-start-1 justify-self-end text-[#5d6a82] transition-colors group-hover:text-navy-950 xl:col-start-4"
          />
        )}
      </Linha>
    </li>
  );
};

/** Jornada de todos os escalões: uma linha por escalão com o próximo jogo e o último resultado */
export const Jornada: React.FC<{ jogos: Jogo[]; aCarregar: boolean; erro: boolean }> = ({ jogos, aCarregar, erro }) => {
  const escaloes = escaloesDosJogos(jogos);
  const semDados = erro ? 'Não foi possível carregar os jogos neste momento.' : null;

  return (
    <Band tom="white" id="jornada">
      <Title className="max-md:[&>a]:hidden" more={{ to: '/equipas', label: 'Calendário por equipa' }}>
        Jogos de todos os escalões
      </Title>
      <div aria-busy={aCarregar}>
        {aCarregar ? null : escaloes.length > 0 ? (
          <>
            <div aria-hidden="true" className={`hidden border-b border-navy-950/20 px-3 pb-2.5 text-[13px] font-semibold text-[#5d6a82] xl:grid ${COLUNAS}`}>
              <span>Escalão</span>
              <span>Próximo jogo</span>
              <span>Último resultado</span>
            </div>
            <ul>
              {escaloes.map((e) => (
                <Escalao key={e} escalao={e} proximo={proximos(jogos, e)[0]} ultimo={resultados(jogos, e)[0]} />
              ))}
            </ul>
          </>
        ) : (
          <p className="border-b border-line py-4 text-[15px] text-mut">
            {semDados ?? 'Ainda sem jogos marcados nesta época. Aparecem aqui assim que a AF Guarda publicar os calendários.'}
          </p>
        )}
      </div>
      <Btn variant="outline" tone="light" size="sm" to="/equipas" className="mt-6 w-full md:hidden">
        Calendário por equipa
      </Btn>
    </Band>
  );
};
