-- ============================================================================
-- Expansao das metricas do painel do divulgador
-- Objetivos:
-- 1) incluir contagem de indicados EM PERIODO DE TESTE (trialing ativo)
-- 2) incluir contagem de indicados QUE SO USARAM O TESTE E NAO ASSINARAM
-- 3) manter retrocompatibilidade com a estrutura antiga
-- ============================================================================

DROP FUNCTION IF EXISTS public.divulgador_minhas_metricas();

CREATE OR REPLACE FUNCTION public.divulgador_minhas_metricas()
RETURNS TABLE (
  codigo TEXT,
  data_ativacao TIMESTAMPTZ,
  total_indicados_cadastrados BIGINT,
  total_que_assinaram BIGINT,
  total_em_teste BIGINT,
  total_apenas_teste_nao_assinou BIGINT,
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
    COUNT(r.id) FILTER (
      WHERE r.assinou_plano = FALSE
        AND EXISTS (
          SELECT 1
          FROM public.user_subscriptions AS us
          WHERE us.user_id = r.indicado_user_id
            AND us.status = 'trialing'
            AND us.trial_ends_at IS NOT NULL
            AND us.trial_ends_at > NOW()
        )
    ) AS total_em_teste,
    COUNT(r.id) FILTER (
      WHERE r.assinou_plano = FALSE
        AND (
          -- Status explicitamente expirados/cancelados
          EXISTS (
            SELECT 1
            FROM public.user_subscriptions AS us
            WHERE us.user_id = r.indicado_user_id
              AND us.status IN ('trial_expired', 'canceled', 'incomplete_expired', 'unpaid')
          )
          -- OU trial vencido ainda marcado como trialing
          OR EXISTS (
            SELECT 1
            FROM public.user_subscriptions AS us
            WHERE us.user_id = r.indicado_user_id
              AND us.status = 'trialing'
              AND (us.trial_ends_at IS NULL OR us.trial_ends_at <= NOW())
          )
          -- OU sem assinatura / inactive
          OR NOT EXISTS (
            SELECT 1
            FROM public.user_subscriptions AS us
            WHERE us.user_id = r.indicado_user_id
              AND us.status IN ('trialing', 'active')
          )
        )
    ) AS total_apenas_teste_nao_assinou,
    COALESCE(SUM(r.valor_assinatura_cents), 0)::BIGINT AS receita_gerada_cents
  FROM public.divulgador_referrals AS r
  WHERE r.divulgador_user_id = caller_uid;
END;
$$;

REVOKE ALL ON FUNCTION public.divulgador_minhas_metricas() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.divulgador_minhas_metricas() TO authenticated;
GRANT EXECUTE ON FUNCTION public.divulgador_minhas_metricas() TO service_role;

-- ============================================================================
-- RPC administrativa (Admin) — mesmo conjunto de metricas por divulgador
-- ============================================================================

DROP FUNCTION IF EXISTS public.admin_get_divulgador_metricas(UUID);
DROP FUNCTION IF EXISTS public.admin_get_divulgador_metricas();

CREATE OR REPLACE FUNCTION public.admin_get_divulgador_metricas(p_divulgador_user_id UUID DEFAULT NULL)
RETURNS TABLE (
  user_id UUID,
  codigo TEXT,
  total_indicados_cadastrados BIGINT,
  total_que_assinaram BIGINT,
  total_em_teste BIGINT,
  total_apenas_teste_nao_assinou BIGINT,
  receita_gerada_cents BIGINT
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  jwt_role TEXT := COALESCE(current_setting('request.jwt.claim.role', true), '');
BEGIN
  IF jwt_role <> 'service_role' THEN
    RAISE EXCEPTION 'Acesso restrito ao painel administrativo.' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    u.id AS user_id,
    u.divulgador_codigo AS codigo,
    COUNT(r.id) AS total_indicados_cadastrados,
    COUNT(r.id) FILTER (WHERE r.assinou_plano = TRUE) AS total_que_assinaram,
    COUNT(r.id) FILTER (
      WHERE r.assinou_plano = FALSE
        AND EXISTS (
          SELECT 1
          FROM public.user_subscriptions AS us
          WHERE us.user_id = r.indicado_user_id
            AND us.status = 'trialing'
            AND us.trial_ends_at IS NOT NULL
            AND us.trial_ends_at > NOW()
        )
    ) AS total_em_teste,
    COUNT(r.id) FILTER (
      WHERE r.assinou_plano = FALSE
        AND (
          -- Status explicitamente expirados/cancelados
          EXISTS (
            SELECT 1
            FROM public.user_subscriptions AS us
            WHERE us.user_id = r.indicado_user_id
              AND us.status IN ('trial_expired', 'canceled', 'incomplete_expired', 'unpaid')
          )
          -- OU trial vencido ainda marcado como trialing
          OR EXISTS (
            SELECT 1
            FROM public.user_subscriptions AS us
            WHERE us.user_id = r.indicado_user_id
              AND us.status = 'trialing'
              AND (us.trial_ends_at IS NULL OR us.trial_ends_at <= NOW())
          )
          -- OU sem assinatura / inactive
          OR NOT EXISTS (
            SELECT 1
            FROM public.user_subscriptions AS us
            WHERE us.user_id = r.indicado_user_id
              AND us.status IN ('trialing', 'active')
          )
        )
    ) AS total_apenas_teste_nao_assinou,
    COALESCE(SUM(r.valor_assinatura_cents), 0)::BIGINT AS receita_gerada_cents
  FROM public.users AS u
  LEFT JOIN public.divulgador_referrals AS r
    ON r.divulgador_user_id = u.id
  WHERE u.is_divulgador = TRUE
    AND u.divulgador_codigo IS NOT NULL
    AND (p_divulgador_user_id IS NULL OR u.id = p_divulgador_user_id)
  GROUP BY u.id, u.divulgador_codigo
  ORDER BY total_indicados_cadastrados DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_get_divulgador_metricas(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_get_divulgador_metricas(UUID) TO service_role;
