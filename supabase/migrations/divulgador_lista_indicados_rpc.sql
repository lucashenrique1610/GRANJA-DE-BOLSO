-- ============================================================================
-- RPC de listagem de indicados com SECURITY DEFINER
-- Objetivo: Resolver o problema de RLS que impede o divulgador de ver
-- o status de trial dos indicados através de JOIN no cliente
-- ============================================================================
-- Problema original:
-- - user_subscriptions tem RLS que só deixa o usuário ver a própria assinatura
-- - Não existe FK divulgador_referrals_indicado_user_id_fkey para user_subscriptions
-- - O frontend não consegue fazer JOIN para pegar status de trial
-- Solução:
-- - RPC com SECURITY DEFINER bypassa RLS
-- - Retorna todos os dados necessários em uma única chamada
-- - Inclui nome e e-mail para evitar RLS de users
-- ============================================================================

DROP FUNCTION IF EXISTS public.divulgador_lista_indicados();

CREATE OR REPLACE FUNCTION public.divulgador_lista_indicados()
RETURNS TABLE (
  id UUID,
  indicado_user_id UUID,
  indicado_nome TEXT,
  indicado_email TEXT,
  codigo_usado TEXT,
  data_cadastro_indicado TIMESTAMPTZ,
  assinou_plano BOOLEAN,
  data_assinatura TIMESTAMPTZ,
  plano_assinado TEXT,
  valor_assinatura_cents BIGINT,
  status_billing TEXT,
  trial_ends_at TIMESTAMPTZ,
  dias_restantes_teste INTEGER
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

  SELECT u.is_divulgador
  INTO caller_user
  FROM public.users AS u
  WHERE u.id = caller_uid
  LIMIT 1;

  IF caller_user IS NULL OR NOT caller_user.is_divulgador THEN
    RAISE EXCEPTION 'Usuario nao e um divulgador ativo.' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    r.id,
    r.indicado_user_id,
    COALESCE(u.full_name, 'Sem nome') AS indicado_nome,
    COALESCE(u.email, 'Sem e-mail') AS indicado_email,
    r.codigo_usado,
    r.data_cadastro_indicado,
    r.assinou_plano,
    r.data_assinatura,
    r.plano_assinado,
    r.valor_assinatura_cents,
    -- Calcular status_billing (mesma lógica das métricas)
    CASE
      WHEN r.assinou_plano = TRUE THEN
        'assinou'
      WHEN us.status = 'trialing' AND us.trial_ends_at IS NOT NULL AND us.trial_ends_at > NOW() THEN
        'trial_active'
      WHEN us.status IN ('trial_expired', 'canceled', 'incomplete_expired', 'unpaid') THEN
        'trial_expired_nao_assinou'
      WHEN us.status = 'trialing' AND (us.trial_ends_at IS NULL OR us.trial_ends_at <= NOW()) THEN
        'trial_expired_nao_assinou'
      WHEN us.id IS NULL THEN
        'sem_info'
      ELSE
        'sem_info'
    END AS status_billing,
    COALESCE(us.trial_ends_at, NULL) AS trial_ends_at,
    -- Calcular dias restantes
    CASE
      WHEN us.trial_ends_at IS NOT NULL THEN
        GREATEST(0, EXTRACT(DAY FROM (us.trial_ends_at - NOW()))::INTEGER)
      ELSE
        NULL
    END AS dias_restantes_teste
  FROM public.divulgador_referrals AS r
  LEFT JOIN public.users AS u ON u.id = r.indicado_user_id
  LEFT JOIN public.user_subscriptions AS us ON us.user_id = r.indicado_user_id
  WHERE r.divulgador_user_id = caller_uid
  ORDER BY r.data_cadastro_indicado DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.divulgador_lista_indicados() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.divulgador_lista_indicados() TO authenticated;
GRANT EXECUTE ON FUNCTION public.divulgador_lista_indicados() TO service_role;

-- ============================================================================
-- Comentário sobre a lógica de status_billing:
-- ============================================================================
-- 'assinou': assinou_plano = TRUE (prioridade máxima)
-- 'trial_active': status = 'trialing' E trial_ends_at > NOW()
-- 'trial_expired_nao_assinou': status em (trial_expired, canceled, incomplete_expired, unpaid)
-- 'trial_expired_nao_assinou': status = 'trialing' MAS trial_ends_at <= NOW (trial vencido)
-- 'sem_info': não tem linha em user_subscriptions ou status não reconhecido
-- ============================================================================
