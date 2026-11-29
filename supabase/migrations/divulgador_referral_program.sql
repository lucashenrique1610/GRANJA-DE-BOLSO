-- Programa de indicacao de divulgadores
-- Objetivos:
-- 1) armazenar codigo unico de divulgador por usuario
-- 2) registrar quem indicou quem (relacao divulgador x indicado)
-- 3) gerar codigo automaticamente quando usuario for promovido a divulgador
-- 4) impedir auto-indicacao e multiplas indicacoes do mesmo usuario
-- 5) validar codigo de indicacao e permitir registrar indicacao via RPC segura
-- 6) habilitar RLS para que cada divulgador veja apenas suas proprias metricas

-- ============================================================================
-- PARTE 1: Colunas extras na tabela public.users
-- ============================================================================

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS divulgador_codigo VARCHAR(16),
  ADD COLUMN IF NOT EXISTS indicado_por_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS indicado_por_codigo VARCHAR(16);

ALTER TABLE public.users
  DROP CONSTRAINT IF EXISTS users_divulgador_codigo_key;

ALTER TABLE public.users
  ADD CONSTRAINT users_divulgador_codigo_key UNIQUE (divulgador_codigo);

ALTER TABLE public.users
  DROP CONSTRAINT IF EXISTS users_divulgador_codigo_check;

ALTER TABLE public.users
  ADD CONSTRAINT users_divulgador_codigo_check
  CHECK (
    divulgador_codigo IS NULL
    OR divulgador_codigo ~ '^[A-Z0-9\-]{4,16}$'
  );

-- ============================================================================
-- PARTE 2: Tabela principal de rastreamento de indicacoes
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.divulgador_referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  divulgador_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  indicado_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  codigo_usado VARCHAR(16) NOT NULL,
  data_cadastro_indicado TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  assinou_plano BOOLEAN NOT NULL DEFAULT FALSE,
  data_assinatura TIMESTAMPTZ NULL,
  plano_assinado VARCHAR(64) NULL,
  valor_assinatura_cents INT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.divulgador_referrals
  DROP CONSTRAINT IF EXISTS divulgador_referrals_indicado_user_id_key;

ALTER TABLE public.divulgador_referrals
  ADD CONSTRAINT divulgador_referrals_indicado_user_id_key UNIQUE (indicado_user_id);

CREATE INDEX IF NOT EXISTS divulgador_referrals_divulgador_user_id_idx
  ON public.divulgador_referrals (divulgador_user_id);

CREATE INDEX IF NOT EXISTS divulgador_referrals_criado_por_codigo_idx
  ON public.divulgador_referrals (codigo_usado);

ALTER TABLE public.divulgador_referrals ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- PARTE 3: Gerador automatico de codigo de divulgador
-- ============================================================================

CREATE OR REPLACE FUNCTION public.gerar_codigo_divulgador(p_full_name TEXT, p_existing_base TEXT DEFAULT NULL)
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  clean_name TEXT;
  base_name TEXT;
  counter INT := 0;
  candidate_code TEXT;
  random_suffix TEXT;
BEGIN
  IF p_full_name IS NULL OR BTRIM(p_full_name) = '' THEN
    clean_name := 'GRANJA';
  ELSE
    clean_name := UPPER(REGEXP_REPLACE(p_full_name, '[^a-zA-Z]', '', 'g'));
    IF clean_name = '' THEN
      clean_name := 'GRANJA';
    END IF;
  END IF;

  IF p_existing_base IS NOT NULL AND BTRIM(p_existing_base) <> '' THEN
    base_name := UPPER(BTRIM(p_existing_base));
  ELSE
    base_name := SUBSTRING(clean_name, 1, 4);
    IF LENGTH(base_name) < 3 THEN
      base_name := RPAD(base_name, 3, 'X');
    END IF;
  END IF;

  LOOP
    counter := counter + 1;

    IF counter = 1 THEN
      random_suffix := TRIM(TO_CHAR(TRUNC(10 + RANDOM() * 89), '00'));
    ELSE
      random_suffix := TRIM(TO_CHAR(TRUNC(100 + RANDOM() * 899), '000'));
    END IF;

    candidate_code := 'GB-' || base_name || random_suffix;

    EXIT WHEN NOT EXISTS (
      SELECT 1 FROM public.users WHERE divulgador_codigo = candidate_code
    );

    EXIT WHEN counter >= 50;
  END LOOP;

  RETURN candidate_code;
