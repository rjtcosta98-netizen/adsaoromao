import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, CalendarPlus, ChevronRight, MapPin, Navigation, Trophy, Tv } from 'lucide-react';
import { Btn, Wrap } from '../ui/kit';
import { LOGO_URL, TEAM_LOGOS } from '../../constants';
import { epocaCurta } from '../../lib/epoca';
import {
  CLUBE,
  ESTADIO,
  dataCurta,
  diaLongo,
  diasAte,
  equipasDoJogo,
  hojeISO,
  horaCurta,
  proximos,
  type Jogo,
} from '../../lib/jogos';
import { descarregarICS, inicioDoJogo } from './calendario';
import { rotuloEscalao } from './util';

// Link de mapas do estádio (o mesmo de «O Estádio» no Clube)
const MAPA_ESTADIO = 'https://maps.app.goo.gl/SKtjuHyhzjYa8MuL8';
const ROTA_JOGOS_SENIORES = '/equipas/seniores#jogos';
const ESCALAO = 'Seniores';
// O Estádio N.ª S.ª da Conceição visto do ar, ao fim da tarde
const FOTO = '/images/estadio.jpeg';

/*
 * Véus sobre a foto, medidos para o texto branco passar AA (4,5:1 no parágrafo
 * e na ligação, 3:1 no título) mesmo sobre as casas e as luzes do campo.
 * No ecrã largo o véu prende-se ao centro da página, onde acaba a coluna do
 * texto, e não à largura do ecrã: aguenta de 1024 a 1920 px e abre por trás do
 * bilhete, onde está o estádio. No telemóvel escurece de cima para baixo e
 * fecha no navy do fundo, onde começa o bilhete.
 */
const VEU_ECRA = {
  backgroundImage:
    'linear-gradient(0deg,rgba(2,26,60,.7) 0%,rgba(2,26,60,0) 38%),linear-gradient(90deg,rgba(2,26,60,.94) 0%,rgba(2,26,60,.86) calc(50% - 160px),rgba(2,26,60,.78) calc(50% - 90px),rgba(2,26,60,.6) calc(50% - 20px),rgba(2,26,60,.42) calc(50% + 60px),rgba(2,26,60,.32) calc(50% + 140px),rgba(2,26,60,.5) 100%)',
};
const VEU_TELEMOVEL = {
  backgroundImage: 'linear-gradient(0deg,#021A3C 0%,rgba(2,26,60,.66) 45%,rgba(2,26,60,.34) 100%)',
};

/** Picotado: um meio-círculo de 13 px cortado em cada ponta da linha que separa as duas partes do bilhete */
const corte = (y: string): React.CSSProperties => {
  const m = `radial-gradient(circle 13px at 0 ${y},#0000 98%,#000) 0 0/51% 100% no-repeat,radial-gradient(circle 13px at 100% ${y},#0000 98%,#000) 100% 0/51% 100% no-repeat`;
  return { WebkitMask: m, mask: m };
};
const CORTE_CIMA = corte('100%');
const CORTE_BAIXO = corte('0');

const ESCUDO = 'h-[var(--escudo)] w-[var(--escudo)] flex-none';
const ROTULO = 'mb-2 block text-xs font-semibold uppercase leading-none tracking-[0.1em] text-mut';
// Linha da contagem quando não há contagem: a mesma altura, para o bilhete não saltar
const AVISO = 'flex min-h-[56px] items-center justify-center rounded-md bg-bone px-3 text-center text-[14.5px] font-medium text-navy-950';
// Os botões do bilhete enchem a linha e partem-se em duas quando não cabem
const BOTAO = 'h-12 flex-auto';

interface Props {
  jogos: Jogo[];
  aCarregar: boolean;
  erro: boolean;
  /** Há transmissão ativa mais abaixo, em #transmissao */
  transmissao: boolean;
}

