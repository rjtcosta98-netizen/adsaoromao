-- ============================================================
-- Migração: gestão de conteúdos pelo telemóvel (/adsromaoadmingestao)
-- Corre no SQL Editor do Supabase (projeto hwfgehcmvggpdskrbzja)
--
-- As pessoas do clube publicam fotografias da galeria, notícias e peças da
-- loja a partir do telemóvel. O site mostra o que está publicado junto com o
-- que já vem nas constantes (src/constants.ts).
--
-- 1. gestores: quem pode escrever (o user_id de uma conta do Supabase Auth)
-- 2. e_gestor(): a pergunta que todas as políticas de escrita fazem
-- 3. albuns e album_fotos: a galeria
-- 4. noticias
-- 5. produtos: a loja
-- 6. updated_at automático
-- 7. RLS: o público lê só o que está publicado, os gestores escrevem
-- 8. Storage: bucket público `conteudo`, escrita só para gestores
--
-- Os ids das tabelas começam em 1000 para não chocarem com os ids das
-- constantes (notícias 0-7, peças 1-21, álbuns até 20), que partilham as
-- mesmas rotas (/noticias/:id, /galeria/:id).
-- ============================================================

-- ── 1. Gestores ──────────────────────────────────────────────
-- As contas criam-se à mão em Authentication > Users; só as que estiverem
-- aqui escrevem. Sem políticas: ninguém lê nem escreve a tabela pela API, e a
-- app pergunta pela função e_gestor().

