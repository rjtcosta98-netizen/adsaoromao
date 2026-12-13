import type { Parceiro } from '../../lib/conteudo';
import type { Sponsor } from '../../types';
import type { Marca } from './dados';

/*
 * A tabela parceiros nas formas que o site já usava (SPONSORS, DA_EPOCA, APOIOS_LOCAIS,
 * MARCAS_CUP e os PATROCINADORES da Cup). Só imports de tipos: os testes correm isto no Node.
 */

/** Níveis e ordem do rodapé: são decisão do clube */
export const NIVEIS = [
  { categoria: 'Sponsor Principal', etiqueta: 'Principal' },
  { categoria: 'Parceiro Gold', etiqueta: 'Gold' },
  { categoria: 'Patrocinador Técnico', etiqueta: 'Técnico' },
  { categoria: 'Parceiro Silver', etiqueta: 'Silver' },
];

const APOIO_LOCAL = 'Apoio Local';

export interface Listas {
  sponsors: Sponsor[];
  /** `logo`: o que «Já confiam em nós» mostra tal como está */
  daEpoca: (Marca & { etiqueta: string; logo?: string })[];
  apoiosLocais: Marca[];
  marcasCup: Marca[];
  /** Página da ADSR Cup; `fundo` é a cor por trás de um logótipo branco */
  cup: { nome: string; logo?: string; fundo?: string }[];
}

/**
 * O sítio vem da gestão e vai para um href e para new URL(): sem esquema ganha https,
 * e o que não for um endereço web fica sem ligação em vez de partir a página.
 */
function sitioValido(sitio: string | null): string | undefined {
  const texto = sitio?.trim();
  if (!texto) return undefined;
  const completo = /^[a-z][a-z\d+.-]*:/i.test(texto) ? texto : `https://${texto}`;
  try {
    const url = new URL(completo);
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.') ? completo : undefined;
  } catch {
    return undefined;
  }
}

/** Os parceiros da tabela, já pela ordem dela: a época por nível, a Cup pelos que têm na_cup */
export function listasDosParceiros(parceiros: Parceiro[]): Listas {
  const marca = (p: Parceiro): Marca => ({ nome: p.nome, sitio: sitioValido(p.sitio), ficheiro: p.logo ?? undefined });
  const doNivel = (nivel: string) => parceiros.filter((p) => p.nivel === nivel);
  const naCup = parceiros.filter((p) => p.na_cup);
  return {
    sponsors: [...NIVEIS.map((n) => n.categoria), APOIO_LOCAL].flatMap(doNivel).map((p) => ({
      id: p.id,
      name: p.nome,
      imageUrl: p.logo ?? undefined,
      category: p.nivel ?? '',
    })),
    daEpoca: NIVEIS.flatMap(({ categoria, etiqueta }) =>
      doNivel(categoria).map((p) => ({ ...marca(p), etiqueta, logo: p.logo ?? undefined })),
    ),
    apoiosLocais: doNivel(APOIO_LOCAL).map(marca),
    marcasCup: naCup.map(marca),
    cup: naCup.map((p) => ({ nome: p.nome, logo: p.logo ?? undefined, fundo: p.fundo ?? undefined })),
  };
}
