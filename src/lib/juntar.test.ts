// Corre com: node --test src/lib/juntar.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { juntar } from './juntar.ts';

test('sem valor na base de dados fica a reserva', () => {
  const reserva = { a: 1 };
  assert.equal(juntar(reserva, undefined), reserva);
  assert.equal(juntar(reserva, null), reserva);
});

test('uma lista vem inteira da base de dados, mesmo vazia', () => {
  assert.deepEqual(juntar([1, 2, 3], [9]), [9]);
  assert.deepEqual(juntar([1, 2, 3], []), []);
});

test('lista estragada na base de dados fica a reserva', () => {
  assert.deepEqual(juntar([1, 2], { x: 1 }), [1, 2]);
});

test('num objeto, um campo novo no código vem da reserva', () => {
  assert.deepEqual(juntar({ a: 1, b: 2 }, { a: 5 }), { a: 5, b: 2 });
});

test('objeto estragado na base de dados fica a reserva', () => {
  assert.deepEqual(juntar({ a: 1 }, [1]), { a: 1 });
  assert.deepEqual(juntar({ a: 1 }, 'texto'), { a: 1 });
});

test('chave sem reserva usa o valor da base de dados', () => {
  assert.deepEqual(juntar(undefined, { a: 1 }), { a: 1 });
});
