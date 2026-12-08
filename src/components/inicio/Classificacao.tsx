import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, ExternalLink } from 'lucide-react';
import { LOGO_URL, TEAM_LOGOS } from '../../constants';
import { Band, Card, Tag, Title } from '../ui/kit';
import {
  ehADSR,
  escaloesDasClassificacoes,
  tabelaDoEscalao,
  useClassificacoes,
  type LinhaClassificacao,
} from '../../lib/classificacoes';
import { epocaCurta, epocaDesportiva } from '../../lib/epoca';
import {
  CLUBE,
  dataCurta,
  desfecho,
  diaCurto,
  diasAte,
  equipasDoJogo,
  horaCurta,
  marcador,
  proximos,
  resultados,
  type Jogo,
} from '../../lib/jogos';
import { Desfecho } from './Desfecho';
import { rotuloEscalao } from './util';

/*
 * Classificação «Posição em destaque»: abre sempre nos Seniores, com a etiqueta
 * do escalão por cima de tudo e um menu para os outros. Um cartão navy diz onde
 * está a ADSR e a que distância dos lugares que contam; ao lado, a tabela inteira.
 */
const SENIORES = 'Seniores';

/*
 * Legenda do campeonato distrital de seniores, como já estava na classificação
 * do Início: 1.º sobe, 2.º vai à Taça de Portugal, os dois últimos descem.
 */
const ZONAS = {
  promocao: {
    pilula: 'bg-yellow-400 text-navy-950',
    amostra: 'bg-yellow-400',
    legenda: 'Campeão, promoção ao Campeonato de Portugal',
    estado: 'zona de promoção',
  },
  taca: {
    pilula: 'bg-[#2f6fd6] text-white',
    amostra: 'bg-[#2f6fd6]',
    legenda: 'Qualificação para a Taça de Portugal',
    estado: 'zona de Taça de Portugal',
  },
  descida: {
    pilula: 'bg-[#fde8e8] text-[#b42318]',
    amostra: 'bg-[#fde8e8] shadow-[inset_0_0_0_1px_#b42318]',
    legenda: 'Despromoção',
    estado: 'zona de descida',
  },
} as const;

type Zona = keyof typeof ZONAS;

function zonaDaPosicao(posicao: number, total: number, seniores: boolean): Zona | null {
  if (!seniores) return null;
  if (posicao === 1) return 'promocao';
  if (posicao === 2) return 'taca';
  if (total > 3 && posicao >= total - 1) return 'descida';
  return null;
}

/*
 * Nos escalões que vêm da FPF o edicao_id é o id da competição na FPF, não a edição do
 * zerozero, por isso liga-se à página de classificações do clube, que serve para todos.
 */
const ZEROZERO = 'https://www.zerozero.pt/equipa/ad-sao-romao/8062/classificacoes-clube';

const FOCO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900';

const pontos = (n: number) => (n === 1 ? '1 ponto' : `${n} pontos`);
const jogosEm = (n: number) => (n === 1 ? '1 jogo' : `${n} jogos`);
const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;
const unidade = (n: number) => (Math.abs(n) === 1 ? 'pt' : 'pts');
/** Sinal tipográfico: "+4", "−2", "0" */
const sinal = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');

/** "Juniores U19" -> ["Juniores", "Sub-19"] */
function partesEscalao(escalao: string): [string, string | null] {
  const m = rotuloEscalao(escalao).match(/^(.*?)\s+(Sub-\d+)$/);
  return m ? [m[1], m[2]] : [rotuloEscalao(escalao), null];
}

/** Escudo de uma equipa, como no Jornada; sem imagem nos dados (ou se não carregar), as iniciais num círculo */
const Escudo: React.FC<{ nome: string; logo: string | null; tamanho: number }> = ({ nome, logo, tamanho }) => {
  const src = ehADSR(nome) ? LOGO_URL : (logo ?? TEAM_LOGOS[nome] ?? null);
  // Há endereços do zerozero que dão 404 (Aguiar da Beira): guarda-se o que falhou para cair nas iniciais
  const [falhou, setFalhou] = useState<string | null>(null);
  if (src && falhou !== src) {
    return (
      <img
        src={src}
        alt=""
        width={tamanho}
        height={tamanho}
        loading="lazy"
        onError={() => setFalhou(src)}
        className="flex-none object-contain"
        style={{ width: tamanho, height: tamanho }}
      />
    );
  }
  const iniciais = nome
    .split(/\s+/)
    .filter((p) => p.length > 2)
    .map((p) => p[0])
    .join('')
    .slice(0, 3)
    .toUpperCase() || nome.slice(0, 2).toUpperCase();
  return (
    <span
      aria-hidden="true"
      className="inline-grid flex-none place-items-center rounded-full bg-[#0d2f63] font-bold leading-none text-white"
      style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.32 }}
    >
      {iniciais}
    </span>
  );
};