/** Contagem até ao pontapé de saída, atualizada a cada segundo */
function useFalta(alvo: number | null) {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    if (alvo === null) return;
    const id = window.setInterval(() => setAgora(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [alvo]);
  return alvo === null ? null : alvo - agora;
}

const Contagem: React.FC<{ falta: number }> = ({ falta }) => {
  const s = Math.floor(falta / 1000);
  const partes: [number, string][] = [
    [Math.floor(s / 86400), 'dias'],
    [Math.floor((s % 86400) / 3600), 'horas'],
    [Math.floor((s % 3600) / 60), 'min'],
    [s % 60, 'seg'],
  ];
  return (
    <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
      {partes.map(([n, nome]) => (
        <span key={nome} className="rounded-md bg-bone pb-2 pt-[9px] text-center">
          <b className="block font-display text-2xl font-semibold leading-none tabular-nums text-navy-950">
            {String(n).padStart(2, '0')}
          </b>
          <small className="mt-1 block text-[10.5px] font-medium uppercase leading-none tracking-[0.1em] text-mut">{nome}</small>
        </span>
      ))}
    </div>
  );
};

/** Nome curto do clube no bilhete */
const curto = (nome: string) => (nome === CLUBE ? 'São Romão' : nome);

/** Os dois nomes levam o mesmo corpo; uma palavra com mais de 12 letras encolhe-o para caber debaixo do escudo (abaixo de 360 px o corpo base desce para 17 px, pela coluna estreita) */
const fatorNomes = (...nomes: string[]) =>
  Math.min(1, 12 / Math.max(...nomes.flatMap((n) => n.split(/\s+/)).map((p) => p.length)));

/** «Domingo há jogo em casa.»: só nos próximos seis dias, enquanto o dia da semana não deixa dúvidas */
function fraseDoJogo(jogo: Jogo): string | null {
  const dias = diasAte(jogo.data);
  if (dias < 0 || dias > 6) return null;
  const dia = dias === 0 ? 'Hoje' : dias === 1 ? 'Amanhã' : diaLongo(jogo.data);
  return `${dia} há jogo ${jogo.casa ? 'em casa' : 'fora de casa'}.`;
}

/** Escudo no tamanho do bilhete; sem imagem nos dados (ou se não carregar), as iniciais num círculo */
const Escudo: React.FC<{ nome: string; logo: string | null; className?: string }> = ({ nome, logo, className = '' }) => {
  const src = nome === CLUBE ? LOGO_URL : (logo ?? TEAM_LOGOS[nome] ?? null);
  const [falhou, setFalhou] = useState(false);
  const sombra = 'drop-shadow-[0_6px_10px_rgba(1,11,28,0.18)]';
  if (src && !falhou) {
    return (
      <img
        src={src}
        alt=""
        width={140}
        height={140}
        onError={() => setFalhou(true)}
        className={`${ESCUDO} object-contain ${sombra} ${className}`}
      />
    );
  }
  const iniciais = nome
    .split(/\s+/)
    .filter((p) => p.length > 2)
    .map((p) => p[0])
    .join('')
    .slice(0, 3)
    .toUpperCase() || nome.slice(0, 2).toUpperCase(); // só palavras curtas: o círculo ficava vazio
  return (
    <span
      aria-hidden="true"
      className={`${ESCUDO} grid place-items-center rounded-full bg-navy-900 font-display text-[length:calc(var(--escudo)*0.32)] font-bold leading-none text-white shadow-[inset_0_0_0_2px_rgba(255,255,255,0.22)] ${sombra} ${className}`}
    >
      {iniciais}
    </span>
  );
};

/** Bilhete claro: em cima o jogo, depois do picotado o dia, o local e as ações */
const Bilhete: React.FC<{ escalao: string; cima: React.ReactNode; baixo: React.ReactNode }> = ({ escalao, cima, baixo }) => (
  <div className="mt-7 w-full max-w-[440px] text-ink drop-shadow-[0_26px_34px_rgba(1,11,28,0.5)] [--foco:#032d61] lg:mt-0">
    <div style={CORTE_CIMA} className="rounded-t-xl bg-bone px-[18px] pb-[22px] pt-5 [--escudo:72px] [--nome:17px] min-[360px]:[--nome:20px] lg:px-7 lg:pb-[26px] lg:pt-6 lg:[--escudo:92px] lg:[--nome:24px]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 font-display text-lg font-semibold uppercase leading-none tracking-[0.04em] text-navy-950">
          <span aria-hidden="true" className="h-[22px] w-1 flex-none rounded-[1px] bg-yellow-400" />
          Próximo jogo
        </h2>
        <span className="rounded-full bg-bone-200 px-2.5 py-1.5 text-xs font-semibold uppercase leading-none tracking-[0.08em] text-navy-900">
          {escalao}
        </span>
      </div>
      {cima}
    </div>
    <div
      style={CORTE_BAIXO}
      className="rounded-b-xl bg-white bg-[linear-gradient(90deg,#c3cddd_50%,transparent_50%)] bg-[length:12px_2px] bg-left-top bg-repeat-x px-[18px] pb-[22px] pt-5 lg:px-7 lg:pb-[26px] lg:pt-[22px]"
    >
      {baixo}
    </div>
  </div>
);

/** «×» entre os dois escudos, à altura do centro deles */
const Contra: React.FC = () => (
  <span className="px-2 font-display text-[32px] font-light leading-[72px] text-[#7d8aa3] lg:text-[40px] lg:leading-[92px]">
    <span aria-hidden="true">×</span>
    <span className="sr-only">contra</span>
  </span>
);

const Proximo: React.FC<{ jogo: Jogo; transmissao: boolean }> = ({ jogo, transmissao }) => {
  const [casa, fora] = equipasDoJogo(jogo);
  const falta = useFalta(inicioDoJogo(jogo));
  const hora = horaCurta(jogo.hora);
  const corpo = { fontSize: `calc(var(--nome) * ${fatorNomes(curto(casa), curto(fora))})` };
  // O escudo do adversário vem do jogo; o nosso é sempre o LOGO_URL
  const logo = (nome: string) => (nome === CLUBE ? null : jogo.adversario_logo);
  const equipa = (nome: string) => (
    <div className="min-w-0">
      <Escudo key={nome} nome={nome} logo={logo(nome)} className="mx-auto" />
      <p className="mt-3 text-balance break-words font-display font-bold uppercase leading-none text-navy-950" style={corpo}>
        {curto(nome)}
      </p>
    </div>
  );

  return (
    <Bilhete
      escalao={rotuloEscalao(jogo.escalao)}
      cima={
        <div className="mt-[22px] grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start text-center">
          {equipa(casa)}
          <Contra />
          {equipa(fora)}
        </div>
      }
      baixo={
        <>
          {/* Sem hora marcada fica só o dia; a linha da contagem diz que a hora falta */}
          <div className="flex items-end justify-between gap-4 pt-1.5">
            <time dateTime={jogo.data}>
              <small className={ROTULO}>{diaLongo(jogo.data)}</small>
              <b className="font-display text-[28px] font-bold uppercase leading-none text-navy-950 lg:text-[34px]">
                {dataCurta(jogo.data)}
              </b>
            </time>
            {hora && (
              <time dateTime={`${jogo.data}T${hora}`} className="text-right">
                <small className={ROTULO}>Hora</small>
                <b className="font-display text-[46px] font-bold leading-[0.86] tabular-nums text-navy-950 lg:text-[56px]">{hora}</b>
              </time>
            )}
          </div>

          <ul className="mt-[18px] grid gap-2 text-[14.5px] leading-[1.35] text-[#2b3a55]">
            <li className="flex items-start gap-[9px]">
              <MapPin size={17} aria-hidden="true" className="mt-px flex-none text-navy-900" />
              {jogo.casa ? ESTADIO : 'Jogo fora de casa'}
            </li>
            {jogo.competicao && (
              <li className="flex items-start gap-[9px]">
                <Trophy size={17} aria-hidden="true" className="mt-px flex-none text-navy-900" />
                {jogo.competicao}
              </li>
            )}
          </ul>

          <div className="mb-5 mt-[18px]">
            {falta === null ? (
              <p className={AVISO}>Hora por confirmar</p>
            ) : falta > 0 ? (
              <Contagem falta={falta} />
            ) : (
              <p className={AVISO}>O jogo começou às {hora}.</p>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            {jogo.casa && (
              <Btn href={MAPA_ESTADIO} tone="light" className={BOTAO}>
                <Navigation size={16} aria-hidden="true" />
                Como chegar
              </Btn>
            )}
            <Btn variant="outline" tone="light" onClick={() => descarregarICS(jogo)} className={BOTAO}>
              <CalendarPlus size={16} aria-hidden="true" />
              Adicionar ao calendário
            </Btn>
            {transmissao && (
              <Btn
                variant="outline"
                tone="light"
                className={BOTAO}
                onClick={() =>
                  document.getElementById('transmissao')?.scrollIntoView({
                    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
                  })
                }
              >
                <Tv size={16} aria-hidden="true" />
                Transmissão
              </Btn>
            )}
          </div>
        </>
      }
    />
  );
};

/** Sem jogo marcado ou sem resposta da base de dados: só o nosso escudo e a época, e o bilhete diz isso mesmo */
const SemJogo: React.FC<{ erro: boolean }> = ({ erro }) => (
  <Bilhete
    escalao={ESCALAO}
    cima={
      <div className="mt-[22px] flex flex-col items-center gap-3 text-center">
        <Escudo nome={CLUBE} logo={null} />
        <p className="font-display text-[28px] font-bold uppercase leading-none text-navy-950 lg:text-[34px]">Época {epocaCurta()}</p>
      </div>
    }
    baixo={
      <>
        <p className="pt-1.5 text-[15px] leading-relaxed text-[#2b3a55]">
          {erro
            ? 'Não foi possível carregar o calendário neste momento. Os jogos dos seniores continuam na página da equipa.'
            : 'Ainda não há próximo jogo dos seniores marcado. Aparece aqui, com a contagem decrescente, assim que a AF Guarda publicar o calendário.'}
        </p>
        <Btn to={ROTA_JOGOS_SENIORES} tone="light" className="mt-5 h-12 w-full">
          <CalendarDays size={16} aria-hidden="true" />
          Jogos dos seniores
        </Btn>
      </>
    }
  />
);

/** Enquanto o calendário chega: o bilhete com o desenho do jogo, sem conteúdo */
const Esqueleto: React.FC = () => {
  const bloco = 'rounded bg-bone-200';
  const equipa = (
    <span className="flex flex-col items-center">
      <span className={`${ESCUDO} rounded-full bg-bone-200`} />
      <span className={`${bloco} mt-3 h-[var(--nome)] w-3/4`} />
    </span>
  );
  return (
    <Bilhete
      escalao={ESCALAO}
      cima={
        <div aria-hidden="true" className="mt-[22px] grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start motion-safe:animate-pulse">
          {equipa}
          <Contra />
          {equipa}
        </div>
      }
      baixo={
        /* Dia, hora, local, contagem e botões, com a altura que vão ter, para a página não saltar quando o jogo chega */
        <div aria-hidden="true" className="motion-safe:animate-pulse">
          <div className="flex items-end justify-between gap-4 pt-1.5">
            <span className="flex flex-col gap-2">
              <span className={`${bloco} h-3 w-16`} />
              <span className={`${bloco} h-7 w-24 lg:h-[34px] lg:w-28`} />
            </span>
            <span className="flex flex-col items-end gap-2">
              <span className={`${bloco} h-3 w-10`} />
              <span className={`${bloco} h-10 w-[104px] lg:h-12 lg:w-[124px]`} />
            </span>
          </div>
          <span className="mt-[18px] flex flex-col gap-2">
            <span className={`${bloco} h-5 w-52`} />
            <span className={`${bloco} h-5 w-48`} />
          </span>
          <span className="mb-5 mt-[18px] block h-14 rounded-md bg-bone" />
          <span className="flex flex-col gap-2.5">
            <span className="h-12 rounded-md bg-bone-200" />
            <span className="h-12 rounded-md bg-bone" />
          </span>
        </div>
      }
    />
  );
};

/** Primeiro ecrã: o lema do clube sobre o estádio e, num bilhete, o próximo jogo dos seniores */
export const DiaDeJogo: React.FC<Props> = ({ jogos, aCarregar, erro, transmissao }) => {
  // À meia-noite volta a escolher o jogo e a frase, para a página aberta não dizer «Amanhã» no próprio dia
  const [dia, setDia] = useState(hojeISO);
  useEffect(() => {
    let id = 0;
    const agendar = () => {
      const d = new Date();
      const ate = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() - d.getTime();
      id = window.setTimeout(() => {
        const hoje = hojeISO();
        // Se disparar antes da meia-noite (relógio acertado para trás), o dia é o mesmo e volta a agendar
        if (hoje === dia) agendar();
        else setDia(hoje);
      }, ate + 500);
    };
    agendar();
    return () => window.clearTimeout(id);
  }, [dia]);

  const proximo = proximos(jogos, ESCALAO)[0];
  // A segunda frase só aparece quando o jogo real a torna verdadeira
  const frase = !aCarregar && proximo ? fraseDoJogo(proximo) : null;

  return (
    <section className="relative overflow-hidden bg-navy-950 text-white [--foco:#FFD700] lg:flex lg:min-h-[720px] lg:items-center" aria-busy={aCarregar}>
      <img
        src={FOTO}
        alt=""
        decoding="async"
        className="absolute inset-x-0 top-0 h-[400px] w-full object-cover object-[45%_60%] lg:h-full"
      />
      <div aria-hidden="true" style={VEU_TELEMOVEL} className="absolute inset-x-0 top-0 h-[400px] lg:hidden" />
      <div aria-hidden="true" style={VEU_ECRA} className="absolute inset-0 hidden lg:block" />

      <Wrap className="relative pb-8 pt-[168px] lg:grid lg:grid-cols-[minmax(0,1fr)_440px] lg:items-center lg:gap-[72px] lg:py-12">
        <div>
          <h1 className="text-balance font-display text-[58px] font-bold uppercase leading-[0.9] tracking-[-0.01em] lg:text-[clamp(72px,7.5vw,96px)]">
            Juntos <span className="block text-yellow-400">e fortes.</span>
          </h1>
          <p className="mt-4 max-w-[38ch] text-base leading-[1.55] text-white/[0.86] lg:mt-7 lg:text-[19px]">
            Desde 10 de outubro de 1962, de azul e amarelo.{frase && ` ${frase}`}
          </p>
          <Link
            to="/clube#historia"
            className="mt-[30px] hidden items-center gap-1.5 rounded-sm text-[15px] font-semibold leading-none text-white underline decoration-yellow-400 decoration-2 underline-offset-[6px] transition-colors hover:text-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--foco)] lg:inline-flex"
          >
            A história do clube
            <ChevronRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {aCarregar ? <Esqueleto /> : proximo ? <Proximo jogo={proximo} transmissao={transmissao} /> : <SemJogo erro={erro} />}
      </Wrap>
    </section>
  );
};
