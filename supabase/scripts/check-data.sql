-- CHECK DATA SCRIPT
-- Run this in Supabase SQL Editor to check if data exists

SELECT 'channels' as table_name, COUNT(*) as count FROM public.channels
UNION ALL
SELECT 'programs', COUNT(*) FROM public.programs
UNION ALL
SELECT 'ad_slots', COUNT(*) FROM public.ad_slots
UNION ALL
SELECT 'roles', COUNT(*) FROM public.roles
UNION ALL
SELECT 'profiles', COUNT(*) FROM public.profiles;

-- Check for specific known channels
SELECT name, is_active FROM public.channels;

-- Check if any ad slots exist for today/future
SELECT count(*) as future_slots FROM public.ad_slots WHERE start_datetime > NOW();
