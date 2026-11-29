-- COLOQUE SEU EMAIL AQUI E EXECUTE
-- Vai gerar código para você automaticamente

DO $$
DECLARE
  seu_email TEXT := 'lucas@gmail.com'; -- COLOQUE SEU EMAIL REAL AQUI
  seu_id UUID;
  seu_nome TEXT;
  novo_codigo TEXT;
BEGIN
  -- Encontrar seu usuário
  SELECT id, full_name
  INTO seu_id, seu_nome
  FROM public.users
  WHERE email = seu_email
  LIMIT 1;
  
  IF seu_id IS NULL THEN
    RAISE NOTICE 'Email não encontrado: %', seu_email;
    RETURN;
  END IF;
  
  -- Se já tem código, mostrar
  IF EXISTS (
    SELECT 1 FROM public.users 
    WHERE id = seu_id AND divulgador_codigo IS NOT NULL
  ) THEN
    SELECT divulgador_codigo INTO novo_codigo 
    FROM public.users WHERE id = seu_id;
    RAISE NOTICE 'Você já tem código: %', novo_codigo;
    RETURN;
  END IF;
  
  -- Gerar código simples
  novo_codigo := 'GB-' || UPPER(SUBSTRING(REGEXP_REPLACE(seu_nome, '[^a-zA-Z]', '', 'g'), 1, 4)) || TRIM(TO_CHAR(TRUNC(10 + RANDOM() * 89), '00'));
  
  -- Atualizar
  PERFORM set_config('app.bypass_divulgador_guard', 'on', true);
  
  UPDATE public.users
  SET divulgador_codigo = novo_codigo
  WHERE id = seu_id;
  
  RAISE NOTICE 'CÓDIGO GERADO: %', novo_codigo;
END;
$$;