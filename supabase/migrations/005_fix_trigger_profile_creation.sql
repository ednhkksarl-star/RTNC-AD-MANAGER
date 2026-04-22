-- 005 - Débloquer la création d'utilisateur (Dashboard + app)
--
-- CAUSE DU BLOCAGE :
-- 1. handle_new_user() fait SELECT sur public.roles → RLS sur roles n'autorise que "authenticated".
-- 2. Le trigger BEFORE INSERT sur profiles (sync_profile_role_from_role_id) fait aussi SELECT sur roles → même blocage.
-- 3. Le rôle qui exécute le trigger (postgres / supabase_auth_admin) n'est pas "authenticated" → permission denied.
--
-- CORRECTIFS :
-- A) Autoriser les rôles "backend" à lire public.roles (pour handle_new_user et sync_profile_role_from_role_id).
-- B) sync_profile_role_from_role_id en SECURITY DEFINER pour qu'il lise roles avec les droits du propriétaire.

-- A) Lecture de public.roles par le rôle qui exécute le trigger (postgres ou supabase_auth_admin)
DROP POLICY IF EXISTS "Backend can read roles" ON public.roles;
CREATE POLICY "Backend can read roles"
  ON public.roles FOR SELECT
  TO public
  USING (current_user IN ('postgres', 'supabase_auth_admin'));

-- B) handle_new_user inchangé côté logique ; le SELECT sur roles passe grâce à la politique ci-dessus
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  default_role_id UUID;
BEGIN
  SELECT id INTO default_role_id FROM public.roles WHERE slug = 'advertiser' LIMIT 1;
  INSERT INTO public.profiles (id, email, role, role_id)
  VALUES (NEW.id, NEW.email, 'advertiser', default_role_id)
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    role_id = COALESCE(public.profiles.role_id, EXCLUDED.role_id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- C) sync_profile_role_from_role_id : SECURITY DEFINER pour lire public.roles (même rôle que handle_new_user,
--    donc couvert par "Backend can read roles").
CREATE OR REPLACE FUNCTION public.sync_profile_role_from_role_id()
RETURNS TRIGGER AS $$
DECLARE
  rslug TEXT;
BEGIN
  IF NEW.role_id IS NOT NULL THEN
    SELECT slug INTO rslug FROM public.roles WHERE id = NEW.role_id LIMIT 1;
    IF rslug IN ('admin', 'advertiser', 'validator') THEN
      NEW.role := rslug::app_role;
    ELSE
      NEW.role := 'advertiser';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
