-- Prix de base des créneaux par chaîne (pour 30 s à coefficient 1).
-- NULL = l'app utilise la valeur par défaut (100).
ALTER TABLE public.channels
  ADD COLUMN IF NOT EXISTS base_price_30s NUMERIC(12, 2) DEFAULT NULL;

COMMENT ON COLUMN public.channels.base_price_30s IS 'Prix de base créneau pour 30 s (coeff. 1). NULL = défaut app (100).';
