import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useLocation, useParams } from 'react-router-dom';
import { Band, Btn, Wrap } from './ui/kit';
import { proximos, resultados, useJogos } from '../lib/jogos';
import { tabelaDoEscalao, useClassificacoes } from '../lib/classificacoes';
import { SEPARADORES, escalaoPorSlug, type DadosEquipa, type Escalao, type Separador } from './equipas/dados';
import { Topo } from './equipas/Topo';
import { Cabecalho } from './equipas/Cabecalho';
import { Separadores } from './equipas/Separadores';
import { PainelPlantel } from './equipas/PainelPlantel';
import { PainelJogos } from './equipas/PainelJogos';
import { PainelClassificacao } from './equipas/PainelClassificacao';
import { PainelEquipaTecnica } from './equipas/PainelEquipaTecnica';
import { PainelTrofeus } from './equipas/PainelTrofeus';

const PAINEIS: Record<Separador, React.FC<{ d: DadosEquipa }>> = {
  plantel: PainelPlantel,
  jogos: PainelJogos,
  classificacao: PainelClassificacao,
  'equipa-tecnica': PainelEquipaTecnica,
  trofeus: PainelTrofeus,
};

const ehSeparador = (id: string): id is Separador => SEPARADORES.some((s) => s.id === id);

/** Página de um escalão: cabeçalho, separadores e o painel escolhido no hash */
const Equipa: React.FC<{ escalao: Escalao; ativo: Separador }> = ({ escalao, ativo }) => {
  const jogos = useJogos();
  const classificacoes = useClassificacoes();

  // O painel desce até ficar logo abaixo dos separadores, que continuam à vista
  const navRef = useRef<HTMLElement>(null);
  const [margem, setMargem] = useState(0);
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    setMargem(nav.offsetHeight);
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setMargem(nav.offsetHeight));
    ro.observe(nav);
    return () => ro.disconnect();
  }, []);

  const d = useMemo<DadosEquipa>(
    () => ({
      escalao,
      proximos: proximos(jogos.jogos, escalao.zerozero),
      resultados: resultados(jogos.jogos, escalao.zerozero),
      jogosACarregar: jogos.aCarregar,
      jogosErro: jogos.erro,
      tabela: tabelaDoEscalao(classificacoes.linhas, escalao.zerozero),
      tabelaACarregar: classificacoes.aCarregar,
      tabelaErro: classificacoes.erro,
    }),
    [escalao, jogos, classificacoes],
  );

  const Painel = PAINEIS[ativo];
  return (
    <>
      <Cabecalho d={d} />
      <Separadores ref={navRef} slug={escalao.slug} ativo={ativo} />
      <div id={ativo} style={{ scrollMarginTop: margem }}>
        <Painel key={`${escalao.slug}-${ativo}`} d={d} />
      </div>
    </>
  );
};

/** Hash sem o «#»; um «%» mal formado fica como vem em vez de partir a página */
const lerHash = (hash: string) => {
  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return hash.slice(1);
  }
};

export const TeamsPage: React.FC = () => {
  const { escalao: slug } = useParams();
  const { hash } = useLocation();
  const alvo = lerHash(hash);

  // /equipas abre os Seniores; ligações antigas /equipas#juvenis-u16 vão para o escalão
  if (!slug) {
    if (escalaoPorSlug(alvo)) return <Navigate to={`/equipas/${alvo}`} replace />;
    return <Navigate to={`/equipas/seniores${ehSeparador(alvo) ? `#${alvo}` : ''}`} replace />;
  }

  const escalao = escalaoPorSlug(slug);
  if (!escalao) {
    return (
      <div className="bg-bone">
        <section className="bg-navy-950 pb-7 pt-5 text-white md:pb-10 md:pt-7">
          <Wrap>
            <Topo />
          </Wrap>
        </section>
        <Band tom="bone">
          <h2 className="font-display text-[clamp(26px,3vw,34px)] font-bold uppercase leading-none text-navy-900">
            Escalão não encontrado
          </h2>
          <p className="mt-3 max-w-[60ch] text-base text-mut">
            Não encontrámos esse escalão. Escolhe um dos escalões acima ou abre a equipa principal.
          </p>
          <Btn to="/equipas/seniores" className="mt-6">
            Ver os Seniores
          </Btn>
        </Band>
      </div>
    );
  }

  return (
    <div className="bg-bone">
      <Equipa escalao={escalao} ativo={ehSeparador(alvo) ? alvo : 'plantel'} />
    </div>
  );
};
