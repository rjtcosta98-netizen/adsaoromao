// Corre com: node --test src/components/equipas/fotoGrupo.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fontesFotoGrupo } from './fotoGrupo.ts';

test('um nome é a fotografia de public/images/plantel, com a versão de 800 px', () => {
  assert.deepEqual(fontesFotoGrupo('sub19'), { grande: '/images/plantel/sub19.jpg', pequena: '/images/plantel/sub19-800.jpg' });
});

test('um endereço completo usa-se tal como vem, sem versão de 800 px', () => {
  const url = 'https://xyz.supabase.co/storage/v1/object/public/conteudo/plantel/sub19.jpg';
  assert.deepEqual(fontesFotoGrupo(url), { grande: url, pequena: null });
  assert.deepEqual(fontesFotoGrupo('/images/outra.webp'), { grande: '/images/outra.webp', pequena: null });
});
