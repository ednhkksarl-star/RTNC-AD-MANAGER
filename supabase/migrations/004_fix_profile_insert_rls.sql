-- Fix: permettre la création de profil quand un utilisateur est créé (app ou Dashboard Supabase).
-- En Supabase Cloud le trigger s'exécute souvent sous un rôle (ex. supabase_auth_admin) qui n'est pas
-- "postgres", donc on n'utilise plus auth.uid() / current_user. On autorise l'INSERT uniquement si
-- l'id inséré existe dans auth.users (c'est le cas quand le trigger crée le profil après INSERT sur auth.users).

DROP POLICY IF EXISTS "Insert profile on signup" ON public.profiles;

CREATE POLICY "Insert profile on signup"
  ON public.profiles FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM auth.users WHERE auth.users.id = id)
  );

-- Commentaire : après avoir créé l'admin dans le Dashboard (Auth > Users > Add user),
-- exécuter la requête ci-dessous en remplaçant EMAIL par l'email de l'admin :
-- UPDATE public.profiles p SET role = 'admin', role_id = (SELECT id FROM public.roles WHERE slug = 'admin' LIMIT 1) WHERE p.email = 'EMAIL';