END;
$$;

REVOKE ALL ON FUNCTION public.gerar_codigo_divulgador(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.gerar_codigo_divulgador(TEXT, TEXT) TO service_role;

-- ============================================================================
-- PARTE 4: Trigger que gera codigo automatico ao promover usuario a divulgador
-- ============================================================================

CREATE OR REPLACE FUNCTION public.trigger_gerar_codigo_divulgador_on_activate()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  jwt_role TEXT := COALESCE(current_setting('request.jwt.claim.role', true), '');
  bypass_guard TEXT := COALESCE(current_setting('app.bypass_divulgador_guard', true), '');
  pode_alterar BOOLEAN := FALSE;
BEGIN
  pode_alterar := (jwt_role = 'service_role') OR (bypass_guard = 'on');

  IF pode_alterar
     AND NEW.is_divulgador = TRUE
     AND (OLD.is_divulgador = FALSE OR OLD.is_divulgador IS NULL)
     AND NULLIF(BTRIM(NEW.divulgador_codigo), '') IS NULL THEN
    NEW.divulgador_codigo := public.gerar_codigo_divulgador(NEW.full_name);
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_gerar_codigo_divulgador_on_activate ON public.users;

CREATE TRIGGER trg_gerar_codigo_divulgador_on_activate
BEFORE UPDATE ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.trigger_gerar_codigo_divulgador_on_activate();

-- ============================================================================
-- PARTE 5: Protecao contra alteracao de codigo ja gerado
-- ============================================================================

CREATE OR REPLACE FUNCTION public.prevent_divulgador_codigo_tampering()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  jwt_role TEXT := COALESCE(current_setting('request.jwt.claim.role', true), '');
  bypass_guard TEXT := COALESCE(current_setting('app.bypass_divulgador_guard', true), '');
BEGIN
  IF jwt_role = 'service_role' OR bypass_guard = 'on' THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' AND NULLIF(BTRIM(NEW.divulgador_codigo), '') IS NOT NULL THEN
    RAISE EXCEPTION 'Nao e possivel definir o codigo de divulgador durante o cadastro.'
      USING ERRCODE = '42501';
  END IF;

  IF TG_OP = 'UPDATE'
     AND NULLIF(BTRIM(OLD.divulgador_codigo), '') IS NOT NULL
     AND NEW.divulgador_codigo IS DISTINCT FROM OLD.divulgador_codigo THEN
    RAISE EXCEPTION 'O codigo de divulgador, uma vez gerado, nao pode ser alterado.'
      USING ERRCODE = '42501';
  END IF;

  IF TG_OP = 'UPDATE'
     AND (
       NEW.indicado_por_user_id IS DISTINCT FROM OLD.indicado_por_user_id
       OR NEW.indicado_por_codigo IS DISTINCT FROM OLD.indicado_por_codigo
     ) THEN
    RAISE EXCEPTION 'A relacao de indicacao so pode ser alterada via RPC administrativa.'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_divulgador_codigo_tampering ON public.users;

CREATE TRIGGER trg_prevent_divulgador_codigo_tampering
BEFORE INSERT OR UPDATE ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.prevent_divulgador_codigo_tampering();

-- ============================================================================
-- PARTE 6: RPC publica para validar um codigo de divulgador (usada no cadastro)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.validar_codigo_divulgador(p_codigo TEXT)
RETURNS TABLE (
  valido BOOLEAN,
  codigo_formatado TEXT,
  divulgador_user_id UUID,
  divulgador_nome TEXT,
  mensagem TEXT
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  normalized_code TEXT;
  found_user RECORD;
BEGIN
  normalized_code := UPPER(NULLIF(BTRIM(COALESCE(p_codigo, '')), ''));

  IF normalized_code IS NULL THEN
    valido := FALSE;
    codigo_formatado := NULL;
    divulgador_user_id := NULL;
    divulgador_nome := NULL;
    mensagem := 'Informe um codigo de indicacao.';
    RETURN NEXT;
    RETURN;
  END IF;

  SELECT u.id, u.full_name, u.is_divulgador, u.divulgador_codigo
  INTO found_user
  FROM public.users AS u
  WHERE u.divulgador_codigo = normalized_code
  LIMIT 1;

  IF found_user IS NULL THEN
    valido := FALSE;
    codigo_formatado := normalized_code;
    divulgador_user_id := NULL;
    divulgador_nome := NULL;
    mensagem := 'Codigo nao encontrado. Verifique se digitou corretamente.';
    RETURN NEXT;
    RETURN;
  END IF;

  IF NOT found_user.is_divulgador THEN
    valido := FALSE;
    codigo_formatado := normalized_code;
    divulgador_user_id := NULL;
    divulgador_nome := NULL;
    mensagem := 'Este codigo esta inativo. Procure o divulgador para mais informacoes.';
    RETURN NEXT;
    RETURN;
  END IF;

  valido := TRUE;
  codigo_formatado := normalized_code;
  divulgador_user_id := found_user.id;
  divulgador_nome := COALESCE(found_user.full_name, 'Divulgador Granja de Bolso');
  mensagem := 'Codigo valido. Voce sera indicado por ' || divulgador_nome || '.';
  RETURN NEXT;
END;
$$;

REVOKE ALL ON FUNCTION public.validar_codigo_divulgador(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.validar_codigo_divulgador(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.validar_codigo_divulgador(TEXT) TO anon;
GRANT EXECUTE ON FUNCTION public.validar_codigo_divulgador(TEXT) TO service_role;

-- ============================================================================
-- PARTE 7: RPC segura para registrar uma indicacao apos o cadastro
-- ============================================================================

CREATE OR REPLACE FUNCTION public.registrar_indicacao(
  p_codigo_divulgador TEXT
)
RETURNS TABLE (
  sucesso BOOLEAN,
  mensagem TEXT,
  divulgador_nome TEXT,
  codigo_aplicado TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  caller_uid UUID := auth.uid();
  normalized_code TEXT;
  found_divulgador RECORD;
  existing_referral RECORD;
BEGIN
  sucesso := FALSE;
  mensagem := '';
  divulgador_nome := NULL;
  codigo_aplicado := NULL;

  IF caller_uid IS NULL THEN
    mensagem := 'Usuario nao autenticado. Efetue login para aplicar o codigo de indicacao.';
    RETURN NEXT;
    RETURN;
  END IF;

  normalized_code := UPPER(NULLIF(BTRIM(COALESCE(p_codigo_divulgador, '')), ''));
  IF normalized_code IS NULL THEN
    mensagem := 'Informe um codigo de indicacao valido.';
    RETURN NEXT;
    RETURN;
  END IF;

  SELECT u.id, u.full_name, u.divulgador_codigo, u.is_divulgador
  INTO found_divulgador
  FROM public.users AS u
  WHERE u.divulgador_codigo = normalized_code
  LIMIT 1;

  IF found_divulgador IS NULL OR NOT found_divulgador.is_divulgador THEN
    mensagem := 'Codigo de indicacao invalido ou inativo.';
    RETURN NEXT;
    RETURN;
  END IF;

  IF found_divulgador.id = caller_uid THEN
    mensagem := 'Voce nao pode usar o seu proprio codigo de indicacao.';
    RETURN NEXT;
    RETURN;
  END IF;

  SELECT *
  INTO existing_referral
  FROM public.divulgador_referrals AS r
  WHERE r.indicado_user_id = caller_uid
  LIMIT 1;

  IF existing_referral IS NOT NULL THEN
    mensagem := 'Este usuario ja possui uma indicacao registrada e nao pode ser alterada.';
    RETURN NEXT;
    RETURN;
  END IF;

  PERFORM set_config('app.bypass_divulgador_guard', 'on', true);

  UPDATE public.users
  SET
    indicado_por_user_id = found_divulgador.id,
    indicado_por_codigo = normalized_code
  WHERE id = caller_uid;

  INSERT INTO public.divulgador_referrals (
    divulgador_user_id,
    indicado_user_id,
    codigo_usado
  ) VALUES (
    found_divulgador.id,
    caller_uid,
    normalized_code
  );

  sucesso := TRUE;
  mensagem := 'Indicacao registrada com sucesso. Obrigado por usar o codigo de ' || COALESCE(found_divulgador.full_name, 'nosso divulgador') || '!';
  divulgador_nome := COALESCE(found_divulgador.full_name, 'Divulgador Granja de Bolso');
  codigo_aplicado := normalized_code;
  RETURN NEXT;
END;
$$;

REVOKE ALL ON FUNCTION public.registrar_indicacao(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.registrar_indicacao(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.registrar_indicacao(TEXT) TO service_role;

-- ============================================================================
-- PARTE 8: RPC para o divulgador consultar suas proprias metricas
-- ============================================================================

CREATE OR REPLACE FUNCTION public.divulgador_minhas_metricas()
RETURNS TABLE (
  codigo TEXT,
  data_ativacao TIMESTAMPTZ,
  total_indicados_cadastrados BIGINT,
  total_que_assinaram BIGINT,
  receita_gerada_cents BIGINT
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  caller_uid UUID := auth.uid();
  caller_user RECORD;
BEGIN
  IF caller_uid IS NULL THEN
    RAISE EXCEPTION 'Usuario nao autenticado.' USING ERRCODE = '42501';
  END IF;

  SELECT u.divulgador_codigo, u.is_divulgador, u.divulgador_enabled_at
  INTO caller_user
  FROM public.users AS u
  WHERE u.id = caller_uid
  LIMIT 1;

  IF caller_user IS NULL OR NOT caller_user.is_divulgador OR caller_user.divulgador_codigo IS NULL THEN
    RAISE EXCEPTION 'Usuario nao e um divulgador ativo.' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    caller_user.divulgador_codigo AS codigo,
    caller_user.divulgador_enabled_at AS data_ativacao,
    COUNT(r.id) AS total_indicados_cadastrados,
    COUNT(r.id) FILTER (WHERE r.assinou_plano = TRUE) AS total_que_assinaram,
    COALESCE(SUM(r.valor_assinatura_cents), 0)::BIGINT AS receita_gerada_cents
  FROM public.divulgador_referrals AS r
  WHERE r.divulgador_user_id = caller_uid;
END;
$$;

REVOKE ALL ON FUNCTION public.divulgador_minhas_metricas() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.divulgador_minhas_metricas() TO authenticated;
GRANT EXECUTE ON FUNCTION public.divulgador_minhas_metricas() TO service_role;

-- ============================================================================
-- PARTE 9: RPC administrativa para marcar indicacao como assinante (Stripe webhook)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.admin_marcar_indicado_assinante(
  p_indicado_user_id UUID,
  p_plano VARCHAR(64),
  p_valor_cents INT
)
RETURNS TABLE (
  sucesso BOOLEAN,
  mensagem TEXT,
  divulgador_user_id UUID,
  indicado_user_id UUID
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  jwt_role TEXT := COALESCE(current_setting('request.jwt.claim.role', true), '');
  target_referral RECORD;
BEGIN
  sucesso := FALSE;
  mensagem := '';
  divulgador_user_id := NULL;
  admin_marcar_indicado_assinante.indicado_user_id := p_indicado_user_id;

  IF jwt_role <> 'service_role' THEN
    RAISE EXCEPTION 'Somente processos de backend podem marcar assinatura de indicacao.' USING ERRCODE = '42501';
  END IF;

  IF p_indicado_user_id IS NULL THEN
    mensagem := 'Informe o usuario alvo.';
    RETURN NEXT;
    RETURN;
  END IF;

  SELECT *
  INTO target_referral
  FROM public.divulgador_referrals AS r
  WHERE r.indicado_user_id = p_indicado_user_id
  LIMIT 1;

  IF target_referral IS NULL THEN
    mensagem := 'Usuario alvo nao possui indicacao registrada.';
    RETURN NEXT;
    RETURN;
  END IF;

  IF target_referral.assinou_plano = TRUE THEN
    mensagem := 'Assinatura ja registrada para esta indicacao. Nada foi alterado.';
    sucesso := TRUE;
    divulgador_user_id := target_referral.divulgador_user_id;
    RETURN NEXT;
    RETURN;
  END IF;

  UPDATE public.divulgador_referrals
  SET
    assinou_plano = TRUE,
    data_assinatura = NOW(),
    plano_assinado = p_plano,
    valor_assinatura_cents = p_valor_cents,
    updated_at = NOW()
  WHERE id = target_referral.id;

  sucesso := TRUE;
  mensagem := 'Assinatura registrada na indicacao.';
  divulgador_user_id := target_referral.divulgador_user_id;
  RETURN NEXT;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_marcar_indicado_assinante(UUID, VARCHAR, INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_marcar_indicado_assinante(UUID, VARCHAR, INT) TO service_role;

-- ============================================================================
-- PARTE 10: Row Level Security em divulgador_referrals
-- ============================================================================

DROP POLICY IF EXISTS divulgador_referrals_select_own_divulgador ON public.divulgador_referrals;
DROP POLICY IF EXISTS divulgador_referrals_select_own_indicado ON public.divulgador_referrals;
DROP POLICY IF EXISTS divulgador_referrals_service_all ON public.divulgador_referrals;

GRANT SELECT ON public.divulgador_referrals TO authenticated;

CREATE POLICY divulgador_referrals_select_own_divulgador
ON public.divulgador_referrals
FOR SELECT
TO authenticated
USING (auth.uid() = divulgador_user_id);

CREATE POLICY divulgador_referrals_select_own_indicado
ON public.divulgador_referrals
FOR SELECT
TO authenticated
USING (auth.uid() = indicado_user_id);

-- ============================================================================
-- PARTE 11: Grant de leitura das novas colunas em public.users
-- ============================================================================

GRANT SELECT (divulgador_codigo, indicado_por_user_id, indicado_por_codigo)
  ON public.users TO authenticated;

-- ============================================================================
-- PARTE 12: Backfill de divulgadores que ja existem (gerar codigo para eles)
-- ============================================================================

DO $$
DECLARE
  sem_codigo CURSOR FOR
    SELECT u.id, u.full_name
    FROM public.users AS u
    WHERE u.is_divulgador = TRUE
      AND NULLIF(BTRIM(u.divulgador_codigo), '') IS NULL
    FOR UPDATE;
  user_row RECORD;
  novo_codigo TEXT;
BEGIN
  OPEN sem_codigo;
  LOOP
    FETCH sem_codigo INTO user_row;
    EXIT WHEN NOT FOUND;

    PERFORM set_config('app.bypass_divulgador_guard', 'on', true);

    novo_codigo := public.gerar_codigo_divulgador(user_row.full_name);

    UPDATE public.users
    SET divulgador_codigo = novo_codigo
    WHERE CURRENT OF sem_codigo;
  END LOOP;
  CLOSE sem_codigo;
END;
$$;
