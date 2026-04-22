-- RTNC AD MANAGER - Schéma initial
-- Exécuter dans l'éditeur SQL Supabase (Dashboard > SQL Editor)

-- Enum pour les rôles utilisateur
CREATE TYPE app_role AS ENUM ('admin', 'advertiser', 'validator');

-- Enum pour le type de chaîne
CREATE TYPE channel_type AS ENUM ('TV', 'Radio');

-- Enum pour le statut des créneaux
CREATE TYPE slot_status AS ENUM ('available', 'booked', 'locked');

-- Enum pour le statut des réservations
CREATE TYPE booking_status AS ENUM ('pending_validation', 'approved', 'rejected');

-- Enum pour le statut de paiement
CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'failed', 'refunded');

-- 1. PROFILES (extension de auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  role app_role NOT NULL DEFAULT 'advertiser',
  company_name TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. CHANNELS
CREATE TABLE public.channels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type channel_type NOT NULL DEFAULT 'TV',
  location TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. PROGRAMS (grille des programmes récurrente)
CREATE TABLE public.programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id UUID NOT NULL REFERENCES public.channels(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_programs_channel ON public.programs(channel_id);

-- 4. AD_SLOTS (créneaux publicitaires)
CREATE TABLE public.ad_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id UUID NOT NULL REFERENCES public.channels(id) ON DELETE CASCADE,
  start_datetime TIMESTAMPTZ NOT NULL,
  duration_sec INTEGER NOT NULL CHECK (duration_sec > 0),
  base_price DECIMAL(12, 2) NOT NULL DEFAULT 0,
  status slot_status NOT NULL DEFAULT 'available',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_ad_slots_channel ON public.ad_slots(channel_id);
CREATE INDEX idx_ad_slots_start ON public.ad_slots(start_datetime);
CREATE INDEX idx_ad_slots_status ON public.ad_slots(status);

-- 5. BOOKINGS (réservations)
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  slot_id UUID NOT NULL REFERENCES public.ad_slots(id) ON DELETE CASCADE,
  media_url TEXT,
  status booking_status NOT NULL DEFAULT 'pending_validation',
  payment_status payment_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(slot_id)
);

CREATE INDEX idx_bookings_user ON public.bookings(user_id);
CREATE INDEX idx_bookings_slot ON public.bookings(slot_id);
CREATE INDEX idx_bookings_status ON public.bookings(status);

-- Trigger pour mettre à jour updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();
CREATE TRIGGER channels_updated_at
  BEFORE UPDATE ON public.channels
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();
CREATE TRIGGER programs_updated_at
  BEFORE UPDATE ON public.programs
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();
CREATE TRIGGER ad_slots_updated_at
  BEFORE UPDATE ON public.ad_slots
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();
CREATE TRIGGER bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();

-- RLS (Row Level Security)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ad_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Profiles: lecture par l'utilisateur connecté, mise à jour de son propre profil
CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Insert profile on signup"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Channels: lecture pour tous les authentifiés, écriture admin uniquement (à affiner via role)
CREATE POLICY "Authenticated can read channels"
  ON public.channels FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admin can manage channels"
  ON public.channels FOR ALL
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Programs: lecture pour tous, écriture admin
CREATE POLICY "Authenticated can read programs"
  ON public.programs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admin can manage programs"
  ON public.programs FOR ALL
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Ad slots: lecture pour tous, écriture admin (création des créneaux), annonceurs peuvent réserver via booking
CREATE POLICY "Authenticated can read ad_slots"
  ON public.ad_slots FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admin can manage ad_slots"
  ON public.ad_slots FOR ALL
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Bookings: lecture selon rôle (annonceur voit les siens, admin/validator voient tout)
CREATE POLICY "Users can read own bookings"
  ON public.bookings FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admin and validator can read all bookings"
  ON public.bookings FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('admin', 'validator'))
  );

CREATE POLICY "Advertisers can insert bookings"
  ON public.bookings FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'advertiser')
  );

CREATE POLICY "Admin and validator can update bookings"
  ON public.bookings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'validator'))
  );

-- Données de base: chaînes RTNC
INSERT INTO public.channels (id, name, type, location, is_active) VALUES
  (gen_random_uuid(), 'RTNC 1 - Kinshasa', 'TV', 'Kinshasa', true),
  (gen_random_uuid(), 'RTNC 2 - Développement', 'TV', 'Kinshasa', true),
  (gen_random_uuid(), 'RTNC Lubumbashi', 'TV', 'Lubumbashi', true),
  (gen_random_uuid(), 'RTNC Goma', 'TV', 'Goma', true);
