-- RTNC AD MANAGER - Script de seed pour restaurer les données de base
-- Exécuter dans Supabase Dashboard > SQL Editor
-- (Chaînes, programmes, et éventuellement créneaux publicitaires)

-- 1. Chaînes RTNC (insérer uniquement si la table est vide)
DO $$
BEGIN
  IF (SELECT COUNT(*) FROM public.channels) = 0 THEN
    INSERT INTO public.channels (name, type, location, is_active) VALUES
      ('RTNC 1 - Kinshasa', 'TV', 'Kinshasa', true),
      ('RTNC 2 - Développement', 'TV', 'Kinshasa', true),
      ('RTNC Lubumbashi', 'TV', 'Lubumbashi', true),
      ('RTNC Goma', 'TV', 'Goma', true);
    RAISE NOTICE '4 chaînes RTNC insérées.';
  ELSE
    RAISE NOTICE 'Des chaînes existent déjà. Aucune insertion.';
  END IF;
END $$;

-- 2. Programmes par chaîne (grille horaire type : matin, après-midi, prime time)
-- Insère des programmes récurrents pour chaque chaîne si elle n'en a pas
DO $$
DECLARE
  ch RECORD;
  prog_count INT;
BEGIN
  FOR ch IN SELECT id, name FROM public.channels LOOP
    SELECT COUNT(*) INTO prog_count FROM public.programs WHERE channel_id = ch.id;
    IF prog_count = 0 THEN
      -- Matin (6h-12h), Après-midi (12h-18h), Prime time (18h-23h) pour chaque jour (0=Dim à 6=Sam)
      INSERT INTO public.programs (channel_id, name, start_time, end_time, day_of_week) VALUES
        (ch.id, 'Matin', '06:00', '12:00', 0),
        (ch.id, 'Après-midi', '12:00', '18:00', 0),
        (ch.id, 'Prime time', '18:00', '23:00', 0),
        (ch.id, 'Matin', '06:00', '12:00', 1),
        (ch.id, 'Après-midi', '12:00', '18:00', 1),
        (ch.id, 'Prime time', '18:00', '23:00', 1),
        (ch.id, 'Matin', '06:00', '12:00', 2),
        (ch.id, 'Après-midi', '12:00', '18:00', 2),
        (ch.id, 'Prime time', '18:00', '23:00', 2),
        (ch.id, 'Matin', '06:00', '12:00', 3),
        (ch.id, 'Après-midi', '12:00', '18:00', 3),
        (ch.id, 'Prime time', '18:00', '23:00', 3),
        (ch.id, 'Matin', '06:00', '12:00', 4),
        (ch.id, 'Après-midi', '12:00', '18:00', 4),
        (ch.id, 'Prime time', '18:00', '23:00', 4),
        (ch.id, 'Matin', '06:00', '12:00', 5),
        (ch.id, 'Après-midi', '12:00', '18:00', 5),
        (ch.id, 'Prime time', '18:00', '23:00', 5),
        (ch.id, 'Matin', '06:00', '12:00', 6),
        (ch.id, 'Après-midi', '12:00', '18:00', 6),
        (ch.id, 'Prime time', '18:00', '23:00', 6);
      RAISE NOTICE 'Programmes insérés pour: %', ch.name;
    END IF;
  END LOOP;
END $$;

-- 3. Génération de créneaux publicitaires pour les 30 prochains jours (par chaîne)
-- Heures : 6h à 23h, 30 secondes, base 100 $
DO $$
DECLARE
  ch RECORD;
  d INT;
  h INT;
  dt TIMESTAMPTZ;
  hrs INT[] := ARRAY[6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23];
BEGIN
  FOR ch IN SELECT id FROM public.channels LOOP
    FOR d IN 0..29 LOOP
      FOREACH h IN ARRAY hrs LOOP
        dt := (CURRENT_DATE + (d || ' days')::interval)::date + (h || ' hours')::interval;
        INSERT INTO public.ad_slots (channel_id, start_datetime, duration_sec, base_price, status)
        SELECT ch.id, dt, 30, 100, 'available'
        WHERE NOT EXISTS (
          SELECT 1 FROM public.ad_slots
          WHERE channel_id = ch.id AND start_datetime = dt
        );
      END LOOP;
    END LOOP;
    RAISE NOTICE 'Créneaux traités pour chaîne %', ch.id;
  END LOOP;
END $$;
