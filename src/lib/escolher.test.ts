// Corre com: node --test src/lib/escolher.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escolher } from './escolher.ts';

const constantes = [
  { id: 1, t: 'constante 1' },
  { id: 2, t: 'constante 2' },
];

test('com a base de dados a mandar, só as linhas dela: o que a gestão apagou sai do site', () => {
  const remotos = [{ id: 2, t: 'da base 2' }];
  assert.deepEqual(escolher(remotos, constantes, true), remotos);
});

test('com a base de dados a mandar e sem linhas, a lista fica vazia', () => {
  assert.deepEqual(escolher([], constantes, true), []);
});

test('antes da semente, as novas entram antes das constantes e um id repetido fica com a constante', () => {
  const remotos = [
    { id: 9, t: 'nova' },
    { id: 1, t: 'da base 1' },
  ];
  assert.deepEqual(escolher(remotos, constantes, false), [{ id: 9, t: 'nova' }, ...constantes]);
});

test('consulta falhada ou sem novas: as próprias constantes, sem cópia', () => {
  assert.equal(escolher([], constantes, false), constantes);
  assert.equal(escolher([{ id: 1, t: 'da base 1' }], constantes, false), constantes);
});
