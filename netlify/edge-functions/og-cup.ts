// Netlify Edge Function: dá aos crawlers das redes sociais as meta tags da ADSR Cup 2027
// em /adsr-cup, em vez das genéricas do site. Os browsers recebem a SPA sem alterações.

// Só os factos confirmados pelo clube: sem horários, preços, prazos nem padrinho
const CUP = {
  url: 'https://www.adsaoromao.pt/adsr-cup',
  titulo: 'ADSR Cup 2027: inscrições abertas',
  descricao:
    '5.ª edição do torneio de futebol de formação, do Sub-8 ao Sub-16. Dias 10, 12/13 e 19/20 de junho de 2027, no Estádio N.ª S.ª da Conceição, em São Romão (Seia). Inscreve a tua equipa!',
  // O cartaz do clube, em public/images/adsr-cup (2048×1137)
  imagem: 'https://www.adsaoromao.pt/images/adsr-cup/cartaz-2027.jpg',
  largura: 2048,
  altura: 1137,
  alt: 'Cartaz da ADSR Cup 2027, torneio de futebol a 10, 12/13 e 19/20 de junho, com o emblema da AD São Romão e a mascote de polegar para cima e o pé em cima da bola',
};

const TAGS = `
    <title>${CUP.titulo} | AD São Romão</title>
    <meta name="description" content="${CUP.descricao}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${CUP.url}" />
    <meta property="og:title" content="${CUP.titulo}" />
    <meta property="og:description" content="${CUP.descricao}" />
    <meta property="og:image" content="${CUP.imagem}" />
    <meta property="og:image:width" content="${CUP.largura}" />
    <meta property="og:image:height" content="${CUP.altura}" />
    <meta property="og:image:alt" content="${CUP.alt}" />
    <meta property="og:site_name" content="AD São Romão" />
    <meta property="og:locale" content="pt_PT" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${CUP.titulo}" />
    <meta name="twitter:description" content="${CUP.descricao}" />
    <meta name="twitter:image" content="${CUP.imagem}" />
    <meta name="twitter:image:alt" content="${CUP.alt}" />
  `;

// As tags genéricas do index.html que as da Cup substituem: título, descrição, og:* e twitter:*
const TAGS_GENERICAS = /\s*<meta\s+(?:name|property)="(?:description|og:[^"]*|twitter:[^"]*)"[^>]*>/g;
const TITULO = /\s*<title>[\s\S]*?<\/title>/;

const SOCIAL_CRAWLERS = [
  'facebookexternalhit',
  'Facebot',
  'Twitterbot',
  'LinkedInBot',
  'WhatsApp',
  'Slackbot',
  'TelegramBot',
  'Discordbot',
  'Googlebot',
];

function isCrawler(userAgent: string): boolean {
  return SOCIAL_CRAWLERS.some((bot) => userAgent.includes(bot));
}

export default async (request: Request, context: { next: () => Promise<Response> }) => {
  const userAgent = request.headers.get('user-agent') || '';

  // Só para os crawlers das redes sociais
  if (!isCrawler(userAgent)) {
    return;
  }

  // O index.html que o _redirects serve à SPA
  const response = await context.next();
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) {
    return response;
  }

  const pagina = (await response.text()).replace(TAGS_GENERICAS, '').replace(TITULO, '').replace('</head>', `${TAGS}</head>`);

  return new Response(pagina, response);
};

export const config = {
  path: '/adsr-cup',
};