CREATE TABLE IF NOT EXISTS gestores (
  user_id     UUID        PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  nome        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE gestores ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gestores FROM anon, authenticated;

-- ── 2. É gestor? ─────────────────────────────────────────────
-- SECURITY DEFINER: lê a tabela gestores sem a abrir a quem pergunta.

CREATE OR REPLACE FUNCTION e_gestor()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (SELECT 1 FROM public.gestores WHERE user_id = auth.uid());
$$;

REVOKE ALL ON FUNCTION e_gestor() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION e_gestor() TO authenticated;

-- ── 3. Galeria ───────────────────────────────────────────────
-- O site lê o título e o subtítulo como as constantes: um "A vs B" no
-- subtítulo passa a jogo e o título fica a competição. O escalão, quando
-- escolhido, vale mais do que o que o texto deixa deduzir.

CREATE TABLE IF NOT EXISTS albuns (
  id          BIGINT      GENERATED ALWAYS AS IDENTITY (START WITH 1000) PRIMARY KEY,
  titulo      TEXT        NOT NULL CHECK (length(trim(titulo)) > 0),
  subtitulo   TEXT        NOT NULL CHECK (length(trim(subtitulo)) > 0),   -- o jogo ("A vs B") ou o que foi
  data        DATE        NOT NULL DEFAULT CURRENT_DATE,
  escalao     TEXT,                                   -- 'Seniores', 'Sub-14'... ou NULL (clube, evento)
  publicado   BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Os ficheiros ficam no bucket `conteudo`; aqui só o caminho dentro dele.
CREATE TABLE IF NOT EXISTS album_fotos (
  id            BIGINT      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  album_id      BIGINT      NOT NULL,
  caminho       TEXT        NOT NULL UNIQUE,          -- 'albuns/1000/<uuid>.jpg', lado maior 1600 px; único para repetir um envio sem duplicar
  caminho_mini  TEXT,                                 -- a mesma, lado maior 640 px, para as grelhas
  largura       INT,
  altura        INT,
  ordem         INT         NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT album_fotos_album_id_fkey FOREIGN KEY (album_id) REFERENCES albuns (id) ON DELETE CASCADE
);

-- A capa é uma das fotografias do álbum; apagada a foto, o site usa a primeira.
-- Com duas ligações entre as tabelas, a API lê as fotos com o nome da chave
-- (album_fotos!album_fotos_album_id_fkey).
ALTER TABLE albuns ADD COLUMN IF NOT EXISTS capa_id BIGINT REFERENCES album_fotos (id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS albuns_publicado_data_idx ON albuns (publicado, data DESC);
CREATE INDEX IF NOT EXISTS album_fotos_album_ordem_idx ON album_fotos (album_id, ordem);

-- ── 4. Notícias ──────────────────────────────────────────────
-- O resumo dos cartões tira-se do texto. A primeira fotografia é a capa.

CREATE TABLE IF NOT EXISTS noticias (
  id          BIGINT      GENERATED ALWAYS AS IDENTITY (START WITH 1000) PRIMARY KEY,
  titulo      TEXT        NOT NULL CHECK (length(trim(titulo)) > 0),
  categoria   TEXT        NOT NULL DEFAULT 'CLUBE',
  data        DATE        NOT NULL DEFAULT CURRENT_DATE,
  texto       TEXT        NOT NULL DEFAULT '',
  fotos       TEXT[]      NOT NULL DEFAULT '{}',      -- caminhos no bucket, a primeira é a capa
  publicada   BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Os cartões do site precisam de imagem e de texto: um rascunho pode não ter.
  CONSTRAINT noticias_publicada_completa CHECK (NOT publicada OR (cardinality(fotos) > 0 AND length(trim(texto)) > 0))
);

CREATE INDEX IF NOT EXISTS noticias_publicada_data_idx ON noticias (publicada, data DESC);

-- ── 5. Loja ──────────────────────────────────────────────────
-- Os pedidos continuam a seguir pelo WhatsApp ou por email; aqui só o catálogo.

CREATE TABLE IF NOT EXISTS produtos (
  id          BIGINT       GENERATED ALWAYS AS IDENTITY (START WITH 1000) PRIMARY KEY,
  nome        TEXT         NOT NULL CHECK (length(trim(nome)) > 0),
  preco       NUMERIC(8,2) CHECK (preco IS NULL OR preco >= 0),   -- NULL = sob consulta
  categoria   TEXT         NOT NULL DEFAULT 'OFICIAL'
              CHECK (categoria IN ('OFICIAL', 'TREINO', 'CASUAL', 'ACESSÓRIOS')),
  tamanhos    TEXT[]       NOT NULL DEFAULT '{}',
  fotos       TEXT[]       NOT NULL DEFAULT '{}',     -- caminhos no bucket, a primeira é a principal
  visivel     BOOLEAN      NOT NULL DEFAULT FALSE,
  esgotado    BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  CONSTRAINT produtos_visivel_com_foto CHECK (NOT visivel OR cardinality(fotos) > 0)
);

CREATE INDEX IF NOT EXISTS produtos_visivel_idx ON produtos (visivel);

-- ── 6. updated_at ────────────────────────────────────────────

CREATE OR REPLACE FUNCTION tocar_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS albuns_updated_at ON albuns;
CREATE TRIGGER albuns_updated_at BEFORE UPDATE ON albuns
  FOR EACH ROW EXECUTE FUNCTION tocar_updated_at();

DROP TRIGGER IF EXISTS noticias_updated_at ON noticias;
CREATE TRIGGER noticias_updated_at BEFORE UPDATE ON noticias
  FOR EACH ROW EXECUTE FUNCTION tocar_updated_at();

DROP TRIGGER IF EXISTS produtos_updated_at ON produtos;
CREATE TRIGGER produtos_updated_at BEFORE UPDATE ON produtos
  FOR EACH ROW EXECUTE FUNCTION tocar_updated_at();

-- ── 7. RLS ───────────────────────────────────────────────────
-- Leitura pública só do que está publicado; um gestor vê e muda tudo.
-- O (SELECT public.e_gestor()) corre uma vez por pedido, não uma por linha.

ALTER TABLE albuns      ENABLE ROW LEVEL SECURITY;
ALTER TABLE album_fotos ENABLE ROW LEVEL SECURITY;
ALTER TABLE noticias    ENABLE ROW LEVEL SECURITY;
ALTER TABLE produtos    ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON albuns, album_fotos, noticias, produtos FROM anon, authenticated;
GRANT SELECT ON albuns, album_fotos, noticias, produtos TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON albuns, album_fotos, noticias, produtos TO authenticated;

DROP POLICY IF EXISTS "albuns_leitura_publica" ON albuns;
CREATE POLICY "albuns_leitura_publica" ON albuns
  FOR SELECT TO anon, authenticated
  USING (publicado);

DROP POLICY IF EXISTS "albuns_gestores" ON albuns;
CREATE POLICY "albuns_gestores" ON albuns
  FOR ALL TO authenticated
  USING ((SELECT public.e_gestor()))
  WITH CHECK ((SELECT public.e_gestor()));

-- As fotografias seguem o álbum: só se veem as de álbuns publicados.
DROP POLICY IF EXISTS "album_fotos_leitura_publica" ON album_fotos;
CREATE POLICY "album_fotos_leitura_publica" ON album_fotos
  FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.albuns a WHERE a.id = album_id AND a.publicado));

DROP POLICY IF EXISTS "album_fotos_gestores" ON album_fotos;
CREATE POLICY "album_fotos_gestores" ON album_fotos
  FOR ALL TO authenticated
  USING ((SELECT public.e_gestor()))
  WITH CHECK ((SELECT public.e_gestor()));

DROP POLICY IF EXISTS "noticias_leitura_publica" ON noticias;
CREATE POLICY "noticias_leitura_publica" ON noticias
  FOR SELECT TO anon, authenticated
  USING (publicada);

DROP POLICY IF EXISTS "noticias_gestores" ON noticias;
CREATE POLICY "noticias_gestores" ON noticias
  FOR ALL TO authenticated
  USING ((SELECT public.e_gestor()))
  WITH CHECK ((SELECT public.e_gestor()));

DROP POLICY IF EXISTS "produtos_leitura_publica" ON produtos;
CREATE POLICY "produtos_leitura_publica" ON produtos
  FOR SELECT TO anon, authenticated
  USING (visivel);

DROP POLICY IF EXISTS "produtos_gestores" ON produtos;
CREATE POLICY "produtos_gestores" ON produtos
  FOR ALL TO authenticated
  USING ((SELECT public.e_gestor()))
  WITH CHECK ((SELECT public.e_gestor()));

-- ── 8. Storage ───────────────────────────────────────────────
-- Bucket público: o site abre as fotografias pelo endereço público, que não
-- passa pelas políticas. As políticas abaixo são só para enviar e apagar, e
-- o SELECT é o que o Storage pede para apagar. O telemóvel reduz cada
-- fotografia a JPEG antes de a enviar, por isso 5 MB chegam com folga.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('conteudo', 'conteudo', TRUE, 5242880, ARRAY['image/jpeg', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "conteudo_gestores_enviar" ON storage.objects;
CREATE POLICY "conteudo_gestores_enviar" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'conteudo'
    AND (storage.foldername(name))[1] IN ('albuns', 'noticias', 'produtos')
    AND (SELECT public.e_gestor())
  );

DROP POLICY IF EXISTS "conteudo_gestores_ler" ON storage.objects;
CREATE POLICY "conteudo_gestores_ler" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'conteudo' AND (SELECT public.e_gestor()));

DROP POLICY IF EXISTS "conteudo_gestores_apagar" ON storage.objects;
CREATE POLICY "conteudo_gestores_apagar" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'conteudo' AND (SELECT public.e_gestor()));

