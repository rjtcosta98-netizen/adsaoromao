import React from 'react';
import { Link } from 'react-router-dom';
import { Band, Title } from '../ui/kit';
import { useData } from '../../context/DataContext';
import type { Product } from '../../types';

// Três peças de tipos diferentes: cachecol, sweatshirt e boné
const DESTAQUE = [1, 2, 7];

/** ['S','M','L','XL'] -> "S a XL"; ['ÚNICO'] -> "Tamanho único" */
function tamanhos(lista?: string[]): string | null {
  if (!lista || lista.length === 0) return null;
  if (lista.length === 1) return /^[úu]nico$/i.test(lista[0]) ? 'Tamanho único' : `Tamanho ${lista[0]}`;
  return `${lista[0]} a ${lista[lista.length - 1]}`;
}

/** Três peças da loja oficial; a compra faz-se na página da loja */
export const Loja: React.FC = () => {
  const { products } = useData();
  const escolhidos = DESTAQUE.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => Boolean(p));
  const lista = escolhidos.length > 0 ? escolhidos : products.slice(0, 3);
  if (lista.length === 0) return null;

  return (
    <Band tom="bone" id="loja">
      <Title more={{ to: '/loja', label: 'Ver tudo' }}>Loja oficial</Title>
      <ul className="grid gap-6 sm:grid-cols-3">
        {lista.map((p) => {
          const t = tamanhos(p.sizes);
          return (
            <li key={p.id}>
              <Link
                to="/loja"
                className="group flex flex-col gap-2.5 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900"
              >
                <img src={p.imageUrl} alt="" loading="lazy" className="aspect-square w-full rounded-lg bg-[#e9edf3] object-cover" />
                <span className="flex items-baseline justify-between gap-2.5">
                  <b className="font-display text-[17px] font-semibold uppercase leading-tight text-navy-900 group-hover:underline">{p.name}</b>
                  <b className="whitespace-nowrap font-display text-[17px] font-bold uppercase tabular-nums text-navy-900">{p.price}</b>
                </span>
                {t && <span className="text-[12.5px] text-mut">{t}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </Band>
  );
};
