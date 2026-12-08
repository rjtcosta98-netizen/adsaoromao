import { Product } from '../../types';
import { WHATSAPP_URL } from '../Navbar';
import { MAIL_HREF } from '../contactos/dados';

// Categorias por uso, tiradas do nome de cada peça (nos dados quase tudo é «OFICIAL»)
export const USOS = ['Equipamentos', 'Treino', 'Sweatshirts', 'T-shirts', 'Acessórios', 'Outros'] as const;
export type Uso = (typeof USOS)[number];

export const usoDe = (p: Product): Uso => {
  // Sem acentos, para «BONE» e «BONÉ» darem o mesmo
  const nome = p.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  if (p.category === 'ACESSÓRIOS' || /\b(CACHECOL|BONE|CHAPEU)\b/.test(nome)) return 'Acessórios';
  // A categoria TREINO dos dados manda, mesmo que o nome diga «equipamento»
  if (p.category === 'TREINO' || /\b(TREINO|CASACO|POLO)\b/.test(nome)) return 'Treino';
  if (nome.includes('EQUIPAMENTO')) return 'Equipamentos';
  // «SWEATSHIRT» contém «TSHIRT»: as sweatshirts têm de vir antes das t-shirts
  if (nome.includes('SWEAT')) return 'Sweatshirts';
  if (/T-?SHIRT/.test(nome)) return 'T-shirts';
  return 'Outros';
};

export interface Grupo {
  uso: Uso;
  pecas: Product[];
}

/** Grupos pela ordem de USOS, só os que têm peças */
export const agrupar = (produtos: Product[]): Grupo[] =>
  USOS.map((uso) => ({ uso, pecas: produtos.filter((p) => usoDe(p) === uso) })).filter((g) => g.pecas.length > 0);

/** Preço só quando os dados o têm; «Sob consulta» ou vazio dão null */
export const precoDe = (p: Product): string | null => {
  const valor = (p.price ?? '').trim();
  return !valor || /sob consulta/i.test(valor) ? null : valor;
};

export const ehUnico = (tamanho: string) => tamanho.toLowerCase() === 'único';

/** «XS a XXL», «Tamanho único» ou o único tamanho que houver */
export const resumoTamanhos = (sizes?: string[]): string | null => {
  if (!sizes || sizes.length === 0) return null;
  if (sizes.length === 1) return ehUnico(sizes[0]) ? 'Tamanho único' : sizes[0];
  return `${sizes[0]} a ${sizes[sizes.length - 1]}`;
};

/** Texto do pedido, igual no WhatsApp e no email */
export const mensagem = (p: Product, tamanho: string, quantidade: number) => {
  const preco = precoDe(p);
  return [
    'Olá! Quero encomendar na loja da ADSR:',
    '',
    p.name,
    tamanho ? `Tamanho: ${ehUnico(tamanho) ? 'Único' : tamanho}` : null,
    `Quantidade: ${quantidade}`,
    preco ? `Preço: ${preco}` : null,
    `Imagem: ${p.imageUrl}`,
  ]
    .filter((linha) => linha !== null)
    .join('\n');
};

export const linkWhatsApp = (texto: string) => `${WHATSAPP_URL}?text=${encodeURIComponent(texto)}`;

export const linkEmail = (p: Product, texto: string) =>
  `${MAIL_HREF}?subject=${encodeURIComponent(`Encomenda Loja ADSR: ${p.name}`)}&body=${encodeURIComponent(texto)}`;
