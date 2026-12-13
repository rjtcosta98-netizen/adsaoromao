/**
 * Gera gestao_tudo_dados.sql, na raiz, com o que o site mostra hoje: notícias, loja, galeria,
 * parceiros e as partes de src/lib/reservas.ts. Corre na raiz do repositório com o COMANDO abaixo.
 * O import.meta.env vazio faz as vezes do Vite: sem ele, src/lib/supabase.ts falha no Node.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { GALLERY_ALBUMS, NEWS_ITEMS, PRODUCTS, SPONSORS } from '@/constants';
import { ALBUNS } from '@/components/galeria/albuns';
import { limparTexto } from '@/components/noticias/texto';
import { APOIOS_LOCAIS, DA_EPOCA, MARCAS_CUP } from '@/components/patrocinadores/dados';
import { TRATADOS } from '@/components/patrocinadores/logos';
import { PATROCINADORES } from '@/components/cup/dados';
import { RESERVAS } from '@/lib/reservas';
import { dataISO, jsonb, juntarParceiros, lerPreco, literal, textoNoticia, unicos, valor } from './lib';

const COMANDO =
  "./node_modules/.bin/esbuild scripts/semente/gerar.ts --bundle --platform=node --format=esm --alias:@=./src '--define:import.meta.env={}' --outfile=node_modules/.cache/semente/gerar.mjs --log-level=warning && node node_modules/.cache/semente/gerar.mjs";

const SAIDA = 'gestao_tudo_dados.sql';

/** Grafias da mesma marca que a comparação sem acentos nem pontuação não junta */
const MESMOS = [
  ['Element Group - Solutions', 'Element Group - Soluções Digitais'],
  ['Radar da Sorte - Lotarias e Jogos, LDA', 'Radar da Sorte, Lotarias e Jogos'],
  ['VISOR - Estúdios fotógrafos', 'Visor, Estúdios Fotográficos'],
];

type Valor = Parameters<typeof valor>[0];

const exigir = (ok: unknown, erro: string) => {
  if (!ok) throw new Error(erro);
};
const temTexto = (t: string | null | undefined) => !!t?.trim();

