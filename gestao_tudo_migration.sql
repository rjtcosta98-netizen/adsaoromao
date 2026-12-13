-- ============================================================
-- Migração: tudo o que o site mostra passa a mudar-se na gestão
-- Corre no SQL Editor do Supabase (projeto hwfgehcmvggpdskrbzja), DEPOIS de
-- gestao_conteudo_migration.sql e ANTES de gestao_tudo_dados.sql.
--
-- 1. produtos.novo: a etiqueta «Novo» da loja
-- 2. parceiros: o que o site mostra de cada patrocinador e o estado
-- 3. parceiros_privado: contacto, valor e datas do acordo, notas (só gestores)
-- 4. conteudos: vídeos, plantéis, clube e ADSR Cup, um documento JSON por chave
-- 5. RLS
-- 6. Storage: os gestores passam a enviar também para parceiros/ e conteudos/
--
-- Enquanto a tabela conteudos estiver vazia, o site junta o que está na base
-- de dados às constantes do código, como antes. Depois de gestao_tudo_dados.sql,
-- a base de dados manda e as constantes só servem quando o Supabase não responde.
-- ============================================================

-- ── 1. Loja: peça nova ───────────────────────────────────────

ALTER TABLE produtos ADD COLUMN IF NOT EXISTS novo BOOLEAN NOT NULL DEFAULT FALSE;

-- ── 2. Parceiros ─────────────────────────────────────────────
-- Sem nível, o parceiro não entra na lista da época (só na Cup, se estiver lá).

