import React, { useMemo, useState } from 'react';
import { useData } from '../context/DataContext';
import { Product } from '../types';
import { TopoLoja } from './loja/TopoLoja';
import { Catalogo } from './loja/Catalogo';
import { Ficha } from './loja/Ficha';
import { ComoEncomendar } from './loja/ComoEncomendar';
import { agrupar } from './loja/pecas';

const movimento = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

export const StorePage: React.FC = () => {
  const { products } = useData();
  const grupos = useMemo(() => agrupar(products), [products]);
  const [escolhida, setEscolhida] = useState<number | null>(null);
  // Sem escolha, a ficha mostra a primeira peça do catálogo
  const peca = products.find((p) => p.id === escolhida) ?? grupos[0]?.pecas[0];

  const escolher = (p: Product) => {
    setEscolhida(p.id);
    requestAnimationFrame(() => {
      document.getElementById('ficha')?.scrollIntoView({ behavior: movimento(), block: 'start' });
      document.getElementById('ficha-titulo')?.focus({ preventScroll: true });
    });
  };

  // Volta à peça no catálogo (ou ao topo dele, se o filtro a esconder)
  const voltar = () => {
    const cartao = document.querySelector<HTMLElement>(`[data-peca="${peca?.id}"]`);
    (cartao ?? document.getElementById('catalogo'))?.scrollIntoView({ behavior: movimento(), block: cartao ? 'center' : 'start' });
    (cartao ?? document.querySelector<HTMLElement>('#catalogo button'))?.focus({ preventScroll: true });
  };

  return (
    <>
      <TopoLoja />
      <Catalogo grupos={grupos} ativa={peca?.id} onEscolher={escolher} />
      {peca && <Ficha key={peca.id} peca={peca} onVoltar={voltar} />}
      <ComoEncomendar />
    </>
  );
};
