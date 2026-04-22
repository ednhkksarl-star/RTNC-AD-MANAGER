-- Ajout de la colonne sectors (tableau de secteurs d'activité) pour les profils annonceurs
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS sectors text[] DEFAULT '{}';
