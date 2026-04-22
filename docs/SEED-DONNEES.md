# Restaurer les données de base (chaînes, plan média)

Si les tables Supabase sont vides (aucune chaîne, pas de créneaux dans le plan média), exécutez le script de seed.

## Étapes

1. Ouvrez **Supabase Dashboard** : [supabase.com](https://supabase.com) → votre projet.
2. Allez dans **SQL Editor**.
3. Copiez le contenu du fichier `supabase/scripts/seed-base-data.sql`.
4. Collez-le dans l’éditeur et cliquez sur **Run**.

Le script va :
- Insérer les 4 chaînes RTNC si la table `channels` est vide
- Créer les programmes (grille Matin / Après-midi / Prime time) pour chaque chaîne
- Générer les créneaux publicitaires pour les 30 prochains jours (6h–23h, 30 s, base 100 $)

## Après le seed

1. Rechargez l’app (rtnc-ad-manager.vercel.app).
2. Connectez-vous si nécessaire.
3. Choisissez une chaîne dans le header.
4. Consultez le tableau de bord et le plan média.
