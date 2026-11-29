-- ============================================================================
-- GERAR CÓDIGO PARA TODOS OS DIVULGADORES SEM CÓDIGO
-- ============================================================================
-- Este script gera código automaticamente para todos os divulgadores
-- que não têm código. Não precisa substituir nada!
-- ============================================================================

DO $$
DECLARE
  sem_codigo CURSOR FOR
    SELECT u.id, u.full_name
    FROM public.users AS u
    WHERE u.is_divulgador = TRUE
      AND (u.divulgador_codigo IS NULL OR NULLIF(BTRIM(u.divulgador_codigo), '') IS NULL)
    FOR UPDATE;
  user_row RECORD;
  novo_codigo TEXT;
  clean_name TEXT;
  base_name TEXT;
  counter INT := 0;
  random_suffix TEXT;
  count_updated INT := 0;
BEGIN
  OPEN sem_codigo;
  LOOP
    FETCH sem_codigo INTO user_row;
    EXIT WHEN NOT FOUND;

    -- Gerar código baseado no nome
    clean_name := UPPER(REGEXP_REPLACE(user_row.full_name, '[^a-zA-Z]', '', 'g'));
    IF clean_name = '' THEN
      clean_name := 'GRANJA';
    END IF;
    
    base_name := SUBSTRING(clean_name, 1, 4);
    IF LENGTH(base_name) < 3 THEN
      base_name := RPAD(base_name, 3, 'X');
    END IF;
    
    -- Tentar gerar código único
    counter := 0;
    LOOP
      counter := counter + 1;
      
      IF counter = 1 THEN
        random_suffix := TRIM(TO_CHAR(TRUNC(10 + RANDOM() * 89), '00'));
      ELSE
        random_suffix := TRIM(TO_CHAR(TRUNC(100 + RANDOM() * 899), '000'));
      END IF;
      
      novo_codigo := 'GB-' || base_name || random_suffix;
      
      EXIT WHEN NOT EXISTS (
        SELECT 1 FROM public.users WHERE divulgador_codigo = novo_codigo
      );
      
      EXIT WHEN counter >= 50;
    END LOOP;
    
    -- Bypass guard para permitir atualização
    PERFORM set_config('app.bypass_divulgador_guard', 'on', true);
    
    -- Atualizar usuário com o novo código
    UPDATE public.users
    SET 
      divulgador_codigo = novo_codigo,
      divulgador_enabled_at = COALESCE(divulgador_enabled_at, NOW())
    WHERE CURRENT OF sem_codigo;
    
    count_updated := count_updated + 1;
    RAISE NOTICE '✅ Código % gerado para: %', novo_codigo, user_row.full_name;
  END LOOP;
  CLOSE sem_codigo;
  
  RAISE NOTICE '═══════════════════════════════════════';
  RAISE NOTICE 'Total de códigos gerados: %', count_updated;
  RAISE NOTICE '═══════════════════════════════════════';
END;
$$;

-- ============================================================================
-- VERIFICAÇÃO - Mostrar todos os divulgadores com seus códigos
-- ============================================================================
SELECT 
  id, 
  full_name, 
  email, 
  is_divulgador, 
  divulgador_codigo, 
  divulgador_enabled_at
FROM public.users
WHERE is_divulgador = TRUE
ORDER BY full_name;

-- ============================================================================
-- Pronto! Agora recarregue a página de Divulgadores no app
-- ============================================================================