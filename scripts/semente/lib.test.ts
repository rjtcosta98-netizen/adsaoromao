/**
 * Lógica da semente (gestao_tudo_dados.sql): datas, preços, texto das notícias, parceiros e SQL.
 *   node --test scripts/semente/lib.test.ts
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dataISO, jsonb, juntarParceiros, lerPreco, literal, textoNoticia, unicos, valor } from './lib.ts';

test('data com dia, mês por extenso ou abreviado', () => {
  assert.deepEqual(dataISO('8 Março 2026'), { iso: '2026-03-08', soMes: false });
  assert.deepEqual(dataISO('12 Jan, 2026'), { iso: '2026-01-12', soMes: false });
  assert.deepEqual(dataISO('27 Setembro 2026'), { iso: '2026-09-27', soMes: false });
});

test('data só com mês fica no dia 1', () => {
  assert.deepEqual(dataISO('Junho, 2026'), { iso: '2026-06-01', soMes: true });
  assert.deepEqual(dataISO('Maio, 2025'), { iso: '2025-05-01', soMes: true });
});

test('data que não se lê ou não existe falha', () => {
  assert.throws(() => dataISO('amanhã'));
  assert.throws(() => dataISO('31 Fevereiro 2026'));
});

test('preço sob consulta fica sem valor', () => {
  assert.equal(lerPreco('Sob Consulta'), null);
  assert.equal(lerPreco('sob consulta'), null);
  assert.equal(lerPreco('Preço sob consulta'), null);
  assert.equal(lerPreco(''), null);
  assert.equal(lerPreco(undefined), null);
});

test('preço em texto passa a número', () => {
  assert.equal(lerPreco('25€'), 25);
  assert.equal(lerPreco('25,50 €'), 25.5);
  assert.equal(lerPreco('€ 1.250,00'), 1250);
  assert.equal(lerPreco('1.250'), 1250);
  assert.equal(lerPreco('12.5'), 12.5);
  assert.equal(lerPreco('12.50 EUR'), 12.5);
});

test('preço que não se percebe falha em vez de ficar errado', () => {
  assert.throws(() => lerPreco('Grátis'));
  assert.throws(() => lerPreco('-5€'));
  assert.throws(() => lerPreco('20€ - 25€'));
});

test('lista sem repetidos nem vazios, pela ordem', () => {
  assert.deepEqual(unicos(['a', '', 'b', 'a', undefined, '  ', 'c']), ['a', 'b', 'c']);
});

const igual = (t: string) => t;

test('notícia sem corpo fica com o resumo', () => {
  assert.equal(textoNoticia(undefined, ' Resumo. ', igual), 'Resumo.');
});

test('corpo que repete o resumo fica sozinho', () => {
  assert.equal(textoNoticia('Após verificação de tudo.\n\nSegundo.', 'Após verificação...', igual), 'Após verificação de tudo.\n\nSegundo.');
});

test('corpo que não repete o resumo leva-o à frente, como o site mostra', () => {
  assert.equal(textoNoticia('Nos termos do Artigo 24.', 'Os órgãos sociais informam,', igual), 'Os órgãos sociais informam,\n\nNos termos do Artigo 24.');
});

test('a comparação usa a limpeza do site', () => {
  const semEmoji = (t: string) => t.replace(/\p{Extended_Pictographic}/gu, '');
  assert.equal(textoNoticia('Olá 💙 mundo', 'Olá  mundo', semEmoji), 'Olá 💙 mundo');
});

const TRATADOS = {
  'Element Group - Solutions': { src: '/tratado/element.png' },
  'Marca Cup': { src: '/tratado/cup.png', fundo: '#009ed4' },
};

const juntar = () =>
  juntarParceiros(
    {
      epoca: [
        { nome: 'Element Group - Solutions', nivel: 'Sponsor Principal', logo: '/epoca/element.png', sitio: 'https://elementgroup.pt' },
        { nome: 'FDM CARTERET, NJ', nivel: 'Parceiro Gold', logo: '/epoca/fdm.jpg' },
        { nome: 'Junta', nivel: 'Apoio Local', logo: '/epoca/junta.jpg' },
        { nome: 'Escola', nivel: 'Apoio Local' },
      ],
      marcasCup: [{ nome: 'Element Group - Soluções Digitais', sitio: 'https://outro.pt' }, { nome: 'Marca Cup' }],
      cup: [
        { nome: 'Tavfer', logo: '/cup/tavfer.png' },
        { nome: 'Tavfer Hotéis', logo: '/cup/tavfer-hoteis.png' },
        { nome: 'FDM Carteret, NJ', logo: '/cup/fdm.png', fundo: '#1a3a8c' },
        { nome: 'Element Group, Soluções Digitais', logo: '/cup/element.png' },
        { nome: 'marca cup', logo: '/cup/marca.png', fundo: '#f0f0f0' },
      ],
    },
    TRATADOS,
    [['Element Group - Solutions', 'Element Group - Soluções Digitais']],
  );

test('parceiros: junta grafias diferentes e fica com o nome da época, ou o primeiro da Cup', () => {
  assert.deepEqual(
    juntar().map((p) => p.nome),
    ['Tavfer', 'Tavfer Hotéis', 'FDM CARTERET, NJ', 'Element Group - Solutions', 'Marca Cup', 'Junta', 'Escola'],
  );
});

test('parceiros: nível só da época, Cup se estiver numa das listas da Cup', () => {
  const p = Object.fromEntries(juntar().map((x) => [x.nome, x]));
  assert.equal(p['Element Group - Solutions'].nivel, 'Sponsor Principal');
  assert.equal(p['Element Group - Solutions'].na_cup, true);
  assert.equal(p['Marca Cup'].nivel, null);
  assert.equal(p['Marca Cup'].na_cup, true);
  assert.equal(p.Junta.na_cup, false);
});

test('parceiros: logo tratado por qualquer grafia, senão o da época, senão o da Cup', () => {
  const p = Object.fromEntries(juntar().map((x) => [x.nome, x]));
  assert.equal(p['Element Group - Solutions'].logo, '/tratado/element.png');
  assert.equal(p['Marca Cup'].logo, '/tratado/cup.png');
  assert.equal(p['FDM CARTERET, NJ'].logo, '/epoca/fdm.jpg');
  assert.equal(p.Tavfer.logo, '/cup/tavfer.png');
  assert.equal(p.Escola.logo, null);
});

test('parceiros: fundo do tratado, senão o da Cup; sítio do primeiro que o tiver', () => {
  const p = Object.fromEntries(juntar().map((x) => [x.nome, x]));
  assert.equal(p['Marca Cup'].fundo, '#009ed4');
  assert.equal(p['FDM CARTERET, NJ'].fundo, '#1a3a8c');
  assert.equal(p.Junta.fundo, null);
  assert.equal(p['Element Group - Solutions'].sitio, 'https://elementgroup.pt');
  assert.equal(p.Tavfer.sitio, null);
});

test('parceiros: ordem da página da Cup, depois os só da época pela ordem da época', () => {
  assert.deepEqual(
    juntar().map((p) => p.ordem),
    [1, 2, 3, 4, 5, 6, 7],
  );
});

test('parceiros: uma marca só de MARCAS_CUP fica depois da página da Cup e antes dos só da época', () => {
  const nomes = juntarParceiros(
    { epoca: [{ nome: 'Época', nivel: 'Apoio Local' }], marcasCup: [{ nome: 'Só marcas' }], cup: [{ nome: 'Página', logo: '/p.png' }] },
    {},
    [],
  ).map((p) => p.nome);
  assert.deepEqual(nomes, ['Página', 'Só marcas', 'Época']);
});

test('SQL: aspas dobradas; barras, quebras de linha e emoji ficam como estão', () => {
  assert.equal(literal("O'Neil"), "'O''Neil'");
  assert.equal(literal('a\\b'), "'a\\b'");
  assert.equal(literal('linha 1\nlinha 2'), "'linha 1\nlinha 2'");
  assert.equal(literal('ADSR 💙💛'), "'ADSR 💙💛'");
});

test('SQL: texto que o Postgres não guarda falha', () => {
  assert.throws(() => literal('a\u0000b'));
  assert.throws(() => literal('meio emoji \uD83D'));
});

test('SQL: valores e listas', () => {
  assert.equal(valor(null), 'NULL');
  assert.equal(valor(true), 'TRUE');
  assert.equal(valor(false), 'FALSE');
  assert.equal(valor(12.5), '12.5');
  assert.equal(valor([]), "'{}'::text[]");
  assert.equal(valor(['a', "b'c"]), "ARRAY['a', 'b''c']::text[]");
  assert.throws(() => valor(Number.NaN));
});

test('SQL: jsonb escapado e só com valores que o JSON guarda', () => {
  assert.equal(jsonb({ a: "x'y", b: 'l1\nl2' }), `'{"a":"x''y","b":"l1\\nl2"}'::jsonb`);
  assert.throws(() => jsonb({ f: () => 1 }));
  assert.throws(() => jsonb([1, Number.POSITIVE_INFINITY]));
});
