-- ============================================================================
-- VERSÃO SIMPLES - Mostra todos os divulgadores sem código
-- ============================================================================
-- 1. Primeiro veja todos os divulgadores que não têm código
SELECT 
  id, 
  full_name, 
  email, 
  is_divulgador, 
  divulgador_codigo, 
  divulgador_enabled_at
FROM public.users
WHERE is_divulgador = TRUE 
  AND (divulgador_codigo IS NULL OR NULLIF(BTRIM(divulgador_codigo), '') IS NULL)
ORDER BY full_name;

-- ============================================================================
-- 2. Copie o ID do usuário que você quer gerar o código
-- e cole no lugar de 'COPIE_ID_AQUI' abaixo
-- ============================================================================

DO $$
DECLARE
  target_user_id UUID := 'COPIE_ID_AQUI'; -- COPIE O ID DA TABELA ACIMA
  user_name TEXT;
  novo_codigo TEXT;
  clean_name TEXT;
  base_name TEXT;
  counter INT := 0;
  random_suffix TEXT;
BEGIN
  -- Encontrar usuário pelo ID
  SELECT full_name
  INTO user_name
  FROM public.users
  WHERE id = target_user_id
  LIMIT 1;
  
  IF user_name IS NULL THEN
    RAISE EXCEPTION 'Usuário com ID % não encontrado', target_user_id;
  END IF;
  
  -- Gerar código baseado no nome
  clean_name := UPPER(REGEXP_REPLACE(user_name, '[^a-zA-Z]', '', 'g'));
  IF clean_name = '' THEN
    clean_name := 'GRANJA';
  END IF;
  
  base_name := SUBSTRING(clean_name, 1, 4);
  IF LENGTH(base_name) < 3 THEN
    base_name := RPAD(base_name, 3, 'X');
  END IF;
  
  -- Tentar gerar código único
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
  WHERE id = target_user_id;
  
  RAISE NOTICE '✅ Código gerado: % para: %', novo_codigo, user_name;
END;
$$;

-- ============================================================================
-- 3. Verifique se funcionou (copie o mesmo ID de novo)
-- ============================================================================
SELECT 
  id, 
  full_name, 
  email, 
  is_divulgador, 
  divulgador_codigo, 
  divulgador_enabled_at
FROM public.users
WHERE id = 'COPIE_ID_AQUI'; -- MESMO ID DE CIMA