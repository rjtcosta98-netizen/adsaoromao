import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Link2 } from 'lucide-react';
import { Wrap } from '../ui/kit';
import { ehADSR } from '../../lib/classificacoes';
import { dataCurta, desfecho } from '../../lib/jogos';
import { epocaCurta } from '../../lib/epoca';
import { useEditavel } from '../../lib/conteudo';
import { chaveEquipa } from '../../lib/reservas';
import { FOTO_SENIORES, cartazes, plantelPorPosicao, treinadores, type DadosEquipa } from './dados';
import { fontesFotoGrupo } from './fotoGrupo';
import { FOCO, contar, juntar } from './pecas';
import { Topo } from './Topo';

const DESFECHO = { V: 'Vitória', E: 'Empate', D: 'Derrota' } as const;

// Anel por dentro: no telemóvel a fotografia vai de ponta a ponta e o anel de fora ficava cortado
const FOCO_DENTRO =
  'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-yellow-400';

interface StatProps {
  rotulo: string;
  valor: string;
  nota: React.ReactNode;
  aCarregar: boolean;
  primeiro?: boolean;
}

const Stat: React.FC<StatProps> = ({ rotulo, valor, nota, aCarregar, primeiro = false }) => (
  <div
    className={`flex min-w-0 flex-col gap-[5px] pr-3 pt-3.5 md:pr-7 md:pt-4 ${
      primeiro ? '' : 'border-l border-white/[0.16] pl-3.5 md:pl-7'
    }`}
  >
    <dt className="text-[11px] font-semibold uppercase leading-[1.2] tracking-[0.08em] text-white/75">{rotulo}</dt>
    {aCarregar ? (
      <dd aria-hidden="true" className="h-[46px] w-44 max-w-full rounded bg-white/10 motion-safe:animate-pulse" />
    ) : (
      <>
        <dd className="break-words font-display text-[18px] font-bold uppercase leading-[1.15] tabular-nums md:text-[22px]">
          {valor}
        </dd>
        <dd className="text-[13px] text-white/75">{nota}</dd>
      </>
    )}
  </div>
);

