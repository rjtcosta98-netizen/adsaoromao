import React, { useState } from 'react';
import { Band, Btn, Tag, Title } from '../ui/kit';
import { desfecho, diaCurto, equipasDoJogo, horaCurta, jogado, marcador, type Jogo } from '../../lib/jogos';
import type { DadosEquipa } from './dados';
import { DataColuna, Esqueleto, Vazio } from './pecas';

const DESFECHO = {
  V: { nome: 'Vitória', variante: 'yellow' },
  E: { nome: 'Empate', variante: 'soft' },
  D: { nome: 'Derrota', variante: 'navy' },
} as const;

/** Um jogo: data em coluna, equipas pela ordem casa × fora e, se já se jogou, o resultado */
export const LinhaJogo: React.FC<{ j: Jogo }> = ({ j }) => {
  const [casa, fora] = equipasDoJogo(j);
  const feito = jogado(j);
  const meta = [diaCurto(j.data), !feito && horaCurta(j.hora), j.casa ? 'Casa' : 'Fora', j.competicao]
    .filter(Boolean)
    .join(' · ');
  const r = feito ? DESFECHO[desfecho(j)] : null;

  return (
    <li className="grid grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-3 border-b border-line py-3">
      <DataColuna iso={j.data} />
      <span className="flex min-w-0 flex-col gap-1">
        <b className="text-[14.5px] font-semibold leading-snug text-ink">
          {casa} × {fora}
        </b>
        <span className="text-[12.5px] text-mut">{meta}</span>
      </span>
      {r && (
        <span className="flex items-center gap-2.5">
          <Tag variant={r.variante}>
            <span aria-hidden="true">{desfecho(j)}</span>
            <span className="sr-only">{r.nome}</span>
          </Tag>
          <b className="font-display text-xl font-bold tabular-nums text-navy-900">{marcador(j)}</b>
        </span>
      )}
    </li>
  );
};

const LIMITE = 8;

const Lista: React.FC<{ jogos: Jogo[]; vazio: string }> = ({ jogos, vazio }) => {
  const [todos, setTodos] = useState(false);
  if (!jogos.length) return <Vazio>{vazio}</Vazio>;
  const visiveis = todos ? jogos : jogos.slice(0, LIMITE);
  return (
    <>
      <ul className="border-t border-line">
        {visiveis.map((j) => (
          <LinhaJogo key={j.zz_match_id} j={j} />
        ))}
      </ul>
      {jogos.length > LIMITE && (
        <Btn variant="outline" tone="light" size="sm" className="mt-5" onClick={() => setTodos((v) => !v)}>
          {todos ? 'Mostrar menos' : `Mostrar todos (${jogos.length})`}
        </Btn>
      )}
    </>
  );
};

/** Separador Jogos: calendário por realizar e resultados da época */
export const PainelJogos: React.FC<{ d: DadosEquipa }> = ({ d }) => {
  const semNada = !d.proximos.length && !d.resultados.length;

  return (
    <Band tom="bone">
      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
        <section aria-labelledby="jogos-proximos">
          <Title as="h3" id="jogos-proximos">
            Próximos jogos
          </Title>
          {d.jogosACarregar ? (
            <Esqueleto linhas={4} />
          ) : d.jogosErro ? (
            <Vazio>Não foi possível carregar os jogos. Tenta novamente daqui a pouco.</Vazio>
          ) : (
            <Lista jogos={d.proximos} vazio={semNada ? 'Ainda sem jogos marcados nesta época.' : 'Sem jogo agendado.'} />
          )}
        </section>
        <section aria-labelledby="jogos-resultados">
          <Title as="h3" id="jogos-resultados">
            Resultados
          </Title>
          {d.jogosACarregar ? (
            <Esqueleto linhas={4} />
          ) : d.jogosErro ? (
            <Vazio>Não foi possível carregar os resultados. Tenta novamente daqui a pouco.</Vazio>
          ) : (
            <Lista jogos={d.resultados} vazio="Ainda sem resultados nesta época." />
          )}
        </section>
      </div>
    </Band>
  );
};
