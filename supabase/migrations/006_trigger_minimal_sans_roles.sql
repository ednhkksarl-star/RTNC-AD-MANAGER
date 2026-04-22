-- 006 - Trigger minimal (comme l'autre projet RA-RTNC) : pas de lecture de public.roles
--
-- Dans l'autre projet, aucun trigger ne lit des tables avec RLS → pas d'erreur à la création.
-- Ici le blocage venait du SELECT sur public.roles dans handle_new_user (RLS n'autorise que "authenticated").
--
-- On simplifie : le trigger crée le profil avec role = 'advertiser' et role_id = NULL.
-- Aucune lecture de public.roles → plus d'erreur "Database error creating new user".
-- Le role_id sera rempli plus tard (backfill ou promotion admin via script).

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role, role_id)
  VALUES (NEW.id, NEW.email, 'advertiser'::app_role, NULL)
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    role_id = COALESCE(public.profiles.role_id, EXCLUDED.role_id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- sync_profile_role_from_role_id : quand role_id est NULL, pas de SELECT sur roles → pas de blocage.
-- On garde la fonction telle qu'elle est (déjà en SECURITY DEFINER en 005 si exécutée).
