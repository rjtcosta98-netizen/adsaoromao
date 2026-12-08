-- ============================================================
-- Migração: botão «Atualizar» no telemóvel -> sincronização no PC
-- Corre no SQL Editor do Supabase (projeto hwfgehcmvggpdskrbzja)
--
-- A recolha da FPF só corre num PC com o Chrome instalado (scripts/lib/fpf.ts).
-- O telemóvel não fala com o PC: deixa um pedido nesta fila e o serviço do PC
-- (scripts/servico-sync.mjs) vê-a a cada minuto.
--
-- 1. sync_pedidos: a fila e o resultado de cada corrida
-- 2. sync_config: o hash da chave do botão e o último sinal de vida do PC
-- 3. estado_sync / pedir_sync: o que a página /atualizar.html chama com a
--    chave anon, sempre com a chave do botão
-- ============================================================

-- ── 1. Fila ──────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS sync_pedidos (
  id            BIGSERIAL   PRIMARY KEY,
  origem        TEXT        NOT NULL DEFAULT 'telemovel',   -- 'telemovel' | 'automatico'
  estado        TEXT        NOT NULL DEFAULT 'pendente'
                CHECK (estado IN ('pendente', 'a_correr', 'feito', 'falhou')),
  pedido_em     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  iniciado_em   TIMESTAMPTZ,
  terminado_em  TIMESTAMPTZ,
  erro          TEXT
);

-- ── 2. Configuração (uma linha só) ───────────────────────────
-- O PC grava aqui o sha256 da SYNC_CHAVE do .env.local sempre que o serviço
-- arranca. A chave em claro nunca sai do PC nem do telemóvel.

CREATE TABLE IF NOT EXISTS sync_config (
  id           SMALLINT    PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  chave_hash   TEXT        NOT NULL,
  pc_visto_em  TIMESTAMPTZ
);

-- RLS sem políticas: só o service_role (o PC) lê e escreve as tabelas.
ALTER TABLE sync_pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync_config  ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sync_pedidos, sync_config FROM anon, authenticated;

-- ── 3. Funções da página do telemóvel ────────────────────────
-- SECURITY DEFINER: correm com os direitos de quem as criou, por isso chegam às
-- tabelas acima; a chave do botão é a única porta.

CREATE OR REPLACE FUNCTION estado_sync(p_chave TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_config public.sync_config;
BEGIN
  SELECT * INTO v_config FROM public.sync_config WHERE id = 1;

  -- Sem linha (o PC nunca arrancou o serviço) também dá chave errada.
  IF v_config.chave_hash IS DISTINCT FROM encode(sha256(convert_to(coalesce(p_chave, ''), 'UTF8')), 'hex') THEN
    RETURN jsonb_build_object('erro', 'chave');
  END IF;

  RETURN jsonb_build_object(
    'pc_visto_em', v_config.pc_visto_em,
    'pedido', (SELECT to_jsonb(p) FROM public.sync_pedidos p ORDER BY p.id DESC LIMIT 1)
  );
END;
$$;

CREATE OR REPLACE FUNCTION pedir_sync(p_chave TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_ultimo  public.sync_pedidos;
  v_motivo  TEXT;
BEGIN
  IF public.estado_sync(p_chave) ? 'erro' THEN
    RETURN public.estado_sync(p_chave);
  END IF;

  -- Dois toques seguidos no botão não criam dois pedidos.
  PERFORM pg_advisory_xact_lock(hashtext('pedir_sync'));

  SELECT * INTO v_ultimo FROM public.sync_pedidos ORDER BY id DESC LIMIT 1;

  IF v_ultimo.estado IN ('pendente', 'a_correr') THEN
    v_motivo := v_ultimo.estado;
  ELSIF COALESCE(v_ultimo.terminado_em, v_ultimo.iniciado_em, v_ultimo.pedido_em) > NOW() - INTERVAL '30 minutes' THEN
    -- Intervalo mínimo desde o fim da última corrida (e não desde o pedido, que
    -- pode ter esperado horas pelo PC): em rajada a FPF responde 403/429.
    v_motivo := 'espera';
  ELSE
    INSERT INTO public.sync_pedidos (origem) VALUES ('telemovel');
  END IF;

  RETURN public.estado_sync(p_chave)
    || jsonb_build_object('aceite', v_motivo IS NULL, 'motivo', v_motivo);
END;
$$;

REVOKE ALL ON FUNCTION estado_sync(TEXT), pedir_sync(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION estado_sync(TEXT), pedir_sync(TEXT) TO anon, authenticated;

-- ── Verificação (depois de o serviço arrancar no PC) ─────────
--   SELECT pc_visto_em FROM sync_config;                  -- muda a cada minuto
--   SELECT * FROM sync_pedidos ORDER BY id DESC LIMIT 10;
--   SELECT estado_sync('errada');                         -- {"erro": "chave"}
--
-- ── Desfazer ─────────────────────────────────────────────────
--   DROP FUNCTION IF EXISTS pedir_sync(TEXT), estado_sync(TEXT);
--   DROP TABLE IF EXISTS sync_pedidos, sync_config;
