// Corre com: node --test src/components/cup/datas.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diaICS } from './datas.ts';

const INICIO = '2027-06-10T00:00:00+01:00';

test('o ano e o mês saem do início', () => {
  assert.equal(diaICS(INICIO, 10), '20270610');
  assert.equal(diaICS(INICIO, 20), '20270620');
});

test('o dia a seguir ao fim do mês passa ao mês seguinte', () => {
  assert.equal(diaICS(INICIO, 31), '20270701');
  assert.equal(diaICS('2027-12-28T00:00:00+00:00', 32), '20280101');
});

test('o mês é o do texto, não o da hora UTC', () => {
  // Meia-noite de 1 de junho em Lisboa ainda é 31 de maio em UTC
  assert.equal(diaICS('2027-06-01T00:00:00+01:00', 1), '20270601');
});
