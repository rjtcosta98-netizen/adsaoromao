// Dados da página de sócios, num só sítio para a página e o media kit dos patrocinadores.

/** Quota anual do sócio efetivo, em euros */
export const QUOTA_ANUAL = 25;

/** Sócios ativos, o número que a página de sócios já mostrava («850+») */
export const SOCIOS_ATIVOS = 850;

export const QUOTAGEST_FICHA = 'https://v5.quotagest.pt/app/db/inscricao/45b2b25f315a11ef';
export const QUOTAGEST_PORTAL = 'https://v5.quotagest.pt/portal/db/login';

/** Cartão de sócio real, a mesma imagem da página anterior */
export const CARTAO_URL = 'https://ik.imagekit.io/elementgroup/ADSR/Cartao.png?updatedAt=1773054917046';

const euros = (valor: number, casas = 0) =>
  `${valor.toLocaleString('pt-PT', { minimumFractionDigits: casas, maximumFractionDigits: casas })} €`;

export const QUOTA_TEXTO = euros(QUOTA_ANUAL);

/** Teto do valor mensal à décima de cêntimo seguinte: 25 € por ano dá «2,10 €» */
export const MENSAL_TETO = euros(Math.floor((QUOTA_ANUAL / 12) * 10 + 1) / 10, 2);

/** Desce até uma secção da página; sem animação para quem pede menos movimento */
export function irPara(id: string) {
  const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById(id)?.scrollIntoView({ behavior: suave ? 'smooth' : 'auto', block: 'start' });
}
