-- =============================================================================
-- RTNC Ad Manager – Promouvoir un utilisateur en admin
-- Comme promote-super-admin.sql dans l'autre projet (RA-RTNC).
-- Exécuter dans Supabase → SQL Editor après avoir créé l'utilisateur (Auth → Users).
-- =============================================================================
-- 1. Créez l'utilisateur dans Authentication → Users (ex. admin@rtnc.cd).
-- 2. Remplacez l'email ci-dessous par celui de l'utilisateur, puis exécutez.
--    (Le trigger a déjà créé la ligne dans profiles ; on ne fait qu'UPDATE.)
-- =============================================================================

UPDATE public.profiles
SET
  role = 'admin'::app_role,
  role_id = (SELECT id FROM public.roles WHERE slug = 'admin' LIMIT 1)
WHERE email = 'admin@rtnc.cd';
