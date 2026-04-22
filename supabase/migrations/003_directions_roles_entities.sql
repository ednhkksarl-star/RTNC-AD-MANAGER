-- RTNC AD MANAGER - Directions, Départements, Services, Rôles dynamiques
-- Exécuter après 001 et 002

-- 1. RÔLES (dynamiques : créables en admin)
CREATE TABLE public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  permissions JSONB NOT NULL DEFAULT '{}',
  is_system BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_roles_slug ON public.roles(slug);

-- 2. DIRECTIONS
CREATE TABLE public.directions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  code TEXT,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. DÉPARTEMENTS (rattachés à une direction)
CREATE TABLE public.departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  direction_id UUID NOT NULL REFERENCES public.directions(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_departments_direction ON public.departments(direction_id);

-- 4. SERVICES (rattachés à un département ou à une direction)
CREATE TABLE public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  direction_id UUID REFERENCES public.directions(id) ON DELETE CASCADE,
  department_id UUID REFERENCES public.departments(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT services_parent_check CHECK (direction_id IS NOT NULL OR department_id IS NOT NULL)
);

CREATE INDEX idx_services_direction ON public.services(direction_id);
CREATE INDEX idx_services_department ON public.services(department_id);

-- 5. Étendre PROFILES : role_id, direction_id, department_id, service_id
-- On garde temporairement "role" (enum) pour migration, puis on le supprime
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role_id UUID REFERENCES public.roles(id) ON DELETE SET NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS direction_id UUID REFERENCES public.directions(id) ON DELETE SET NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS service_id UUID REFERENCES public.services(id) ON DELETE SET NULL;

-- Seed des rôles (is_system = true pour ne pas les supprimer par erreur)
INSERT INTO public.roles (id, name, slug, description, is_system, permissions) VALUES
  (gen_random_uuid(), 'Administrateur', 'admin', 'Accès complet à la plateforme', true, '{"manage_all": true, "validate": true, "manage_channels": true, "manage_entities": true}'::jsonb),
  (gen_random_uuid(), 'Annonceur', 'advertiser', 'Réserve des créneaux et uploade des spots', true, '{"book_slots": true}'::jsonb),
  (gen_random_uuid(), 'Validateur', 'validator', 'Valide les spots et réservations', true, '{"validate": true, "read_all_bookings": true}'::jsonb),
  (gen_random_uuid(), 'Direction Commerciale', 'direction_commerciale', 'Pilotage commercial et ventes', true, '{"read_all_bookings": true, "stats_commercial": true}'::jsonb),
  (gen_random_uuid(), 'Direction de la Censure', 'direction_censure', 'Validation du contenu diffusé', true, '{"validate": true, "read_all_bookings": true}'::jsonb),
  (gen_random_uuid(), 'Direction des Programmes', 'direction_programmes', 'Grille des programmes', true, '{"manage_programs": true, "read_channels": true}'::jsonb),
  (gen_random_uuid(), 'Direction Financière', 'direction_finance', 'Suivi paiements et facturation', true, '{"read_all_bookings": true, "payment_status": true}'::jsonb)
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description;

-- Seed des directions (éviter doublons)
INSERT INTO public.directions (name, code, description) VALUES
  ('Direction Commerciale', 'DC', 'Ventes et régie publicitaire'),
  ('Direction de la Censure', 'D CEN', 'Contrôle du contenu diffusé'),
  ('Direction des Programmes', 'DP', 'Grille et programmes'),
  ('Direction Financière', 'DF', 'Paiements et facturation')
ON CONFLICT (name) DO NOTHING;

-- Lier les profils existants au rôle par défaut (advertiser) si role_id est nul
DO $$
DECLARE
  rid UUID;
BEGIN
  SELECT id INTO rid FROM public.roles WHERE slug = 'advertiser' LIMIT 1;
  IF rid IS NOT NULL THEN
    UPDATE public.profiles SET role_id = rid WHERE role_id IS NULL;
  END IF;
END $$;

-- Nouveau signup : attribuer role_id (advertiser) en plus de role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  default_role_id UUID;
BEGIN
  SELECT id INTO default_role_id FROM public.roles WHERE slug = 'advertiser' LIMIT 1;
  INSERT INTO public.profiles (id, email, role, role_id)
  VALUES (NEW.id, NEW.email, 'advertiser', default_role_id)
  ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, role_id = COALESCE(public.profiles.role_id, EXCLUDED.role_id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Synchroniser role (enum) depuis role_id pour compatibilité RLS existante
CREATE OR REPLACE FUNCTION public.sync_profile_role_from_role_id()
RETURNS TRIGGER AS $$
DECLARE
  rslug TEXT;
BEGIN
  IF NEW.role_id IS NOT NULL THEN
    SELECT slug INTO rslug FROM public.roles WHERE id = NEW.role_id;
    IF rslug IN ('admin', 'advertiser', 'validator') THEN
      NEW.role := rslug::app_role;
    ELSE
      NEW.role := 'advertiser';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour garder role (enum) en phase avec role_id
DROP TRIGGER IF EXISTS sync_profile_role_trigger ON public.profiles;
CREATE TRIGGER sync_profile_role_trigger
  BEFORE INSERT OR UPDATE OF role_id ON public.profiles
  FOR EACH ROW EXECUTE PROCEDURE public.sync_profile_role_from_role_id();

-- Mettre à jour les profils existants pour remplir role depuis role_id
UPDATE public.profiles p SET role = (
  SELECT CASE r.slug
    WHEN 'admin' THEN 'admin'::app_role
    WHEN 'validator' THEN 'validator'::app_role
    ELSE 'advertiser'::app_role
  END
  FROM public.roles r WHERE r.id = p.role_id
) WHERE p.role_id IS NOT NULL;

-- Triggers updated_at
CREATE TRIGGER roles_updated_at BEFORE UPDATE ON public.roles FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();
CREATE TRIGGER directions_updated_at BEFORE UPDATE ON public.directions FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();
CREATE TRIGGER departments_updated_at BEFORE UPDATE ON public.departments FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();
CREATE TRIGGER services_updated_at BEFORE UPDATE ON public.services FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();

-- RLS pour les nouvelles tables
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.directions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated read roles" ON public.roles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin manage roles" ON public.roles FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Authenticated read directions" ON public.directions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin manage directions" ON public.directions FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Authenticated read departments" ON public.departments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin manage departments" ON public.departments FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Authenticated read services" ON public.services FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin manage services" ON public.services FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Admin read all profiles" ON public.profiles FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));
CREATE POLICY "Admin update profiles" ON public.profiles FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
