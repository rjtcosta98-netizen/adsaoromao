import React from 'react';
import { Band, Title } from '../ui/kit';
import { LOGO_URL, TEAM_LOGOS } from '../../constants';
import { ehADSR, type LinhaClassificacao } from '../../lib/classificacoes';
import { epocaDesportiva } from '../../lib/epoca';
import { ZONAS, zona, type DadosEquipa, type Zona } from './dados';
import { Esqueleto, Vazio } from './pecas';

/** Legenda das zonas (só nos seniores, onde as cores têm significado) */
export const Legenda: React.FC = () => (
  <ul className="mt-3 flex flex-wrap gap-x-[18px] gap-y-2 text-[12.5px] text-mut">
    {(Object.keys(ZONAS) as Zona[]).map((z) => (
      <li key={z} className="flex items-center gap-[7px]">
        <span aria-hidden="true" className="h-[9px] w-[9px] flex-none rounded-full" style={{ background: ZONAS[z].cor }} />
        {ZONAS[z].legenda}
      </li>
    ))}
  </ul>
);

const TH = 'px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-mut md:px-3.5';
const TD = 'border-t border-[#e2e8f1] px-3 py-3 md:px-3.5';

/** Tabela da competição; a linha da ADSR fica em navy */
export const TabelaClassificacao: React.FC<{ linhas: LinhaClassificacao[]; seniores: boolean }> = ({ linhas, seniores }) => {
  const extra = 'hidden sm:table-cell';
  return (
    <table className="w-full border-collapse text-[15px] tabular-nums">
      <thead>
        <tr>
          <th scope="col" className={TH}>
            #
          </th>
          <th scope="col" className={TH}>
            Clube
          </th>
          <th scope="col" className={TH}>
            <abbr title="Jogos" className="no-underline">J</abbr>
          </th>
          <th scope="col" className={`${TH} ${extra}`}>
            <abbr title="Vitórias" className="no-underline">V</abbr>
          </th>
          <th scope="col" className={`${TH} ${extra}`}>
            <abbr title="Empates" className="no-underline">E</abbr>
          </th>
          <th scope="col" className={`${TH} ${extra}`}>
            <abbr title="Derrotas" className="no-underline">D</abbr>
          </th>
          <th scope="col" className={`${TH} ${extra}`}>
            <abbr title="Diferença de golos" className="no-underline">DG</abbr>
          </th>
          <th scope="col" className={TH}>
            <abbr title="Pontos" className="no-underline">Pts</abbr>
          </th>
        </tr>
      </thead>
      <tbody>
        {linhas.map((l) => {
          const nos = ehADSR(l.equipa);
          const z = zona(l.posicao, linhas.length, seniores);
          const logo = l.equipa_logo ?? TEAM_LOGOS[l.equipa] ?? (nos ? LOGO_URL : null);
          return (
            <tr key={`${l.edicao_id}-${l.equipa}`} className={nos ? 'bg-navy-900 font-bold text-white' : 'text-ink'}>
              <td className={TD}>
                <span className="flex items-center gap-2">
                  {seniores && (
                    <span
                      aria-hidden="true"
                      className="h-[9px] w-[9px] flex-none rounded-full"
                      style={{ background: z ? ZONAS[z].cor : 'transparent' }}
                    />
                  )}
                  {l.posicao}
                  {z && <span className="sr-only">, {ZONAS[z].estado}</span>}
                </span>
              </td>
              <td className={TD}>
                <span className="flex items-center gap-2.5">
                  {logo && (
                    <img src={logo} alt="" width={22} height={22} loading="lazy" className="h-[22px] w-[22px] flex-none object-contain" />
                  )}
                  {l.equipa}
                </span>
              </td>
              <td className={TD}>{l.jogos}</td>
              <td className={`${TD} ${extra}`}>{l.vitorias}</td>
              <td className={`${TD} ${extra}`}>{l.empates}</td>
              <td className={`${TD} ${extra}`}>{l.derrotas}</td>
              <td className={`${TD} ${extra}`}>{l.diferenca_golos > 0 ? `+${l.diferenca_golos}` : l.diferenca_golos}</td>
              <td className={TD}>
                <b>{l.pontos}</b>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

/*
 * Nos escalões que vêm da FPF o edicao_id é o id da competição na FPF, não a edição do
 * zerozero, por isso liga-se à página de classificações do clube, que serve para todos.
 */
const ZEROZERO = 'https://www.zerozero.pt/equipa/ad-sao-romao/8062/classificacoes-clube';

/** Separador Classificação: tabela completa da competição principal do escalão */
export const PainelClassificacao: React.FC<{ d: DadosEquipa }> = ({ d }) => {
  const seniores = !d.escalao.formacao;
  const competicao = d.tabela[0]?.competicao;

  return (
    <Band tom="bone">
      <Title as="h3" more={{ label: 'Ver no zerozero', href: ZEROZERO }}>
        Classificação
      </Title>
      {d.tabelaACarregar ? (
        <Esqueleto linhas={6} />
      ) : d.tabelaErro ? (
        <Vazio>Não foi possível carregar a classificação. Tenta novamente daqui a pouco.</Vazio>
      ) : !d.tabela.length ? (
        <Vazio>Ainda sem classificação deste escalão na época {epocaDesportiva()}.</Vazio>
      ) : (
        <>
          {competicao && <p className="-mt-1 mb-4 text-[15px] text-mut md:-mt-3">{competicao}</p>}
          <div className="overflow-hidden rounded-lg border border-line bg-white">
            <TabelaClassificacao linhas={d.tabela} seniores={seniores} />
          </div>
          {seniores && <Legenda />}
        </>
      )}
    </Band>
  );
};
