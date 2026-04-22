# RTNC Ad Manager — Régie Pub 2.0

Plateforme SaaS de régie publicitaire pour la RTNC (Radio Télévision Nationale Congolaise).

## Stack

- **Frontend:** Next.js 14+ (App Router), TypeScript
- **UI:** Ant Design 5 + TailwindCSS
- **Backend (BaaS):** Supabase (Auth, Postgres, Storage, Realtime)
- **Icons:** Lucide-React

## Démarrage

```bash
cd rtnc-ad-manager
npm install
cp .env.local.example .env.local
# Renseigner NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

## Base de données (Supabase)

1. Créer un projet sur [supabase.com](https://supabase.com).
2. Dans **SQL Editor**, exécuter le script :  
   `001_initial_schema.sql`, puis `002_profile_trigger_storage.sql`. Créer le bucket Storage **spots** (public, politiques INSERT/SELECT).
3. Configurer les variables d’environnement dans `.env.local`.

## Structure

- `src/app/` — Pages (App Router)
- `src/components/` — Layout (Sidebar, Header), MediaPlanner, BookingDrawer
- `src/contexts/` — ChannelContext (chaîne sélectionnée)
- `src/hooks/` — useAuth, useChannel
- `src/lib/supabase/` — Client Supabase (server + client)
- `src/types/` — Types Supabase
- `types/supabase.ts` — Fichier types canonique (racine)
- `theme.config.ts` — Thème Ant Design (dark mode RTNC)

## Fonctionnalités

- **Multi-chaînes** : sélecteur de chaîne dans le header
- **Plan Média 30 jours** : grille créneaux (vert / rouge / orange / gris), Drawer de réservation
- **Réservations** : liste des réservations utilisateur
- **Admin** : création de chaînes, validation des vidéos (lecteur intégré)

## Déploiement

Déploiement recommandé sur **Vercel**. Lier le repo et configurer les variables d’environnement Supabase.
