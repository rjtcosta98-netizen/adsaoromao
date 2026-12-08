/**
 * Logo de uma linha de tabela do zerozero (src relativo -> URL do CDN).
 *   node --test scripts/lib/zerozero.test.ts
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { logoFrom } from './zerozero.ts';

const CDN = 'https://cdn-img.staticzz.com/img/logos/equipas';
const img = (caminho: string) =>
  `<td><a href="/equipa/x/1"><img alt="X" src="/img_icon/50x50/logos/equipas/${caminho}" style="max-width:22px"></a></td>`;

test('logo antigo: <id>_imgbank', () => {
  assert.equal(logoFrom(img('11082_imgbank_1759226903.png')), `${CDN}/11082_imgbank_1759226903.png`);
});

test('logo recente, numa subpasta: <n>/<id>_logo_<nome>', () => {
  assert.equal(
    logoFrom(img('91/396691_logo_gverreiros_do_futuro_da_guarda.png')),
    `${CDN}/91/396691_logo_gverreiros_do_futuro_da_guarda.png`,
  );
});

test('linha sem logo', () => {
  assert.equal(logoFrom('<td>Equipa</td>'), null);
});
