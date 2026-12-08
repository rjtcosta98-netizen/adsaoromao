import { createClient } from '@supabase/supabase-js';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@/lib/supabase';

/**
 * Cliente da gestão, com a sessão guardada à parte: o cliente do site continua
 * anónimo mesmo neste browser, e a sessão de um gestor nunca chega às páginas públicas.
 */
export const gestao = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { storageKey: 'adsr-gestao-sessao' },
});
