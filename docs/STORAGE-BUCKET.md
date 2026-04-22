# Création du bucket Storage "spots"

Le bucket **spots** sert à stocker les fichiers vidéo/audio uploadés par les annonceurs pour leurs réservations.

## Option 1 : Via le Dashboard Supabase (recommandé)

1. Ouvrez votre projet sur [supabase.com](https://supabase.com) → **Storage**.
2. Cliquez sur **New bucket**.
3. **Name** : `spots`
4. Cochez **Public bucket** (les URLs des médias seront accessibles pour lecture).
5. (Optionnel) **File size limit** : ex. 100 MB ; **Allowed MIME types** : `video/*`, `audio/*`.
6. Cliquez **Create bucket**.
7. Ouvrez le bucket **spots** → onglet **Policies**.
8. **New policy** :
   - **Policy 1** (upload) :  
     - Name : `Authenticated can upload spots`  
     - Allowed operation : **INSERT**  
     - Target roles : `authenticated`  
     - USING expression : (laisser vide)  
     - WITH CHECK expression : `bucket_id = 'spots'`
   - **Policy 2** (lecture) :  
     - Name : `Public read for spots`  
     - Allowed operation : **SELECT**  
     - Target roles : `public`  
     - USING expression : `bucket_id = 'spots'`

## Option 2 : Via SQL (éditeur SQL du projet)

Exécuter le script suivant dans **SQL Editor** (après avoir éventuellement créé le bucket à la main une première fois, les politiques peuvent être ajoutées en SQL) :

```sql
-- Création du bucket (si pas déjà créé)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'spots',
  'spots',
  true,
  104857600,  -- 100 MB
  ARRAY['video/mp4', 'video/webm', 'video/quicktime', 'audio/mpeg', 'audio/wav', 'audio/mp4']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Politiques (à exécuter si les politiques n'existent pas déjà)
DROP POLICY IF EXISTS "Authenticated can upload spots" ON storage.objects;
CREATE POLICY "Authenticated can upload spots"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'spots');

DROP POLICY IF EXISTS "Public read for spots" ON storage.objects;
CREATE POLICY "Public read for spots"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'spots');
```

## Vérification

- Un utilisateur connecté peut uploader un fichier dans `spots` (ex. depuis le Drawer de réservation).
- L’URL publique du fichier (ex. `https://<project>.supabase.co/storage/v1/object/public/spots/...`) doit être accessible en lecture sans authentification.
