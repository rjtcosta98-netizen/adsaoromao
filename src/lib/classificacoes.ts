import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { epocaDesportiva } from './epoca';

/**
 * Classificações da época corrente, sincronizadas do zerozero para a tabela
 * `classificacoes`. Como em `jogos.ts`, o pedido faz-se uma vez por
 * carregamento e as páginas partilham o resultado.
 */

export interface LinhaClassificacao {
  edicao_id: number | null;
  escalao: string | null;
  escalao_ordem: number | null;
  competicao: string | null;
  epoca: string | null;
  posicao: number;
  equipa: string;
  equipa_logo: string | null;
  pontos: number;
  jogos: number;
  vitorias: number;
  empates: number;
  derrotas: number;
  diferenca_golos: number;
}

const COLUNAS =
  'edicao_id, escalao, escalao_ordem, competicao, epoca, posicao, equipa, equipa_logo, pontos, jogos, vitorias, empates, derrotas, diferenca_golos';

export const ehADSR = (nome: string) => /s[ãa]o rom[ãa]o|s\. rom[ãa]o/i.test(nome);

let pedido: Promise<LinhaClassificacao[] | null> | null = null;

function carregarClassificacoes(): Promise<LinhaClassificacao[] | null> {
  if (!pedido) {
    pedido = Promise.resolve(
      supabase
        .from('classificacoes')
        .select(COLUNAS)
        .eq('epoca', epocaDesportiva())
        .not('escalao', 'is', null)
        .order('escalao_ordem', { ascending: true })
        .order('posicao', { ascending: true }),
    ).then(({ data, error }) => {
      if (error) {
        pedido = null;
        return null;
      }
      return (data ?? []) as LinhaClassificacao[];
    });
  }
  return pedido;
}

export function useClassificacoes() {
  const [estado, setEstado] = useState<{ linhas: LinhaClassificacao[]; aCarregar: boolean; erro: boolean }>({
    linhas: [],
    aCarregar: true,
    erro: false,
  });

  useEffect(() => {
    let vivo = true;
    carregarClassificacoes().then((linhas) => {
      if (vivo) setEstado({ linhas: linhas ?? [], aCarregar: false, erro: linhas === null });
    });
    return () => {
      vivo = false;
    };
  }, []);

  return estado;
}

/**
 * Um escalão pode ter várias competições em simultâneo (1ª fase, 2ª fase, taça).
 * A relevante é aquela em que a ADSR já disputou mais jogos; em caso de empate,
 * a edição mais recente (id maior).
 */
function escolherEdicao(linhas: LinhaClassificacao[]): number | null {
  const porEdicao = new Map<number, number>();

  for (const l of linhas) {
    if (l.edicao_id === null) continue;
    if (!porEdicao.has(l.edicao_id)) porEdicao.set(l.edicao_id, 0);
    if (ehADSR(l.equipa)) porEdicao.set(l.edicao_id, l.jogos);
  }

  let melhor: number | null = null;
  let melhorJogos = -1;

  for (const [id, jogos] of porEdicao) {
    if (jogos > melhorJogos || (jogos === melhorJogos && melhor !== null && id > melhor)) {
      melhor = id;
      melhorJogos = jogos;
    }
  }

  return melhor;
}

/** Tabela da competição principal de um escalão, já ordenada por posição */
export function tabelaDoEscalao(linhas: LinhaClassificacao[], escalao: string): LinhaClassificacao[] {
  const doEscalao = linhas.filter((l) => l.escalao === escalao);
  const edicao = escolherEdicao(doEscalao);
  return edicao === null ? doEscalao : doEscalao.filter((l) => l.edicao_id === edicao);
}

/** Escalões com classificação, pela ordem do zerozero */
export function escaloesDasClassificacoes(linhas: LinhaClassificacao[]): string[] {
  const vistos = new Map<string, number>();
  for (const l of linhas) if (l.escalao) vistos.set(l.escalao, l.escalao_ordem ?? 99);
  return [...vistos.entries()].sort((a, b) => a[1] - b[1]).map(([nome]) => nome);
}
