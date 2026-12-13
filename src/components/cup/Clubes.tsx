import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Band, Chip, Title } from '../ui/kit';
import { useEditavel } from '@/lib/conteudo';
import { clubesPorChave, nomeDaEquipa, participantes, totalEquipas } from './dados';

// Iniciais das duas primeiras palavras com maiúscula: «Aguiar da Beira» dá «AB»
export const iniciais = (nome: string) =>
  nome
    .split(' ')
    .filter((p) => /^[A-ZÀ-Ý]/.test(p))
    .slice(0, 2)
    .map((p) => p[0])
    .join('');

/** Logótipo do clube; sem logo ou se não carregar, ficam as iniciais. Com `nome` visível ao lado, o logótipo fica decorativo */
const Emblema: React.FC<{ logo: string | null; nome: string; tamanho: string; decorativo?: boolean }> = ({
  logo,
  nome,
  tamanho,
  decorativo = false,
}) => {
  const [falhou, setFalhou] = useState(false);
  if (falhou || !logo)
    return (
      <span
        {...(decorativo ? { 'aria-hidden': true } : { role: 'img', 'aria-label': nome })}
        className={`grid flex-none place-items-center rounded-full bg-[#dfe6f1] text-[10px] font-bold text-navy-900 ${tamanho}`}
      >
        {iniciais(nome)}
      </span>
    );
  return (
    <img
      src={logo}
      alt={decorativo ? '' : nome}
      width={64}
      height={64}
      loading="lazy"
      onError={() => setFalhou(true)}
      className={`flex-none object-contain ${tamanho}`}
    />
  );
};

/** «Quem jogou em 2026»: a parede de emblemas e, por baixo, as equipas de cada escalão */
export const Clubes: React.FC = () => {
  const dados = useEditavel('cup:clubes');
  const { escaloes } = dados;
  const [escalao, setEscalao] = useState(escaloes[0]?.id);
  const atual = escaloes.find((e) => e.id === escalao) ?? escaloes[0];
  // Os clubes que jogaram, pela ordem da lista
  const jogaram = participantes(dados);
  const nomes = jogaram.map((c) => c.nome);
  const porChave = clubesPorChave(dados.clubes);
  const total = totalEquipas(escaloes);
  if (!atual) return null;

  return (
    <Band tom="white" id="clubes">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 md:mb-7">
        <Title className="!mb-0">Quem jogou em 2026</Title>
        <p className="text-[13px] font-semibold text-mut tabular-nums">
          {total} equipas, {nomes.length} clubes
        </p>
      </div>

      <ul aria-label="Emblemas dos clubes de 2026" className="grid grid-cols-6 gap-2 sm:grid-cols-8 lg:grid-cols-12">
        {jogaram.map(({ nome, logo }) => (
          <li key={nome} title={nome} className="relative aspect-square rounded-md bg-bone">
            {/* Caixa absoluta: os emblemas altos não esticam a célula */}
            <span className="absolute inset-1.5 flex sm:inset-2.5">
              <Emblema logo={logo} nome={nome} tamanho="h-full w-full" />
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-[22px] max-w-[75ch] text-sm leading-relaxed text-mut">
        <b className="text-ink">Os {nomes.length} clubes:</b> {nomes.join(', ')}.
      </p>

      <details className="group mt-6 border-t border-line pt-5">
        <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-md px-4 py-[11px] font-display text-sm font-semibold uppercase leading-none tracking-[0.06em] text-navy-900 shadow-[inset_0_0_0_1.5px_#032d61] transition-colors hover:bg-navy-900/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900 [&::-webkit-details-marker]:hidden">
          Ver as {total} equipas por escalão
          <ChevronDown size={16} aria-hidden="true" className="transition-transform group-open:rotate-180" />
        </summary>

        <div role="group" aria-label="Escalão" className="no-scrollbar -mx-5 mb-3.5 mt-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
          {escaloes.map(({ id, nome, equipas }) => (
            <Chip key={id} on={id === escalao} onClick={() => setEscalao(id)}>
              {nome} · {equipas.length} equipas
            </Chip>
          ))}
        </div>

        <ul aria-label={`Equipas do ${atual.nome}`} className="grid grid-cols-2 gap-x-7 md:grid-cols-4">
          {atual.equipas.map((equipa) => {
            const nome = nomeDaEquipa(porChave, equipa);
            const clube = porChave[equipa.clube];
            return (
              <li key={nome} className="flex min-w-0 items-center gap-2.5 border-b border-[#e2e8f1] py-2.5">
                <Emblema logo={clube?.logo ?? null} nome={clube?.nome ?? nome} tamanho="h-7 w-7" decorativo />
                <span className="min-w-0 text-[14.5px] font-medium leading-snug">{nome}</span>
              </li>
            );
          })}
        </ul>
      </details>
    </Band>
  );
};
