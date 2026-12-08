-- ============================================================
-- Migração: fechar as votações do Melhor Jogador
-- Corre no SQL Editor do Supabase
-- ============================================================
-- O site deixou de ter votações (página /votacao e /api/vote-player). As
-- tabelas ficam com os dados, mas a chave pública (anon), que está no site,
-- deixa de as ler, escrever e apagar. Com as políticas antigas, qualquer
-- pessoa apagava os votos e lia o IP de quem votou.

DROP POLICY IF EXISTS "anon insert vote" ON votacoes_melhor_jogador;
DROP POLICY IF EXISTS "anon read votes" ON votacoes_melhor_jogador;
DROP POLICY IF EXISTS "anon delete votes" ON votacoes_melhor_jogador;
REVOKE ALL ON votacoes_melhor_jogador FROM anon, authenticated;

DROP POLICY IF EXISTS "public read active candidates" ON candidatos_melhor_jogador;
REVOKE ALL ON candidatos_melhor_jogador FROM anon, authenticated;

-- Para apagar também os dados (não tem volta):
--   DROP TABLE votacoes_melhor_jogador;
--   DROP TABLE candidatos_melhor_jogador;
