// Corre com: node --test src/components/patrocinadores/listas.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listasDosParceiros } from './listas.ts';
import type { Parceiro } from '../../lib/conteudo';

const p = (id: number, nome: string, extra: Partial<Parceiro> = {}): Parceiro => ({
  id,
  nome,
  logo: `/images/${id}.png`,
  fundo: null,
  sitio: null,
  nivel: null,
  na_cup: false,
  ...extra,
});

// Já pela ordem da tabela (ordem): a Cup primeiro, como a semente a grava
const PARCEIROS = [
  p(1, 'Tavfer', { na_cup: true }),
  p(2, 'Alves Bandeira', { nivel: 'Parceiro Silver', na_cup: true, fundo: '#1a3a8c' }),
  p(3, 'Junta', { nivel: 'Apoio Local', logo: null }),
  p(4, 'Element', { nivel: 'Sponsor Principal', sitio: 'https://elementgroup.pt' }),
  p(5, 'FDM', { nivel: 'Parceiro Gold' }),
];

test('época por nível, do principal ao silver, com a etiqueta de cada um', () => {
  const { daEpoca } = listasDosParceiros(PARCEIROS);
  assert.deepEqual(
    daEpoca.map((m) => [m.nome, m.etiqueta]),
    [
      ['Element', 'Principal'],
      ['FDM', 'Gold'],
      ['Alves Bandeira', 'Silver'],
    ],
  );
  assert.equal(daEpoca[0].logo, '/images/4.png');
  assert.equal(daEpoca[0].ficheiro, '/images/4.png');
  assert.equal(daEpoca[0].sitio, 'https://elementgroup.pt');
});

test('sem nível fica fora da época e dos níveis; o apoio local vem à parte', () => {
  const { sponsors, apoiosLocais } = listasDosParceiros(PARCEIROS);
  assert.deepEqual(
    sponsors.map((s) => [s.name, s.category]),
    [
      ['Element', 'Sponsor Principal'],
      ['FDM', 'Parceiro Gold'],
      ['Alves Bandeira', 'Parceiro Silver'],
      ['Junta', 'Apoio Local'],
    ],
  );
  assert.deepEqual(
    apoiosLocais.map((m) => m.nome),
    ['Junta'],
  );
  // Sem logótipo, o site mostra o nome
  assert.equal(apoiosLocais[0].ficheiro, undefined);
  assert.equal(sponsors[3].imageUrl, undefined);
});

test('a Cup são os que têm na_cup, pela ordem da tabela e com o fundo', () => {
  const { marcasCup, cup } = listasDosParceiros(PARCEIROS);
  assert.deepEqual(
    marcasCup.map((m) => m.nome),
    ['Tavfer', 'Alves Bandeira'],
  );
  assert.deepEqual(cup[1], { nome: 'Alves Bandeira', logo: '/images/2.png', fundo: '#1a3a8c' });
  assert.equal(cup[0].fundo, undefined);
});

test('sítio sem esquema ganha https; um que não é endereço web fica sem ligação', () => {
  const sitio = (s: string) => listasDosParceiros([p(1, 'X', { nivel: 'Apoio Local', sitio: s })]).apoiosLocais[0].sitio;
  assert.equal(sitio('www.exemplo.pt'), 'https://www.exemplo.pt');
  assert.equal(sitio('http://exemplo.pt/x'), 'http://exemplo.pt/x');
  assert.equal(sitio('javascript:alert(1)'), undefined);
  assert.equal(sitio('não é um sítio'), undefined);
  assert.equal(sitio('  '), undefined);
});
