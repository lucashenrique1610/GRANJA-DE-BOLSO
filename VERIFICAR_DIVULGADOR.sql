-- VERIFICAÇÃO SIMPLES - Execute isso primeiro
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