// Os valores que os CHECKs aceitam, lidos das migrações para a semente não se afastar delas
const MIGRACOES = ['gestao_conteudo_migration.sql', 'gestao_tudo_migration.sql'].map((f) => readFileSync(f, 'utf8')).join('\n');
const aceites = (coluna: string) => {
  const m = MIGRACOES.match(new RegExp(`${coluna}\\s+IN\\s*\\(([^)]*)\\)`));
  if (!m) throw new Error(`CHECK de ${coluna} não encontrado nas migrações`);
  return new Set([...m[1].matchAll(/'([^']*)'/g)].map((x) => x[1]));
};
const CATEGORIAS = aceites('categoria');
const NIVEIS = aceites('nivel');

// ── Notícias ─────────────────────────────────────────────────

const soMes: string[] = [];
const noticias: Valor[][] = NEWS_ITEMS.map((n) => {
  const data = dataISO(n.date);
  if (data.soMes) soMes.push(`${n.id} · «${n.title}» · «${n.date}» -> ${data.iso}`);
  const fotos = unicos([n.imageUrl, ...(n.images ?? []), n.contentImageUrl]);
  const texto = textoNoticia(n.content, n.excerpt, limparTexto);
  exigir(temTexto(n.title), `Notícia ${n.id} sem título`);
  exigir(fotos.length && temTexto(texto), `Notícia ${n.id} não cumpre noticias_publicada_completa`);
  return [n.id, n.title, n.category, data.iso, texto, fotos, true];
});

// ── Loja ─────────────────────────────────────────────────────

const produtos: Valor[][] = PRODUCTS.map((p) => {
  const fotos = unicos([p.imageUrl, ...(p.images ?? [])]);
  const preco = lerPreco(p.price);
  exigir(temTexto(p.name), `Peça ${p.id} sem nome`);
  exigir(CATEGORIAS.has(p.category), `Peça ${p.id}: categoria «${p.category}» fora do CHECK`);
  exigir(fotos.length, `Peça ${p.id} não cumpre produtos_visivel_com_foto`);
  exigir(preco === null || preco < 1e6, `Peça ${p.id}: preço fora de NUMERIC(8,2)`);
  return [p.id, p.name, preco, p.category, p.sizes ?? [], fotos, true, !!p.soldOut, !!p.isNew];
});

// ── Galeria ──────────────────────────────────────────────────
// O escalão é o que a galeria deduz hoje do título e do subtítulo (normalizar em albuns.ts).

const escalao = new Map(ALBUNS.map((a) => [a.id, a.escalao]));
const notasGaleria: string[] = [];
const donoDoCaminho = new Map<string, number>();

const albuns: Valor[][] = GALLERY_ALBUMS.map((a) => {
  exigir(temTexto(a.title) && temTexto(a.subtitle), `Álbum ${a.id} sem título ou subtítulo`);
  exigir(escalao.has(a.id), `Álbum ${a.id} não está em ALBUNS`);
  return [a.id, a.title, a.subtitle, dataISO(a.date).iso, escalao.get(a.id) ?? null, true];
});

const albumFotos: Valor[][] = GALLERY_ALBUMS.flatMap((a) => {
  const caminhos = unicos(a.photos.map((f) => f.url));
  if (caminhos.length < a.photos.length)
    notasGaleria.push(`álbum ${a.id}: ${a.photos.length - caminhos.length} fotografias repetidas no código entram uma vez (caminho é UNIQUE)`);
  exigir(temTexto(a.coverImage), `Álbum ${a.id} sem capa`);
  // Para a capa continuar a mesma, a fotografia da capa entra no álbum, a seguir às outras
  if (!caminhos.includes(a.coverImage)) {
    caminhos.push(a.coverImage);
    notasGaleria.push(`álbum ${a.id}: a capa não estava entre as fotografias e entra como a última (${a.coverImage})`);
  }
  return caminhos.map((caminho, ordem) => {
    const outro = donoDoCaminho.get(caminho);
    exigir(outro === undefined, `A fotografia ${caminho} está nos álbuns ${outro} e ${a.id}, e caminho é UNIQUE`);
    donoDoCaminho.set(caminho, a.id);
    return [a.id, caminho, ordem];
  });
});

const capas: Valor[][] = GALLERY_ALBUMS.map((a) => [a.id, a.coverImage]);

// ── Parceiros ────────────────────────────────────────────────

const sitios = new Map([...DA_EPOCA, ...APOIOS_LOCAIS].map((m) => [m.nome, m.sitio]));
const fontes = {
  epoca: SPONSORS.map((s) => ({ nome: s.name, nivel: s.category, logo: s.imageUrl, sitio: sitios.get(s.name) })),
  marcasCup: MARCAS_CUP,
  cup: PATROCINADORES,
};
const todosOsNomes = new Set([...fontes.epoca, ...fontes.marcasCup, ...fontes.cup].map((f) => f.nome));
for (const nome of MESMOS.flat()) exigir(todosOsNomes.has(nome), `MESMOS: «${nome}» já não está em nenhuma lista`);

const parceiros = juntarParceiros(fontes, TRATADOS, MESMOS);
exigir(new Set(parceiros.map((p) => p.nome)).size === parceiros.length, 'Parceiros com o mesmo nome');
for (const p of parceiros) {
  exigir(temTexto(p.nome), 'Parceiro sem nome');
  exigir(p.fundo === null || /^#[0-9a-fA-F]{6}$/.test(p.fundo), `${p.nome}: fundo «${p.fundo}» fora do CHECK`);
  exigir(p.nivel === null || NIVEIS.has(p.nivel), `${p.nome}: nível «${p.nivel}» fora do CHECK`);
}

// ── SQL ──────────────────────────────────────────────────────

const linhas = (rows: Valor[][]) => rows.map((r) => `  (${r.map(valor).join(', ')})`).join(',\n');

const conteudos = Object.entries(RESERVAS).map(
  ([chave, dados]) => `INSERT INTO conteudos (chave, dados) VALUES (${literal(chave)}, ${jsonb(dados)})\nON CONFLICT (chave) DO NOTHING;`,
);

const contagem = {
  noticias: noticias.length,
  produtos: produtos.length,
  albuns: albuns.length,
  album_fotos: albumFotos.length,
  parceiros: parceiros.length,
  parceiros_privado: 0,
  conteudos: conteudos.length,
};

const sql = `-- ============================================================
-- Semente: o que o site mostra hoje passa para a base de dados
-- GERADO por scripts/semente/gerar.ts a partir das constantes do código: não se edita à mão.
-- Para o regenerar, na raiz do repositório:
--   ${COMANDO}
--
-- Corre no SQL Editor do Supabase DEPOIS de gestao_conteudo_migration.sql e de
-- gestao_tudo_migration.sql. Pode correr mais de uma vez: o que já existe fica como está.
-- Os conteúdos vão em último: com eles na tabela, o site passa a confiar só na base de dados.
--
-- Linhas: ${Object.entries(contagem).map(([t, n]) => `${t} ${n}`).join(' · ')}
-- Notícias só com mês (ficam no dia 1):
${soMes.map((l) => `--   ${l}`).join('\n')}
-- Galeria:
${notasGaleria.map((l) => `--   ${l}`).join('\n')}
-- ============================================================

BEGIN;

-- Dentro de '...' só a aspa se escapa; as barras do JSON chegam ao jsonb como estão
SET LOCAL standard_conforming_strings = on;

-- ── Notícias ─────────────────────────────────────────────────

INSERT INTO noticias (id, titulo, categoria, data, texto, fotos, publicada) OVERRIDING SYSTEM VALUE VALUES
${linhas(noticias)}
ON CONFLICT (id) DO NOTHING;

-- ── Loja ─────────────────────────────────────────────────────

INSERT INTO produtos (id, nome, preco, categoria, tamanhos, fotos, visivel, esgotado, novo) OVERRIDING SYSTEM VALUE VALUES
${linhas(produtos)}
ON CONFLICT (id) DO NOTHING;

-- ── Galeria ──────────────────────────────────────────────────

INSERT INTO albuns (id, titulo, subtitulo, data, escalao, publicado) OVERRIDING SYSTEM VALUE VALUES
${linhas(albuns)}
ON CONFLICT (id) DO NOTHING;

INSERT INTO album_fotos (album_id, caminho, ordem) VALUES
${linhas(albumFotos)}
ON CONFLICT (caminho) DO NOTHING;

-- A capa é a fotografia do próprio álbum com o caminho da capa; uma capa já escolhida fica
UPDATE albuns a
SET capa_id = (SELECT f.id FROM album_fotos f WHERE f.album_id = a.id AND f.caminho = c.capa)
FROM (VALUES
${linhas(capas)}
) AS c (id, capa)
WHERE a.id = c.id AND a.capa_id IS NULL;

-- ── Parceiros ────────────────────────────────────────────────
-- Sem chave natural: entra quem ainda não houver com o mesmo nome. A ficha interna
-- (parceiros_privado) fica vazia, para a gestão preencher.

INSERT INTO parceiros (nome, logo, fundo, sitio, nivel, na_cup, estado, ordem)
SELECT v.nome, v.logo, v.fundo, v.sitio, v.nivel, v.na_cup, 'ativo', v.ordem
FROM (VALUES
${linhas(parceiros.map((p) => [p.nome, p.logo, p.fundo, p.sitio, p.nivel, p.na_cup, p.ordem]))}
) AS v (nome, logo, fundo, sitio, nivel, na_cup, ordem)
WHERE NOT EXISTS (SELECT 1 FROM parceiros p WHERE p.nome = v.nome);

-- ── Conteúdos (em último) ────────────────────────────────────

${conteudos.join('\n\n')}

COMMIT;
`;

writeFileSync(SAIDA, sql);

console.log(`${SAIDA}: ${Object.entries(contagem).map(([t, n]) => `${t} ${n}`).join(', ')}`);
console.log(`\nNotícias só com mês:\n${soMes.join('\n')}`);
console.log(`\nGaleria:\n${notasGaleria.join('\n')}`);
console.log(`\nParceiros juntados:\n${parceiros.filter((p) => p.grafias.length > 1).map((p) => p.grafias.join(' = ')).join('\n')}`);
console.log(
  `\nParceiros (ordem · nome · nível · Cup · logo · fundo · sítio):\n${parceiros
    .map((p) => [p.ordem, p.nome, p.nivel ?? '-', p.na_cup ? 'Cup' : '-', p.logo ?? '-', p.fundo ?? '-', p.sitio ?? '-'].join(' · '))
    .join('\n')}`,
);
