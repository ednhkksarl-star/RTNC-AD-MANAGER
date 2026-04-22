-- Associer les profils aux chaînes (TV/Radio).
-- channel_id = null : super admin (toutes les chaînes) ou utilisateur sans chaîne.
-- channel_id = X : admin ou utilisateur rattaché à la chaîne X.
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS channel_id UUID REFERENCES public.channels(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_profiles_channel ON public.profiles(channel_id);

COMMENT ON COLUMN public.profiles.channel_id IS 'Chaîne rattachée : null = super admin / pas de chaîne ; sinon admin ou user de cette chaîne';
