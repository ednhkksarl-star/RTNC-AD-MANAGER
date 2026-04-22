-- Ajout des champs adresse et géolocalisation pour la carte interactive
ALTER TABLE public.channels
  ADD COLUMN IF NOT EXISTS address TEXT,
  ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;

-- Commentaire pour documentation
COMMENT ON COLUMN public.channels.address IS 'Adresse physique du siège ou antenne de la chaîne';
COMMENT ON COLUMN public.channels.latitude IS 'Latitude pour la carte interactive';
COMMENT ON COLUMN public.channels.longitude IS 'Longitude pour la carte interactive';
