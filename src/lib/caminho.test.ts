// Corre com: node --test src/lib/caminho.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { caminhoInterno } from './caminho.ts';

test('caminhoInterno deixa passar caminhos e âncoras do site', () => {
  assert.equal(caminhoInterno('/noticias/6'), '/noticias/6');
  assert.equal(caminhoInterno('#historia-formacao'), '#historia-formacao');
});

test('caminhoInterno recusa esquemas e endereços de outro sítio', () => {
  assert.equal(caminhoInterno('javascript:alert(1)'), undefined);
  assert.equal(caminhoInterno(' JavaScript:alert(1)'), undefined);
  assert.equal(caminhoInterno('//mau.example/x'), undefined);
  assert.equal(caminhoInterno('/\\mau.example'), undefined);
  assert.equal(caminhoInterno('https://mau.example'), undefined);
  assert.equal(caminhoInterno(''), undefined);
  assert.equal(caminhoInterno(undefined), undefined);
});
