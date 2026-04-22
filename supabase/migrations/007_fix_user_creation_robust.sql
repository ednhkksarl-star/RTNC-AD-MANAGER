-- 007 - Fix user creation robustness
-- Explicitly set search_path to public to ensure enum types (app_role) are found.
-- This prevents "type ... does not exist" or "relation ... does not exist" errors
-- when the trigger runs as a superuser/auth admin with a different search_path.

-- Assurer que la colonne role_id est bien NULLABLE (au cas où elle aurait été mise à NOT NULL)
ALTER TABLE public.profiles ALTER COLUMN role_id DROP NOT NULL;

-- Redéfinition de la fonction trigger avec search_path explicite
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public -- CRITICAL FIX: Ensure we operate in public schema
AS $$
BEGIN
  -- Insert with explicit casting and NULL role_id to avoid FK constraints initially
  INSERT INTO public.profiles (id, email, role, role_id)
  VALUES (
    NEW.id,
    NEW.email,
    'advertiser'::public.app_role, -- Explicitly qualify the enum type
    NULL
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    role_id = COALESCE(public.profiles.role_id, EXCLUDED.role_id);
    
  RETURN NEW;
END;
$$;
