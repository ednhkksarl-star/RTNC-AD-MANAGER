-- Plan média dynamique : admin et direction des programmes peuvent modifier le statut des créneaux.
-- Les créneaux ne sont plus verrouillés automatiquement par la grille des programmes ;
-- seuls les statuts en base (available, booked, locked) et les réservations déterminent l'affichage.

-- 1. Fonction : l'utilisateur peut-il modifier le statut des créneaux (Libre / Non disponible) ?
--    Oui si son rôle (via role_id) est admin ou direction_programmes.
CREATE OR REPLACE FUNCTION public.can_manage_slot_status()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.profiles p
    INNER JOIN public.roles r ON r.id = p.role_id
    WHERE p.id = auth.uid()
      AND r.slug IN ('admin', 'direction_programmes')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Politiques ad_slots : on remplace "Admin can manage ad_slots" (FOR ALL) par des policies ciblées.
-- La lecture (SELECT) reste gérée par "Authenticated can read ad_slots" déjà créée en 001.
DROP POLICY IF EXISTS "Admin can manage ad_slots" ON public.ad_slots;

-- Insertion : réservée à l'admin (génération de créneaux)
CREATE POLICY "Admin can insert ad_slots"
  ON public.ad_slots FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

-- Suppression : réservée à l'admin
CREATE POLICY "Admin can delete ad_slots"
  ON public.ad_slots FOR DELETE TO authenticated
  USING (public.is_admin());

-- Mise à jour (statut Libre / Non disponible) : admin ou direction des programmes
CREATE POLICY "Admin and direction programmes can update ad_slots"
  ON public.ad_slots FOR UPDATE TO authenticated
  USING (public.is_admin() OR public.can_manage_slot_status())
  WITH CHECK (public.is_admin() OR public.can_manage_slot_status());
