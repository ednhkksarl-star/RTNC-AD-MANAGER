-- Règles horaires dynamiques : admin / direction des programmes peuvent définir des plages
-- (ex. 06h00-08h59, 13h20-16h45) avec un statut : Libre, Non dispo., Émission État, etc.
-- Ces règles remplacent le statut par défaut des créneaux pour les heures concernées.

-- Type pour le statut des règles (Libre, Non dispo., Émission État)
-- Note : Vendu et En attente viennent des réservations, pas des règles.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'rule_slot_status') THEN
    CREATE TYPE public.rule_slot_status AS ENUM ('available', 'locked', 'locked_emission');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.slot_time_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id UUID NOT NULL REFERENCES public.channels(id) ON DELETE CASCADE,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL CHECK (end_time > start_time),
  status public.rule_slot_status NOT NULL DEFAULT 'locked',
  name TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_slot_time_rules_channel ON public.slot_time_rules(channel_id);
CREATE INDEX idx_slot_time_rules_channel_day ON public.slot_time_rules(channel_id, day_of_week);

CREATE TRIGGER slot_time_rules_updated_at
  BEFORE UPDATE ON public.slot_time_rules
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();

-- RLS
ALTER TABLE public.slot_time_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read slot_time_rules"
  ON public.slot_time_rules FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Admin and direction programmes can manage slot_time_rules"
  ON public.slot_time_rules FOR ALL TO authenticated
  USING (public.is_admin() OR public.can_manage_slot_status())
  WITH CHECK (public.is_admin() OR public.can_manage_slot_status());
