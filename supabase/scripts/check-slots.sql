-- CHECK AD SLOTS STATUS
-- Run this in Supabase SQL Editor

-- 1. Count slots by status
SELECT status, count(*) FROM public.ad_slots GROUP BY status;

-- 2. Check a sample of slots for today
SELECT * FROM public.ad_slots 
WHERE start_datetime >= CURRENT_DATE 
AND start_datetime < CURRENT_DATE + INTERVAL '1 day'
LIMIT 10;
