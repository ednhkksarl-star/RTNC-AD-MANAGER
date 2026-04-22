-- ROBUST SEED SCRIPT
-- This script inserts data if it's missing, without failing if some data already exists.

-- 1. Ensure Channels Exist
INSERT INTO public.channels (name, type, location, is_active)
SELECT 'RTNC 1 - Kinshasa', 'TV', 'Kinshasa', true
WHERE NOT EXISTS (SELECT 1 FROM public.channels WHERE name = 'RTNC 1 - Kinshasa');

INSERT INTO public.channels (name, type, location, is_active)
SELECT 'RTNC 2 - Développement', 'TV', 'Kinshasa', true
WHERE NOT EXISTS (SELECT 1 FROM public.channels WHERE name = 'RTNC 2 - Développement');

INSERT INTO public.channels (name, type, location, is_active)
SELECT 'RTNC Lubumbashi', 'TV', 'Lubumbashi', true
WHERE NOT EXISTS (SELECT 1 FROM public.channels WHERE name = 'RTNC Lubumbashi');

INSERT INTO public.channels (name, type, location, is_active)
SELECT 'RTNC Goma', 'TV', 'Goma', true
WHERE NOT EXISTS (SELECT 1 FROM public.channels WHERE name = 'RTNC Goma');

-- 2. Ensure Programs Exist for EACH Channel
DO $$
DECLARE
  ch RECORD;
  prog_count INT;
BEGIN
  FOR ch IN SELECT id, name FROM public.channels LOOP
    -- Check if programs exist for this specific channel
    SELECT COUNT(*) INTO prog_count FROM public.programs WHERE channel_id = ch.id;
    
    IF prog_count = 0 THEN
      RAISE NOTICE 'Inserting programs for channel: %', ch.name;
      -- Insert standard program schedule
      INSERT INTO public.programs (channel_id, name, start_time, end_time, day_of_week) VALUES
        (ch.id, 'Matin', '06:00', '12:00', 0), (ch.id, 'Après-midi', '12:00', '18:00', 0), (ch.id, 'Prime time', '18:00', '23:00', 0),
        (ch.id, 'Matin', '06:00', '12:00', 1), (ch.id, 'Après-midi', '12:00', '18:00', 1), (ch.id, 'Prime time', '18:00', '23:00', 1),
        (ch.id, 'Matin', '06:00', '12:00', 2), (ch.id, 'Après-midi', '12:00', '18:00', 2), (ch.id, 'Prime time', '18:00', '23:00', 2),
        (ch.id, 'Matin', '06:00', '12:00', 3), (ch.id, 'Après-midi', '12:00', '18:00', 3), (ch.id, 'Prime time', '18:00', '23:00', 3),
        (ch.id, 'Matin', '06:00', '12:00', 4), (ch.id, 'Après-midi', '12:00', '18:00', 4), (ch.id, 'Prime time', '18:00', '23:00', 4),
        (ch.id, 'Matin', '06:00', '12:00', 5), (ch.id, 'Après-midi', '12:00', '18:00', 5), (ch.id, 'Prime time', '18:00', '23:00', 5),
        (ch.id, 'Matin', '06:00', '12:00', 6), (ch.id, 'Après-midi', '12:00', '18:00', 6), (ch.id, 'Prime time', '18:00', '23:00', 6);
    ELSE
      RAISE NOTICE 'Programs already exist for channel: %', ch.name;
    END IF;
  END LOOP;
END $$;

-- 3. Ensure Ad Slots Exist (Next 30 Days)
DO $$
DECLARE
  ch RECORD;
  d INT;
  h INT;
  dt TIMESTAMPTZ;
  hrs INT[] := ARRAY[6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23];
BEGIN
  FOR ch IN SELECT id, name FROM public.channels LOOP
    FOR d IN 0..29 LOOP
      FOREACH h IN ARRAY hrs LOOP
        dt := (CURRENT_DATE + (d || ' days')::interval)::date + (h || ' hours')::interval;
        
        -- Insert slot only if it doesn't already exist for this channel/time
        INSERT INTO public.ad_slots (channel_id, start_datetime, duration_sec, base_price, status)
        SELECT ch.id, dt, 30, 100, 'available'
        WHERE NOT EXISTS (
          SELECT 1 FROM public.ad_slots
          WHERE channel_id = ch.id AND start_datetime = dt
        );
      END LOOP;
    END LOOP;
    RAISE NOTICE 'Checked/Inserted slots for channel: %', ch.name;
  END LOOP;
END $$;
