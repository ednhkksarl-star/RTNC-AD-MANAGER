-- FIX RLS RECURSION
-- This script fixes the "infinite recursion" error by using a SECURITY DEFINER function
-- to check admin status without triggering RLS policies loops.

-- 1. Create a secure function to check admin status
-- SECURITY DEFINER means it runs with the privileges of the creator (postgres/admin), bypassing RLS
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Create a secure function to check validator status
CREATE OR REPLACE FUNCTION public.is_validator()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'validator'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Fix "profiles" policies (The Source of Recursion)
DROP POLICY IF EXISTS "Admin read all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admin update profiles" ON public.profiles;

CREATE POLICY "Admin read all profiles" ON public.profiles FOR SELECT TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admin update profiles" ON public.profiles FOR UPDATE TO authenticated
  USING (public.is_admin());


-- 4. Fix other tables' policies to use the new efficient function (Optional but recommended)
--    We replace the raw subquery with the function call to be safe and clean.

-- CHANNELS
DROP POLICY IF EXISTS "Admin can manage channels" ON public.channels;
CREATE POLICY "Admin can manage channels" ON public.channels FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- PROGRAMS
DROP POLICY IF EXISTS "Admin can manage programs" ON public.programs;
CREATE POLICY "Admin can manage programs" ON public.programs FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- AD_SLOTS
DROP POLICY IF EXISTS "Admin can manage ad_slots" ON public.ad_slots;
CREATE POLICY "Admin can manage ad_slots" ON public.ad_slots FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());


-- ROLES (from 003 migration)
DROP POLICY IF EXISTS "Admin manage roles" ON public.roles;
CREATE POLICY "Admin manage roles" ON public.roles FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- DIRECTIONS
DROP POLICY IF EXISTS "Admin manage directions" ON public.directions;
CREATE POLICY "Admin manage directions" ON public.directions FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- DEPARTMENTS
DROP POLICY IF EXISTS "Admin manage departments" ON public.departments;
CREATE POLICY "Admin manage departments" ON public.departments FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- SERVICES
DROP POLICY IF EXISTS "Admin manage services" ON public.services;
CREATE POLICY "Admin manage services" ON public.services FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- BOOKINGS
-- Update policies to use is_admin() / is_validator()
DROP POLICY IF EXISTS "Admin and validator can read all bookings" ON public.bookings;
CREATE POLICY "Admin and validator can read all bookings" ON public.bookings FOR SELECT TO authenticated
  USING (public.is_admin() OR public.is_validator());

DROP POLICY IF EXISTS "Admin and validator can update bookings" ON public.bookings;
CREATE POLICY "Admin and validator can update bookings" ON public.bookings FOR UPDATE TO authenticated
  USING (public.is_admin() OR public.is_validator());
