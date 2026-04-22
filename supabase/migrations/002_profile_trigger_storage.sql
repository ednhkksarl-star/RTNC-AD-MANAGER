-- Création du profil automatiquement à l'inscription
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role)
  VALUES (NEW.id, NEW.email, 'advertiser')
  ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Storage : dans Dashboard Supabase > Storage, créer un bucket "spots" (public).
-- Puis dans ce bucket > Policies, ajouter :
-- - INSERT : pour authenticated, WITH CHECK (bucket_id = 'spots')
-- - SELECT : pour public, USING (bucket_id = 'spots')