CREATE TABLE IF NOT EXISTS parceiros (
  id          BIGINT      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome        TEXT        NOT NULL CHECK (length(trim(nome)) > 0),
  logo        TEXT,                                   -- caminho no bucket, '/images/...' do site ou endereço completo
  fundo       TEXT        CHECK (fundo IS NULL OR fundo ~ '^#[0-9a-fA-F]{6}$'),   -- cor por trás de um logótipo branco
  sitio       TEXT,
  nivel       TEXT        CHECK (nivel IN ('Sponsor Principal', 'Parceiro Gold', 'Patrocinador Técnico', 'Parceiro Silver', 'Apoio Local')),
  na_cup      BOOLEAN     NOT NULL DEFAULT FALSE,
  estado      TEXT        NOT NULL DEFAULT 'ativo' CHECK (estado IN ('ativo', 'por_renovar', 'terminado')),
  ordem       INT         NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS parceiros_estado_ordem_idx ON parceiros (estado, ordem);

-- ── 3. Ficha interna do parceiro ─────────────────────────────

CREATE TABLE IF NOT EXISTS parceiros_privado (
  parceiro_id        BIGINT       PRIMARY KEY REFERENCES parceiros (id) ON DELETE CASCADE,
  contacto_nome      TEXT,
  contacto_telefone  TEXT,
  contacto_email     TEXT,
  valor              NUMERIC(10,2) CHECK (valor IS NULL OR valor >= 0),  -- euros por acordo
  apoio              TEXT,                                               -- o que dá em material ou serviços
  inicio             DATE,
  fim                DATE         CHECK (fim IS NULL OR inicio IS NULL OR fim >= inicio),
  notas              TEXT,
  updated_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ── 4. Conteúdos ─────────────────────────────────────────────
-- Uma linha por parte do site ('videos', 'equipa:seniores', 'clube:orgaos'...).
-- A gestão grava o documento inteiro e só se o updated_at ainda for o que leu:
-- duas pessoas a mudar a mesma parte não apagam o trabalho uma da outra.

CREATE TABLE IF NOT EXISTS conteudos (
  chave       TEXT        PRIMARY KEY,
  dados       JSONB       NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS parceiros_updated_at ON parceiros;
CREATE TRIGGER parceiros_updated_at BEFORE UPDATE ON parceiros
  FOR EACH ROW EXECUTE FUNCTION tocar_updated_at();

DROP TRIGGER IF EXISTS parceiros_privado_updated_at ON parceiros_privado;
CREATE TRIGGER parceiros_privado_updated_at BEFORE UPDATE ON parceiros_privado
  FOR EACH ROW EXECUTE FUNCTION tocar_updated_at();

DROP TRIGGER IF EXISTS conteudos_updated_at ON conteudos;
CREATE TRIGGER conteudos_updated_at BEFORE UPDATE ON conteudos
  FOR EACH ROW EXECUTE FUNCTION tocar_updated_at();

-- ── 5. RLS ───────────────────────────────────────────────────

ALTER TABLE parceiros         ENABLE ROW LEVEL SECURITY;
ALTER TABLE parceiros_privado ENABLE ROW LEVEL SECURITY;
ALTER TABLE conteudos         ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON parceiros, parceiros_privado, conteudos FROM anon, authenticated;
GRANT SELECT ON parceiros, conteudos TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON parceiros TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON parceiros_privado TO authenticated;
GRANT INSERT, UPDATE ON conteudos TO authenticated;

-- O site só vê quem está ativo ou por renovar; um terminado fica guardado na gestão.
DROP POLICY IF EXISTS "parceiros_leitura_publica" ON parceiros;
CREATE POLICY "parceiros_leitura_publica" ON parceiros
  FOR SELECT TO anon, authenticated
  USING (estado <> 'terminado');

DROP POLICY IF EXISTS "parceiros_gestores" ON parceiros;
CREATE POLICY "parceiros_gestores" ON parceiros
  FOR ALL TO authenticated
  USING ((SELECT public.e_gestor()))
  WITH CHECK ((SELECT public.e_gestor()));

-- Sem leitura pública: o anon nem tem SELECT na tabela.
DROP POLICY IF EXISTS "parceiros_privado_gestores" ON parceiros_privado;
CREATE POLICY "parceiros_privado_gestores" ON parceiros_privado
  FOR ALL TO authenticated
  USING ((SELECT public.e_gestor()))
  WITH CHECK ((SELECT public.e_gestor()));

DROP POLICY IF EXISTS "conteudos_leitura_publica" ON conteudos;
CREATE POLICY "conteudos_leitura_publica" ON conteudos
  FOR SELECT TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "conteudos_gestores" ON conteudos;
CREATE POLICY "conteudos_gestores" ON conteudos
  FOR ALL TO authenticated
  USING ((SELECT public.e_gestor()))
  WITH CHECK ((SELECT public.e_gestor()));

-- ── 6. Storage ───────────────────────────────────────────────
-- A mesma política de gestao_conteudo_migration.sql, com as duas pastas novas.
-- Logótipos de parceiros e emblemas sobem em PNG, para não perderem a transparência.

UPDATE storage.buckets
SET allowed_mime_types = ARRAY['image/jpeg', 'image/webp', 'image/png']
WHERE id = 'conteudo';

DROP POLICY IF EXISTS "conteudo_gestores_enviar" ON storage.objects;
CREATE POLICY "conteudo_gestores_enviar" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'conteudo'
    AND (storage.foldername(name))[1] IN ('albuns', 'noticias', 'produtos', 'parceiros', 'conteudos')
    AND (SELECT public.e_gestor())
  );

-- ── Verificação ──────────────────────────────────────────────
--   SELECT count(*) FROM parceiros;                       -- 0 até correr gestao_tudo_dados.sql
--   SET ROLE anon; SELECT * FROM parceiros_privado; RESET ROLE;   -- erro: permission denied
--   SELECT policyname FROM pg_policies WHERE tablename IN ('parceiros', 'parceiros_privado', 'conteudos');
--
-- ── Desfazer ─────────────────────────────────────────────────
-- Volta a correr a secção 8 de gestao_conteudo_migration.sql (pastas antigas e tipos de ficheiro) e:
--   DROP TABLE IF EXISTS conteudos, parceiros_privado, parceiros;
--   ALTER TABLE produtos DROP COLUMN IF EXISTS novo;