-- ── Dar acesso a uma pessoa ──────────────────────────────────
-- 0. Uma vez só: Authentication > Sign In / Providers > desligar «Allow new
--    users to sign up». As contas criam-se à mão; com o registo aberto, qualquer
--    pessoa criava conta (sem poder escrever, mas ficava na lista de Users).
-- 1. Authentication > Users > Add user > Create new user (email e palavra-passe,
--    com «Auto Confirm User» ligado).
-- 2. Aqui, com o email dessa conta:
--   INSERT INTO gestores (user_id, nome)
--   SELECT id, 'Nome da pessoa' FROM auth.users WHERE email = 'pessoa@exemplo.pt'
--   ON CONFLICT (user_id) DO NOTHING;
-- Tirar o acesso: DELETE FROM gestores WHERE user_id = (SELECT id FROM auth.users WHERE email = '...');
--
-- ── Verificação ──────────────────────────────────────────────
--   SELECT g.nome, u.email FROM gestores g JOIN auth.users u ON u.id = g.user_id;
--   SELECT id, public FROM storage.buckets WHERE id = 'conteudo';       -- public = true
--   SELECT policyname FROM pg_policies WHERE tablename IN ('albuns', 'album_fotos', 'noticias', 'produtos', 'objects');
--
-- ── Desfazer ─────────────────────────────────────────────────
-- O bucket apaga-se no painel (Storage > conteudo > Empty bucket e Delete
-- bucket): o Supabase não deixa apagar ficheiros do Storage pelo SQL.
--   DROP POLICY IF EXISTS "conteudo_gestores_enviar" ON storage.objects;
--   DROP POLICY IF EXISTS "conteudo_gestores_ler" ON storage.objects;
--   DROP POLICY IF EXISTS "conteudo_gestores_apagar" ON storage.objects;
--   DROP TABLE IF EXISTS produtos, noticias, album_fotos, albuns CASCADE;
--   DROP FUNCTION IF EXISTS tocar_updated_at(), e_gestor();
--   DROP TABLE IF EXISTS gestores;
