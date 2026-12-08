import React, { useState } from 'react';
import { Product } from '../../types';
import { Band, Chip, Tag } from '../ui/kit';
import { Grupo, Uso, precoDe, resumoTamanhos } from './pecas';

const FOCO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy-900';
// O anel amarelo do kit não se vê sobre fundo claro
const FOCO_CLARO = 'focus-visible:!outline-navy-900';

const Peca: React.FC<{ peca: Product; ativa: boolean; onEscolher: (p: Product) => void }> = ({ peca, ativa, onEscolher }) => {
  const tamanhos = resumoTamanhos(peca.sizes);
  return (
    <li>
      <button
        type="button"
        onClick={() => onEscolher(peca)}
        aria-controls="ficha"
        aria-current={ativa || undefined}
        data-peca={peca.id}
        className={`group flex w-full flex-col gap-2.5 rounded-lg text-left ${FOCO}`}
      >
        <span
          className={`relative block aspect-square w-full overflow-hidden rounded-lg bg-[#eef1f5] transition-shadow ${
            ativa ? 'shadow-[inset_0_0_0_2px_#032d61]' : 'group-hover:shadow-[inset_0_0_0_1px_#cfd8e6]'
          }`}
        >
          <img
            src={peca.imageUrl}
            alt=""
            loading="lazy"
            className="absolute inset-[8%] h-[84%] w-[84%] object-contain mix-blend-multiply transition-transform duration-300 motion-safe:group-hover:scale-[1.03]"
          />
          {peca.soldOut ? (
            <Tag variant="navy" className="absolute left-2.5 top-2.5">Esgotado</Tag>
          ) : (
            peca.isNew && <Tag className="absolute left-2.5 top-2.5">Novo</Tag>
          )}
        </span>
        <span className="flex flex-col gap-1">
          <span className="font-display text-base font-semibold uppercase leading-[1.15] text-navy-900">{peca.name}</span>
          <span className="flex flex-col gap-0.5 lg:flex-row lg:flex-wrap lg:items-baseline lg:justify-between lg:gap-x-2">
            {tamanhos && <span className="text-[13px] text-mut">{tamanhos}</span>}
            <span className="whitespace-nowrap text-[15px] font-bold tabular-nums text-navy-900">{precoDe(peca) ?? 'Sob consulta'}</span>
          </span>
        </span>
      </button>
    </li>
  );
};

interface CatalogoProps {
  grupos: Grupo[];
  ativa?: number;
  onEscolher: (p: Product) => void;
}

/** Catálogo por uso, com filtro; cada peça abre a ficha */
export const Catalogo: React.FC<CatalogoProps> = ({ grupos, ativa, onEscolher }) => {
  const [filtro, setFiltro] = useState<Uso | 'Tudo'>('Tudo');
  const total = grupos.reduce((n, g) => n + g.pecas.length, 0);
  const novos = grupos.reduce((n, g) => n + g.pecas.filter((p) => p.isNew).length, 0);
  const visiveis = filtro === 'Tudo' ? grupos : grupos.filter((g) => g.uso === filtro);

  return (
    <Band tom="bone" id="catalogo" className="!pt-9">
      {total === 0 ? (
        <p className="text-mut">Ainda não há peças na loja. Pergunta pelo WhatsApp o que está disponível.</p>
      ) : (
        <>
          <div className="mb-[34px] flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
            <div role="group" aria-label="Filtrar por categoria" className="flex flex-wrap gap-2">
              <Chip on={filtro === 'Tudo'} onClick={() => setFiltro('Tudo')} className={FOCO_CLARO}>
                Tudo <span className="tabular-nums opacity-75">{total}</span>
              </Chip>
              {grupos.map(({ uso, pecas }) => (
                <Chip key={uso} on={filtro === uso} onClick={() => setFiltro(uso)} className={FOCO_CLARO}>
                  {uso} <span className="tabular-nums opacity-75">{pecas.length}</span>
                </Chip>
              ))}
            </div>
            <span className="hidden text-[13px] tabular-nums text-mut md:block">
              {total} {total === 1 ? 'produto' : 'produtos'}
              {novos > 0 && `, ${novos} ${novos === 1 ? 'novo' : 'novos'}`}
            </span>
          </div>

          <div className="flex flex-col gap-11">
            {visiveis.map(({ uso, pecas }, i) => (
              <section key={uso} aria-labelledby={`uso-${i}`}>
                <h2 id={`uso-${i}`} className="mb-[18px] font-display text-2xl font-bold uppercase leading-none text-navy-900">
                  {uso}
                </h2>
                <ul className="grid grid-cols-2 gap-x-[18px] gap-y-[22px] lg:grid-cols-4">
                  {pecas.map((p) => (
                    <Peca key={p.id} peca={p} ativa={p.id === ativa} onEscolher={onEscolher} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </Band>
  );
};
