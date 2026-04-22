-- Permettre la lecture des chaînes en mode anon (sans session)
-- Utile quand les cookies/session ne sont pas encore transmis au serveur
-- Les chaînes sont des infos non sensibles (nom, type, localisation)
CREATE POLICY "Anon can read channels"
  ON public.channels FOR SELECT
  TO anon
  USING (true);
