#!/usr/bin/env node
/**
 * Sincroniza jogos e classificações do zerozero.pt para o Supabase.
 *
 * Corre a partir de uma ligação normal. A Cloudflare do zerozero responde
 * `cf-mitigated: challenge` a pedidos vindos de IPs de datacenter, por isso a
 * Edge Function do Supabase não consegue ler as páginas — a mesma recolha a
 * partir daqui passa sem problema.
 *
 * Uso:
 *   SUPABASE_SERVICE_ROLE_KEY=... node scripts/sync-zerozero.mjs
 *
 * Ou, com as variáveis em .env.local:
 *   npm run sync
 *
 * No Windows corre a pedido do telemóvel e de 12 em 12 h através do serviço
 * scripts/servico-sync.mjs (instalação: scripts/instalar-servico.ps1).
 */

import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Carrega .env.local sem depender de pacotes externos.
try {
  for (const linha of readFileSync(resolve(RAIZ, '.env.local'), 'utf8').split('\n')) {
    const m = linha.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch {
  // Sem .env.local: conta-se com as variáveis já definidas no ambiente.
}

// O projeto do site (src/lib/supabase.ts): sem .env.local, o URL vazio só rebentava ao gravar.
process.env.SUPABASE_URL ||= process.env.VITE_SUPABASE_URL || 'https://hwfgehcmvggpdskrbzja.supabase.co';

if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.error(
    'Falta SUPABASE_SERVICE_ROLE_KEY.\n' +
      'Obtém-a em Supabase > Project Settings > API e mete-a no .env.local.',
  );
  process.exit(1);
}

// Em URL: no Windows um caminho absoluto ("C:\...") é lido como esquema "c:" e o import falha.
const { sincronizar } = await import(
  pathToFileURL(resolve(RAIZ, 'scripts/lib/sync.ts')).href
);

try {
  const r = await sincronizar('local');
  console.log(`Época ${r.epoca}`);
  console.log(`  classificações: ${r.classificacoes} (removidas ${r.removidos.classificacoes})`);
  console.log(`  jogos:          ${r.jogos} (removidos ${r.removidos.jogos})`);
  console.log(`  duração:        ${(r.duracao_ms / 1000).toFixed(1)}s`);
  if (r.avisos.length) console.log('  avisos:\n    ' + r.avisos.join('\n    '));
  // Código 2: o serviço do PC (scripts/lib/servico.ts) mostra então «falhou» no telemóvel, com esta linha.
  if (!r.fpf) {
    console.error('A recolha FPF falhou: só o zerozero foi atualizado, os escalões FPF ficaram como estavam.');
    process.exitCode = 2;
  }
} catch (err) {
  console.error('Sincronização falhou:', err.message);
  process.exit(1);
}
