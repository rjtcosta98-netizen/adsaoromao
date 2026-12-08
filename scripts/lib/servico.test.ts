/**
 * Decisão de cada volta do serviço do PC: que pedido corre e quando cria o automático.
 *   node --test scripts/lib/servico.test.ts
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AUTOMATICO_MS, ciclo, type Fila } from './servico.ts';

const AGORA = Date.parse('2026-12-08T12:00:00Z');
const correu = async () => null;

/** Fila em memória que regista o que lhe pedem */
function fila(pendente: number | null, ultimoEm: number | null, reservado = true) {
  const feito: string[] = [];
  const f: Fila = {
    proximoPendente: async () => (pendente === null ? null : { id: pendente }),
    ultimaAtividade: async () => ultimoEm,
    criar: async (origem) => {
      feito.push(`criar ${origem}`);
      return { id: 99 };
    },
    reservar: async (id) => {
      feito.push(`reservar ${id}`);
      return reservado;
    },
    terminar: async (id, erro) => {
      feito.push(`terminar ${id} ${erro ?? 'ok'}`);
    },
  };
  return { f, feito };
}

test('corre o pedido pendente', async () => {
  const { f, feito } = fila(7, AGORA);
  assert.equal(await ciclo(f, correu, AGORA), 7);
  assert.deepEqual(feito, ['reservar 7', 'terminar 7 ok']);
});

test('sem pedidos e com um há menos de 12 h, não faz nada', async () => {
  const { f, feito } = fila(null, AGORA - AUTOMATICO_MS + 60_000);
  assert.equal(await ciclo(f, correu, AGORA), null);
  assert.deepEqual(feito, []);
});

test('12 h depois do último pedido, cria e corre um automático', async () => {
  const { f, feito } = fila(null, AGORA - AUTOMATICO_MS);
  assert.equal(await ciclo(f, correu, AGORA), 99);
  assert.deepEqual(feito, ['criar automatico', 'reservar 99', 'terminar 99 ok']);
});

test('sem pedido nenhum na tabela, corre logo', async () => {
  const { f, feito } = fila(null, null);
  assert.equal(await ciclo(f, correu, AGORA), 99);
  assert.deepEqual(feito, ['criar automatico', 'reservar 99', 'terminar 99 ok']);
});

test('grava o erro da corrida, também quando ela rebenta', async () => {
  const { f, feito } = fila(7, AGORA);
  await ciclo(f, async () => 'FPF 429', AGORA);
  await ciclo(f, async () => { throw new Error('sem Chrome'); }, AGORA);
  assert.deepEqual(feito, ['reservar 7', 'terminar 7 FPF 429', 'reservar 7', 'terminar 7 sem Chrome']);
});

test('não corre um pedido que já não está pendente', async () => {
  const { f, feito } = fila(7, AGORA, false);
  assert.equal(await ciclo(f, correu, AGORA), null);
  assert.deepEqual(feito, ['reservar 7']);
});
