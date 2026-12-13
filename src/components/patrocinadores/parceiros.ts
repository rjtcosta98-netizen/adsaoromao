import { useMemo } from 'react';
import { SPONSORS } from '../../constants';
import { useConteudo } from '../../lib/conteudo';
import { PATROCINADORES } from '../cup/dados';
import { APOIOS_LOCAIS, DA_EPOCA, MARCAS_CUP, type Marca } from './dados';
import { listasDosParceiros, type Listas } from './listas';
import { TRATADOS } from './logos';

// Nas constantes o logótipo tratado liga-se pelo nome; o site procura-o pelo ficheiro
const tratado = (nome: string) => TRATADOS[nome]?.src;
const comFicheiro = <M extends Marca>(m: M) => ({ ...m, ficheiro: tratado(m.nome) });

/** As constantes, para o site ficar como estava enquanto a tabela parceiros não manda */
const RESERVA: Listas = {
  sponsors: SPONSORS.map((s) => ({ ...s, imageUrl: tratado(s.name) ?? s.imageUrl })),
  daEpoca: DA_EPOCA.map(comFicheiro),
  apoiosLocais: APOIOS_LOCAIS.map(comFicheiro),
  marcasCup: MARCAS_CUP.map(comFicheiro),
  cup: PATROCINADORES,
};

/** Os parceiros da tabela se ela foi migrada e se leu bem; senão as constantes */
export function useParceiros(): Listas {
  const { parceiros, manda } = useConteudo();
  return useMemo(() => (manda.parceiros ? listasDosParceiros(parceiros) : RESERVA), [manda.parceiros, parceiros]);
}
