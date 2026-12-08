#!/usr/bin/env node
/**
 * Serviço do PC: corre a sincronização quando se carrega no botão do
 * telemóvel (/atualizar.html) e, sem pedidos, de 12 em 12 h. Ver scripts/lib/servico.ts.
 *
 * Fica sempre ligado: o Windows arranca-o ao iniciar sessão
 * (scripts/instalar-servico.ps1). Log em logs/servico-sync.log.
 *
 * Precisa no .env.local:
 *   SUPABASE_SERVICE_ROLE_KEY
 *   SYNC_CHAVE   a chave do botão (o instalador gera-a)
 */

import { appendFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { iniciar } from './lib/servico.ts';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');

try {
  process.loadEnvFile(resolve(RAIZ, '.env.local'));
} catch {
  // Sem .env.local: conta-se com as variáveis já definidas no ambiente.
}

// O projeto do site (src/lib/supabase.ts). O processo da sincronização herda-o.
process.env.SUPABASE_URL ||= process.env.VITE_SUPABASE_URL || 'https://hwfgehcmvggpdskrbzja.supabase.co';

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SYNC_CHAVE } = process.env;
if (!SUPABASE_SERVICE_ROLE_KEY || !SYNC_CHAVE || SYNC_CHAVE.length < 16) {
  const msg =
    'Faltam no .env.local a SUPABASE_SERVICE_ROLE_KEY e a SYNC_CHAVE (16 caracteres ou mais). ' +
    'Corre scripts/instalar-servico.ps1, que verifica tudo e gera a SYNC_CHAVE.';
  console.error(msg);
  // A tarefa agendada corre escondida: sem o log, este erro não ficava em lado nenhum.
  mkdirSync(resolve(RAIZ, 'logs'), { recursive: true });
  appendFileSync(resolve(RAIZ, 'logs', 'servico-sync.log'), `[${new Date().toLocaleString('pt-PT')}] ${msg}\n`);
  process.exit(1);
}

await iniciar(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SYNC_CHAVE);