/** Copia a ligação da equipa; o resultado fica no botão e é anunciado aos leitores de ecrã */
const CopiarLigacao: React.FC<{ slug: string; className?: string }> = ({ slug, className = '' }) => {
  const [estado, setEstado] = useState<'pronto' | 'copiada' | 'falhou'>('pronto');

  useEffect(() => {
    if (estado === 'pronto') return;
    const t = window.setTimeout(() => setEstado('pronto'), 2500);
    return () => window.clearTimeout(t);
  }, [estado]);

  const copiar = () => {
    // Volta ao início para um segundo toque também ser mostrado e anunciado
    setEstado('pronto');
    if (!navigator.clipboard) {
      setEstado('falhou');
      return;
    }
    navigator.clipboard.writeText(`${window.location.origin}/equipas/${slug}`).then(
      () => setEstado('copiada'),
      () => setEstado('falhou'),
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={copiar}
        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-[7px] text-[13px] font-semibold leading-[18px] text-white shadow-[inset_0_0_0_1.5px_rgba(255,255,255,0.35)] transition-shadow hover:shadow-[inset_0_0_0_1.5px_#fff] ${FOCO} ${className}`}
      >
        {estado === 'copiada' ? <Check size={15} aria-hidden="true" /> : <Link2 size={15} aria-hidden="true" />}
        {estado === 'copiada' ? 'Ligação copiada' : estado === 'falhou' ? 'Não foi possível copiar' : 'Copiar ligação'}
      </button>
      <span role="status" className="sr-only">
        {estado === 'copiada'
          ? 'Ligação da equipa copiada.'
          : estado === 'falhou'
            ? 'Não foi possível copiar a ligação. Copia o endereço na barra do navegador.'
            : ''}
      </span>
    </>
  );
};

/** Capa da equipa: escalões, fotografia de grupo, nome e os dois números da época */
export const Cabecalho: React.FC<{ d: DadosEquipa }> = ({ d }) => {
  const editavel = useEditavel(chaveEquipa(d.escalao.slug));
  const e = { ...d.escalao, secoes: editavel.secoes };
  // A capa não volta a montar ao mudar de escalão (o foco fica no escalão escolhido),
  // por isso as falhas guardam o escalão a que pertencem
  const [fotoFalhou, setFotoFalhou] = useState<string | null>(null);
  const foto = e.formacao ? cartazes(e)[0]?.image : FOTO_SENIORES;
  // Fotografia de grupo; se falhar, volta o cabeçalho de antes
  const [grupoFalhou, setGrupoFalhou] = useState<string | null>(null);
  const grupo = grupoFalhou === e.slug ? null : editavel.foto;

  const competicao = d.tabela[0]?.competicao ?? d.proximos[0]?.competicao ?? d.resultados[0]?.competicao ?? null;
  const nomesTreinadores = treinadores(e).map((m) => m.name);
  const jogadores = e.formacao ? 0 : plantelPorPosicao(e).reduce((n, g) => n + g.jogadores.length, 0);
  const nCartazes = e.formacao ? cartazes(e).length : 0;
  const linha = [
    competicao,
    nomesTreinadores.length ? `${nomesTreinadores.length > 1 ? 'Treinadores' : 'Treinador'} ${juntar(nomesTreinadores)}` : null,
    jogadores ? `${jogadores} jogadores` : null,
    nCartazes ? `${contar(nCartazes, 'cartaz', 'cartazes')} do plantel` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  // Classificação
  const adsr = d.tabela.find((l) => ehADSR(l.equipa));
  let classValor = 'Sem classificação';
  let classNota: React.ReactNode = 'Ainda sem tabela nesta época';
  if (d.tabelaErro) {
    classValor = 'Sem dados';
    classNota = 'Não foi possível carregar a classificação';
  } else if (d.tabela.length) {
    if (adsr) classValor = `${adsr.posicao}º lugar · ${adsr.pontos} pts`;
    classNota = (
      <Link
        to={`/equipas/${e.slug}#classificacao`}
        replace
        className={`rounded underline decoration-white/35 underline-offset-[3px] transition-colors hover:text-white hover:decoration-white ${FOCO}`}
      >
        Ver tabela completa
      </Link>
    );
  }

  // Último jogo
  const ultimo = d.resultados[0];
  const erroJogos = 'Não foi possível carregar os jogos';

  const fontes = grupo && fontesFotoGrupo(grupo.ficheiro);

  return (
    <section className="bg-navy-950 pt-5 text-white md:pt-7" aria-labelledby="equipa-nome">
      <Wrap>
        <Topo atual={e} />
        {/* A fotografia ocupa a largura do conteúdo em 2:1; no telemóvel vai de ponta a ponta e inteira */}
        {grupo && fontes && (
          <a
            key={e.slug}
            href={fontes.grande}
            target="_blank"
            rel="noopener noreferrer"
            className={`-mx-5 mt-[18px] block cursor-zoom-in overflow-hidden bg-navy-900 md:mx-0 md:mt-6 md:rounded-lg ${FOCO_DENTRO}`}
          >
            <img
              src={fontes.grande}
              srcSet={fontes.pequena ? `${fontes.pequena} 800w, ${fontes.grande} 1600w` : undefined}
              sizes="(min-width: 1280px) 1152px, (min-width: 768px) calc(100vw - 80px), 100vw"
              width={1600}
              height={grupo.altura}
              alt={`Plantel dos ${e.idade ? `${e.nome} (${e.idade})` : e.nome} da AD São Romão`}
              onError={() => setGrupoFalhou(e.slug)}
              className="h-auto w-full transition-transform duration-300 motion-safe:hover:scale-[1.02] md:aspect-[2/1] md:object-cover"
              style={{ objectPosition: `center ${grupo.foco}` }}
            />
            <span className="sr-only">, abre em tamanho real</span>
          </a>
        )}
      </Wrap>

      <div className="relative overflow-hidden pb-7 md:pb-10">
        {!grupo && foto && fotoFalhou !== e.slug && (
          <div aria-hidden="true" className="absolute inset-y-0 right-0 hidden w-[46%] md:block">
            <img
              src={foto}
              alt=""
              onError={() => setFotoFalhou(e.slug)}
              className="absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition: e.formacao ? 'center 20%' : 'center 30%' }}
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,#021A3C,rgba(2,26,60,0.15))]" />
          </div>
        )}
        {/* Nome e linha à esquerda, os dois números à direita. No telemóvel os números vêm
            por baixo do nome e o botão de copiar fecha a capa: há um botão para cada caso,
            para a ordem do teclado seguir a do ecrã. */}
        <Wrap className="relative flex flex-col pt-5 md:pt-7 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-12">
          <div className="contents md:block">
            <h2 id="equipa-nome" className="font-display text-[clamp(54px,6.4vw,88px)] font-bold uppercase leading-[0.95]">
              {e.nome} <span className="whitespace-nowrap text-yellow-400">{e.idade ?? epocaCurta()}</span>
            </h2>
            <div className="contents md:mt-3.5 md:flex md:flex-wrap md:items-center md:gap-x-5 md:gap-y-3">
              {linha && <p className="mt-2.5 text-[14px] text-white/75 md:mt-0 md:text-[15px]">{linha}</p>}
              <CopiarLigacao key={e.slug} slug={e.slug} className="hidden md:inline-flex" />
            </div>
          </div>
          <dl className="mt-[18px] grid grid-cols-2 border-t border-white/[0.16] md:mt-6 lg:mt-0 lg:grid-cols-[repeat(2,auto)]">
            <Stat primeiro rotulo="Classificação" aCarregar={d.tabelaACarregar} valor={classValor} nota={classNota} />
            <Stat
              rotulo="Último jogo"
              aCarregar={d.jogosACarregar}
              valor={d.jogosErro ? 'Sem dados' : ultimo ? `${ultimo.golos_adsr}–${ultimo.golos_adversario} ${ultimo.adversario}` : 'Ainda sem jogos'}
              nota={
                d.jogosErro
                  ? erroJogos
                  : ultimo
                    ? `${DESFECHO[desfecho(ultimo)]} · ${ultimo.casa ? 'Casa' : 'Fora'} · ${dataCurta(ultimo.data)}`
                    : 'Sem resultados nesta época'
              }
            />
          </dl>
          <CopiarLigacao key={e.slug} slug={e.slug} className="mt-[18px] self-start md:hidden" />
        </Wrap>
      </div>
    </section>
  );
};