const Subtitulo: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="font-display text-[15px] font-semibold uppercase leading-none tracking-[0.04em] text-navy-900">{children}</h3>
);

interface Opcao {
  escalao: string;
  nos?: LinhaClassificacao;
}

/** Botão «Outros escalões» com o menu da posição da ADSR em cada escalão que tem tabela */
const OutrosEscaloes: React.FC<{ atual: string; opcoes: Opcao[]; escolher: (escalao: string) => void }> = ({
  atual,
  opcoes,
  escolher,
}) => {
  const [aberto, setAberto] = useState(false);
  // Item que recebe o foco ao abrir (o escalão atual, ou o último com a seta para cima)
  const [alvo, setAlvo] = useState(0);
  const raiz = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const itens = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const atualIdx = Math.max(0, opcoes.findIndex((o) => o.escalao === atual));

  const abrir = (indice: number) => {
    setAlvo(indice);
    setAberto(true);
  };
  const fechar = (devolverFoco: boolean) => {
    setAberto(false);
    if (devolverFoco) botao.current?.focus();
  };

  useEffect(() => {
    if (aberto) itens.current[alvo]?.focus();
  }, [aberto, alvo]);

  // Clique fora fecha; se o foco estava no menu e o clique não o levou a outro sítio, volta ao botão
  useEffect(() => {
    if (!aberto) return;
    const fora = (ev: PointerEvent) => {
      if (raiz.current?.contains(ev.target as Node)) return;
      const focoNoMenu = raiz.current?.contains(document.activeElement) ?? false;
      setAberto(false);
      if (focoNoMenu) {
        window.setTimeout(() => {
          if (document.activeElement === document.body) botao.current?.focus({ preventScroll: true });
        }, 0);
      }
    };
    document.addEventListener('pointerdown', fora);
    return () => document.removeEventListener('pointerdown', fora);
  }, [aberto]);

  const teclaNoBotao = (ev: React.KeyboardEvent) => {
    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      abrir(atualIdx);
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      abrir(opcoes.length - 1);
    }
  };

  const teclaNoMenu = (ev: React.KeyboardEvent) => {
    const agora = itens.current.findIndex((el) => el === document.activeElement);
    const ir = (i: number) => {
      ev.preventDefault();
      itens.current[(i + opcoes.length) % opcoes.length]?.focus();
    };
    if (ev.key === 'ArrowDown') ir(agora + 1);
    else if (ev.key === 'ArrowUp') ir(agora - 1);
    else if (ev.key === 'Home') ir(0);
    else if (ev.key === 'End') ir(opcoes.length - 1);
    else if (ev.key === 'Tab') setAberto(false);
  };

  return (
    <div
      ref={raiz}
      className="relative w-full md:w-auto"
      onKeyDown={(ev) => {
        if (ev.key === 'Escape' && aberto) {
          ev.preventDefault();
          fechar(true);
        }
      }}
    >
      <button
        ref={botao}
        type="button"
        id={`${id}-botao`}
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-controls={aberto ? `${id}-menu` : undefined}
        onClick={() => (aberto ? fechar(true) : abrir(atualIdx))}
        onKeyDown={teclaNoBotao}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-md py-[11px] pl-4 pr-3.5 font-display text-sm font-semibold uppercase leading-none tracking-[0.06em] shadow-[inset_0_0_0_1.5px_#032d61] motion-safe:transition-colors md:w-auto ${
          aberto ? 'bg-navy-900 text-white' : 'bg-white text-navy-900 hover:bg-[#e6ecf7]'
        } ${FOCO}`}
      >
        Outros escalões
        <ChevronDown size={16} aria-hidden="true" className={`motion-safe:transition-transform ${aberto ? 'rotate-180' : ''}`} />
      </button>

      {aberto && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 rounded-lg border border-line bg-white p-1.5 shadow-[0_18px_50px_rgba(3,21,58,0.2)] md:left-auto md:w-[320px]">
          <p id={`${id}-titulo`} className="px-2.5 pb-1.5 pt-2 text-[12px] text-mut">
            Posição da ADSR em cada escalão
          </p>
          <div id={`${id}-menu`} role="menu" aria-labelledby={`${id}-titulo`} onKeyDown={teclaNoMenu}>
            {opcoes.map((o, i) => {
              const [nome, sub] = partesEscalao(o.escalao);
              const on = o.escalao === atual;
              return (
                <button
                  key={o.escalao}
                  ref={(el) => {
                    itens.current[i] = el;
                  }}
                  type="button"
                  role="menuitemradio"
                  aria-checked={on}
                  tabIndex={-1}
                  onClick={() => {
                    escolher(o.escalao);
                    fechar(true);
                  }}
                  className={`grid w-full grid-cols-[minmax(0,1fr)_auto_18px] items-center gap-3 rounded-md p-2.5 text-left text-[15px] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-navy-900 ${
                    on ? 'bg-[#e6ecf7]' : 'hover:bg-bone'
                  }`}
                >
                  <span className="min-w-0">
                    <b className="font-semibold text-ink">{nome}</b>
                    {sub && <span className="ml-1.5 text-[13px] text-mut">{sub}</span>}
                  </span>
                  <span className="flex items-baseline gap-1.5 whitespace-nowrap text-[12.5px] tabular-nums text-mut">
                    {o.nos && (
                      <>
                        <b className="font-display text-base font-semibold leading-none text-navy-900">{o.nos.posicao}.º</b>
                        {o.nos.pontos} {unidade(o.nos.pontos)}
                      </>
                    )}
                  </span>
                  <span className="grid place-items-center text-navy-900">{on && <Check size={16} aria-hidden="true" />}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

interface Distancia {
  rotulo: string;
  linha: LinhaClassificacao;
  /** Pontos da ADSR menos os dessa equipa */
  diferenca: number;
}

/** Nos Seniores: ao 1.º lugar, à Taça (2.º) e acima da descida; na formação: ao 1.º e aos vizinhos */
function distancias(tabela: LinhaClassificacao[], nos: LinhaClassificacao, seniores: boolean): Distancia[] {
  const i = tabela.indexOf(nos);
  const n = tabela.length;
  const lista: Distancia[] = [];
  const junta = (rotulo: string, j: number) => {
    const linha = tabela[j];
    if (linha && j !== i) lista.push({ rotulo, linha, diferenca: nos.pontos - linha.pontos });
  };

  if (i === 0) {
    junta('Sobre o 2.º lugar', 1);
    junta('Sobre o 3.º lugar', 2);
    return lista;
  }
  junta('Para o 1.º lugar', 0);
  if (seniores) {
    if (i > 1) junta('Para a Taça de Portugal', 1);
    if (n > 3) {
      // Índice do primeiro lugar de descida (o 13.º num campeonato de 14)
      const descida = n - 2;
      if (i < descida) junta('Acima da descida', descida);
      else if (descida - 1 > 1) junta('Para sair da descida', descida - 1);
    }
  } else {
    if (i > 1) junta(`Para o ${tabela[i - 1].posicao}.º lugar`, i - 1);
    if (i < n - 1) junta(`Sobre o ${tabela[i + 1].posicao}.º lugar`, i + 1);
  }
  return lista;
}

const Forma: React.FC<{ jogos: Jogo[]; escalao: string; aCarregar: boolean; erro: boolean }> = ({ jogos, escalao, aCarregar, erro }) => {
  // Sem jogos por erro não há forma a mostrar; a mensagem fica só nos próximos jogos
  if (erro) return null;
  // Os cinco últimos, do mais antigo para o mais recente
  const forma = resultados(jogos, escalao).slice(0, 5).reverse();
  return (
    <div className="mt-[18px] flex flex-wrap items-center justify-between gap-3">
      <span className="font-display text-sm font-semibold uppercase leading-none tracking-[0.06em] text-white/80">Forma</span>
      {aCarregar ? null : forma.length > 0 ? (
        <span className="flex flex-wrap gap-1.5">
          <span className="sr-only">
            {forma.length === 1 ? 'Último jogo:' : `Últimos ${forma.length} jogos, do mais antigo para o mais recente:`}
          </span>
          {forma.map((j) => (
            <Desfecho key={j.zz_match_id} d={desfecho(j)} detalhe={`${equipasDoJogo(j).join(' × ')}, ${marcador(j)}, ${dataCurta(j.data)}`} />
          ))}
        </span>
      ) : (
        <span className="text-[14.5px] text-white/75">Ainda sem jogos realizados.</span>
      )}
    </div>
  );
};

/** Cartão navy: posição da ADSR, pontos, distâncias e forma */
const Destaque: React.FC<{
  tabela: LinhaClassificacao[];
  escalao: string;
  seniores: boolean;
  jogos: Jogo[];
  aCarregarJogos: boolean;
  erroJogos: boolean;
  className: string;
}> = ({ tabela, escalao, seniores, jogos, aCarregarJogos, erroJogos, className }) => {
  const nos = tabela.find((l) => ehADSR(l.equipa));
  // Antes da 1.ª jornada a tabela vem toda a zeros, pela ordem da FPF: essa posição não diz nada
  const semJogos = tabela.every((l) => l.jogos === 0);
  const lista = nos && !semJogos ? distancias(tabela, nos, seniores) : [];
  return (
    <div className={`rounded-lg bg-navy-950 p-5 text-white shadow-[0_22px_50px_rgba(2,26,60,0.22)] [--foco:#FFD700] md:p-6 ${className}`}>
      <div className="flex items-center gap-3">
        <Escudo nome={CLUBE} logo={LOGO_URL} tamanho={52} />
        <div className="min-w-0">
          <b className="block font-display text-lg font-bold uppercase leading-[1.1] tracking-[0.02em]">{CLUBE}</b>
          <span className="text-[13px] text-white/75">
            {rotuloEscalao(escalao)} · {plural(tabela.length, 'equipa', 'equipas')}
          </span>
        </div>
      </div>

      {nos && semJogos ? (
        <p className="mt-5 text-[15px] text-white/75">Ainda sem jogos disputados nesta competição.</p>
      ) : nos ? (
        <>
          <div className="mt-[22px] flex flex-wrap items-end gap-x-[18px] gap-y-3">
            <p className="flex items-start font-display text-[84px] font-bold leading-[0.82] tracking-[-0.02em] tabular-nums sm:text-[104px]">
              {nos.posicao}
              <span className="ml-[3px] text-[0.36em] leading-none text-yellow-400">.º</span>
            </p>
            <p className="flex flex-col gap-[3px] pb-0.5 text-sm tabular-nums text-white/80">
              <b className="mb-1 font-display text-xl font-semibold uppercase leading-none tracking-[0.05em] text-white">Lugar</b>
              <span>
                {pontos(nos.pontos)} em {jogosEm(nos.jogos)}
              </span>
              <span aria-hidden="true">
                {nos.vitorias}V · {nos.empates}E · {nos.derrotas}D · DG {sinal(nos.diferenca_golos)}
              </span>
              <span className="sr-only">
                {plural(nos.vitorias, 'vitória', 'vitórias')}, {plural(nos.empates, 'empate', 'empates')}, {plural(nos.derrotas, 'derrota', 'derrotas')}, diferença de golos{' '}
                {sinal(nos.diferenca_golos)}
              </span>
            </p>
          </div>

          {lista.length > 0 && (
            <ul className="mt-[22px] border-t border-white/15">
              {lista.map((d) => (
                <li key={d.rotulo} className="flex items-center justify-between gap-3 border-b border-white/15 py-[11px]">
                  <span className="flex min-w-0 flex-col text-sm font-semibold leading-[1.3]">
                    {d.rotulo}
                    <small className="text-[12.5px] font-normal text-white/70">
                      {d.linha.equipa} · {d.linha.posicao}.º
                    </small>
                  </span>
                  <b
                    className={`whitespace-nowrap font-display text-[26px] font-semibold leading-none tabular-nums ${
                      d.diferenca > 0 ? 'text-yellow-400' : ''
                    }`}
                  >
                    {sinal(d.diferenca)}
                    <small className="ml-1 font-sans text-[13px] font-medium text-white/70">{unidade(d.diferenca)}</small>
                  </b>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <p className="mt-5 text-[15px] text-white/75">A {CLUBE} não aparece nesta tabela.</p>
      )}

      <Forma jogos={jogos} escalao={escalao} aCarregar={aCarregarJogos} erro={erroJogos} />
    </div>
  );
};

/** Um jogo: data em coluna, escudo do adversário, casa ou fora e a hora */
const LinhaJogo: React.FC<{ j: Jogo }> = ({ j }) => {
  const [dia, mes] = dataCurta(j.data).split(' ');
  const hoje = diasAte(j.data) === 0;
  const hora = horaCurta(j.hora);
  const taca = /ta[çc]a/i.test(j.competicao ?? '');
  return (
    <li className="grid grid-cols-[46px_28px_minmax(0,1fr)_auto] items-center gap-x-3 border-t border-line py-2.5">
      <time dateTime={j.data} className="flex flex-col items-center leading-[1.1]">
        <span
          className={`text-[10.5px] font-bold uppercase tracking-[0.08em] ${hoje ? 'rounded-[3px] bg-yellow-400 px-1 py-0.5 text-navy-950' : 'text-mut'}`}
        >
          {hoje ? 'Hoje' : diaCurto(j.data)}
        </span>
        <b className="font-display text-[22px] font-semibold leading-none text-navy-900">{dia}</b>
        <span className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-mut">{mes}</span>
      </time>
      <Escudo nome={j.adversario} logo={j.adversario_logo} tamanho={28} />
      <span className="flex min-w-0 flex-col">
        <b className="text-[15px] font-semibold leading-tight">{j.adversario}</b>
        <span className="text-[13px] text-mut">
          {j.casa ? 'Em casa' : 'Fora'}
          {hora && ` · ${hora}`}
        </span>
      </span>
      {taca ? <Tag variant="soft">Taça</Tag> : <span />}
    </li>
  );
};

const ProximosJogos: React.FC<{ jogos: Jogo[]; escalao: string; aCarregar: boolean; erro: boolean; className: string }> = ({
  jogos,
  escalao,
  aCarregar,
  erro,
  className,
}) => {
  const lista = proximos(jogos, escalao).slice(0, 3);
  return (
    <Card className={`px-4 pb-1.5 pt-[18px] md:px-5 md:pb-2 md:pt-5 ${className}`}>
      <Subtitulo>Próximos jogos</Subtitulo>
      {aCarregar ? null : lista.length > 0 ? (
        <ul className="mt-3">
          {lista.map((j) => (
            <LinhaJogo key={j.zz_match_id} j={j} />
          ))}
        </ul>
      ) : (
        <p className="pb-3.5 pt-3 text-[14.5px] text-mut">
          {erro ? 'Não foi possível carregar os jogos neste momento.' : 'Sem jogos marcados.'}
        </p>
      )}
    </Card>
  );
};

const TH = 'px-2 pb-2.5 pt-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-mut';
const EXTRA = 'hidden sm:table-cell';

const Tabela: React.FC<{ tabela: LinhaClassificacao[]; seniores: boolean; legenda: string }> = ({ tabela, seniores, legenda }) => {
  const total = tabela.length;
  const iNos = tabela.findIndex((l) => ehADSR(l.equipa));
  return (
    <table className="w-full table-fixed border-collapse text-[14.5px] tabular-nums sm:text-[15px]">
      <caption className="sr-only">{legenda}</caption>
      <thead>
        <tr>
          <th scope="col" className={`${TH} w-11 pl-2.5 text-center sm:w-[52px] sm:pl-4`}>#</th>
          <th scope="col" className={`${TH} text-left`}>Clube</th>
          <th scope="col" className={`${TH} w-11 text-center`}><abbr title="Jogos" className="no-underline">J</abbr></th>
          <th scope="col" className={`${TH} ${EXTRA} w-11 text-center`}><abbr title="Vitórias" className="no-underline">V</abbr></th>
          <th scope="col" className={`${TH} ${EXTRA} w-11 text-center`}><abbr title="Empates" className="no-underline">E</abbr></th>
          <th scope="col" className={`${TH} ${EXTRA} w-11 text-center`}><abbr title="Derrotas" className="no-underline">D</abbr></th>
          <th scope="col" className={`${TH} ${EXTRA} w-[54px] text-center`}><abbr title="Diferença de golos" className="no-underline">DG</abbr></th>
          <th scope="col" className={`${TH} w-12 pr-3 text-center sm:w-[60px] sm:pr-4`}><abbr title="Pontos" className="no-underline">Pts</abbr></th>
        </tr>
      </thead>
      <tbody>
        {tabela.map((l, i) => {
          const nos = i === iNos;
          const z = zonaDaPosicao(l.posicao, total, seniores);
          // A linha navy leva a linha de cima da seguinte, para não ficar um fio claro colado ao navy
          const td = `border-t px-2 py-[7px] ${nos || (iNos >= 0 && i === iNos + 1) ? 'border-navy-900' : 'border-line'}`;
          return (
            <tr key={`${l.edicao_id}-${l.equipa}`} className={nos ? 'bg-navy-900 font-bold text-white' : 'text-[#33415c]'}>
              <td className={`${td} pl-2.5 text-center sm:pl-4`}>
                <span
                  title={z ? ZONAS[z].legenda : undefined}
                  className={`inline-grid h-[26px] min-w-[26px] place-items-center rounded-md px-1 text-[13px] font-semibold leading-none ${
                    z ? ZONAS[z].pilula : nos ? 'text-white' : 'text-mut'
                  }`}
                >
                  {l.posicao}
                </span>
                {z && <span className="sr-only">, {ZONAS[z].estado}</span>}
              </td>
              <th scope="row" className={`${td} text-left ${nos ? 'font-bold text-white' : 'font-medium text-ink'}`}>
                <span className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                  <Escudo nome={l.equipa} logo={l.equipa_logo} tamanho={22} />
                  <span className="min-w-0 leading-tight">{l.equipa}</span>
                </span>
              </th>
              <td className={`${td} text-center`}>{l.jogos}</td>
              <td className={`${td} ${EXTRA} text-center`}>{l.vitorias}</td>
              <td className={`${td} ${EXTRA} text-center`}>{l.empates}</td>
              <td className={`${td} ${EXTRA} text-center`}>{l.derrotas}</td>
              <td className={`${td} ${EXTRA} text-center`}>{sinal(l.diferenca_golos)}</td>
              <td className={`${td} pr-3 text-center font-bold sm:pr-4 ${nos ? 'text-yellow-400' : 'text-ink'}`}>{l.pontos}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

const Legenda: React.FC<{ total: number }> = ({ total }) => (
  <ul className="flex flex-wrap gap-x-[18px] gap-y-2 text-[12.5px] text-mut">
    {(Object.keys(ZONAS) as Zona[])
      .filter((z) => z !== 'descida' || total > 3)
      .map((z) => (
        <li key={z} className="flex items-center gap-[7px]">
          <span aria-hidden="true" className={`h-3 w-3 flex-none rounded-[3px] ${ZONAS[z].amostra}`} />
          {ZONAS[z].legenda}
        </li>
      ))}
  </ul>
);

/** Classificação com a posição da ADSR em destaque; abre nos Seniores e troca de escalão no menu */
export const Classificacao: React.FC<{ jogos: Jogo[]; aCarregarJogos: boolean; erroJogos: boolean }> = ({
  jogos,
  aCarregarJogos,
  erroJogos,
}) => {
  const { linhas, aCarregar, erro } = useClassificacoes();
  // Sem classificação nem jogos fica uma só mensagem, a toda a largura, em vez de duas
  const tudoFalhou = erro && erroJogos;
  const [escalao, setEscalao] = useState(SENIORES);
  const seniores = escalao === SENIORES;
  const tabela = tabelaDoEscalao(linhas, escalao);
  const competicao = tabela[0]?.competicao ?? null;
  const comJogos = tabela.some((l) => l.jogos > 0);
  const epoca = epocaCurta(tabela[0]?.epoca ?? epocaDesportiva());

  // A ordem do zerozero (escalao_ordem) põe os Benjamins primeiro: no menu os Seniores vêm à cabeça
  const opcoes: Opcao[] = escaloesDasClassificacoes(linhas)
    .reverse()
    .map((e) => {
      const t = tabelaDoEscalao(linhas, e);
      return { escalao: e, nos: t.some((l) => l.jogos > 0) ? t.find((l) => ehADSR(l.equipa)) : undefined };
    });
  // Os Seniores ficam sempre no menu, mesmo sem tabela, para haver caminho de volta à vista por defeito
  if (!opcoes.some((o) => o.escalao === SENIORES)) opcoes.unshift({ escalao: SENIORES });
  const haOutros = opcoes.some((o) => o.escalao !== escalao);

  const grelha = 'grid items-start gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-[360px_minmax(0,1fr)] xl:grid-cols-[400px_minmax(0,1fr)]';

  return (
    <Band tom="bone" id="classificacao">
      <Title>Classificação</Title>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 md:mb-5">
        <p aria-live="polite" className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3.5 gap-y-2">
          <span className="whitespace-nowrap rounded bg-yellow-400 px-2.5 py-[7px] text-[12px] font-bold uppercase leading-none tracking-[0.08em] text-navy-950">
            {rotuloEscalao(escalao)}
          </span>
          {competicao && (
            <span className="font-display text-base font-semibold uppercase leading-tight tracking-[0.03em] text-navy-900">{competicao}</span>
          )}
          <span className="whitespace-nowrap text-[13px] text-mut">Época {epoca}</span>
        </p>
        {haOutros && <OutrosEscaloes atual={escalao} opcoes={opcoes} escolher={setEscalao} />}
      </div>

      {aCarregar ? (
        <div aria-busy="true" className={grelha}>
          <div className="h-[420px] rounded-lg bg-navy-950/[0.08] motion-safe:animate-pulse" />
          <div className="h-[420px] rounded-lg bg-navy-900/[0.06] motion-safe:animate-pulse lg:h-[560px]" />
        </div>
      ) : (
        // Telemóvel: cartão, tabela, próximos (a ordem do DOM). Tablet: cartão e próximos lado a lado, tabela por baixo.
        // Computador: cartão e próximos à esquerda, tabela à direita nas duas linhas.
        <div className={`${grelha} ${tabela.length > 0 ? 'lg:grid-rows-[auto_1fr]' : ''}`}>
          {tabela.length > 0 && (
            <Destaque
              tabela={tabela}
              escalao={escalao}
              seniores={seniores}
              jogos={jogos}
              aCarregarJogos={aCarregarJogos}
              erroJogos={erroJogos}
              className="md:col-start-1 md:row-start-1"
            />
          )}

          {tabela.length > 0 ? (
            <Card className="overflow-hidden md:col-span-2 md:row-start-2 lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <Tabela tabela={tabela} seniores={seniores && comJogos} legenda={`Classificação: ${rotuloEscalao(escalao)}${competicao ? `, ${competicao}` : ''}`} />
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-line p-3 sm:px-4 sm:py-3.5">
                {seniores && comJogos && <Legenda total={tabela.length} />}
                <a
                  href={ZEROZERO}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded text-[13px] font-semibold text-navy-800 underline-offset-[3px] hover:underline sm:ml-auto ${FOCO}`}
                >
                  Ver no zerozero.pt
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </div>
            </Card>
          ) : (
            <p
              className={`rounded-lg border border-line bg-white p-6 text-[15px] text-mut md:col-span-2 ${
                tudoFalhou ? '' : 'lg:col-span-1 lg:col-start-2 lg:row-start-1'
              }`}
            >
              {tudoFalhou
                ? 'Não foi possível carregar a classificação nem os jogos neste momento.'
                : erro
                  ? 'Não foi possível carregar a classificação neste momento.'
                  : `Ainda não há classificação de ${rotuloEscalao(escalao)} nesta época.`}
            </p>
          )}

          {!tudoFalhou && (
            <ProximosJogos
              jogos={jogos}
              escalao={escalao}
              aCarregar={aCarregarJogos}
              erro={erroJogos}
              className={
                tabela.length > 0
                  ? 'md:col-start-2 md:row-start-1 lg:col-start-1 lg:row-start-2'
                  : 'md:col-span-2 lg:col-span-1 lg:col-start-1 lg:row-start-1'
              }
            />
          )}
        </div>
      )}
    </Band>
  );
};
