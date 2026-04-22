-- TEST RLS SCRIPT
-- Run this in Supabase SQL Editor to verify RLS policies

-- 1. Test as "postgres" (Superuser - should see everything)
SELECT count(*) as count_superuser FROM public.channels;

-- 2. Test as "anon" (Unauthenticated user)
SET ROLE anon;
SELECT count(*) as count_anon FROM public.channels;
RESET ROLE;

-- 3. Test as "authenticated" (Simulated Logged-in user)
SET ROLE authenticated;
-- We need to mock the request.jwt.claim for RLS to work properly with `auth.uid()` checks
-- But for public tables like channels usually just "authenticated" role is enough if policy is "TO authenticated"
SELECT count(*) as count_authenticated FROM public.channels;
RESET ROLE;

-- 4. Check Policies directly
SELECT schemaname, tablename, policyname, roles, cmd, qual, with_check 
FROM pg_policies 
WHERE tablename = 'channels';
