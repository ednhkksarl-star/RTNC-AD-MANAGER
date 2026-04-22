# PRD Technique — RTNC Ad Manager (Régie Pub 2.0)

> **Document de Référence Technique**  
> Ce document sert de guide principal pour tous les développeurs travaillant sur le projet RTNC Ad Manager.  
> **À mettre à jour après chaque modification, correctif ou évolution majeure.**

### Historique document (à compléter à chaque changement notable)

| Date | Auteur / contexte | Résumé |
|------|-------------------|--------|
| 2026-04-22 | Produit / dev | Favicon officiel RTNC (`src/app/icon.png`), PRD révisé (structure, `profiles`, maintenance). |
| 2026-02-15 | Initial | Première version du PRD technique. |

---

## 📋 Vue d'ensemble du projet

### Description
Plateforme SaaS de régie publicitaire pour la **RTNC** (Radio Télévision Nationale Congolaise) permettant la gestion complète des espaces publicitaires multi-chaînes (TV et Radio).

### Objectifs principaux
- Gestion multi-chaînes (TV/Radio) avec sélection dynamique
- Réservation de créneaux publicitaires via plan média 30 jours
- Workflow de validation des spots publicitaires
- Gestion des utilisateurs avec rôles et permissions granulaires
- Système de paiement (à intégrer)
- Administration complète (chaînes, programmes, utilisateurs, organisations)

### Stack technique
- **Frontend:** Next.js 16.1.6 (App Router), React 19.2.3, TypeScript 5
- **UI:** Ant Design 5.22.6 + TailwindCSS 4
- **Backend (BaaS):** Supabase (Auth, PostgreSQL, Storage, Realtime)
- **Cartographie:** Leaflet 1.9.4 + React-Leaflet 5.0.0
- **Icons:** Lucide-React 0.460.0
- **Déploiement:** Vercel

---

## 🗂️ Architecture du projet

### Structure des dossiers

```
rtnc-ad-manager/
├── src/
│   ├── app/                    # Pages Next.js (App Router)
│   │   ├── layout.tsx          # Layout racine avec providers + metadata
│   │   ├── icon.png            # Favicon (logo RTNC) — convention Next.js
│   │   ├── page.tsx            # Landing page publique (accueil marketing)
│   │   ├── admin/              # Pages administration
│   │   ├── annonceur/          # Pages annonceur
│   │   ├── campagne/           # Gestion campagnes
│   │   ├── carte/              # Carte géographique
│   │   ├── catalogue/          # Catalogue créneaux
│   │   ├── dashboard/          # Tableaux de bord
│   │   ├── direction-*/        # Pages par direction
│   │   ├── login/              # Authentification
│   │   ├── plan-media/         # Plan média 30 jours
│   │   ├── reservations/       # Liste réservations
│   │   └── ...
│   ├── components/             # Composants React
│   │   ├── auth/               # Composants authentification
│   │   ├── admin/              # Composants admin
│   │   ├── layout/             # Layout (Sidebar, Header)
│   │   └── ...
│   ├── contexts/               # Contexts React
│   │   ├── ChannelContext.tsx  # Gestion chaîne sélectionnée
│   │   └── CampaignContext.tsx # Gestion campagnes
│   ├── hooks/                  # Custom hooks
│   │   ├── useAuth.ts          # Hook authentification
│   │   └── useChannel.ts       # Hook chaîne active
│   ├── lib/
│   │   └── supabase/           # Clients Supabase
│   │       ├── client.ts       # Client-side
│   │       └── server.ts       # Server-side
│   ├── types/
│   │   └── supabase.ts         # Types canoniques tables Supabase (Row/Insert/Update)
│   └── middleware.ts           # Middleware auth Next.js
├── supabase/
│   ├── migrations/             # Migrations SQL (14 fichiers)
│   ├── scripts/                # Scripts utilitaires
│   └── email-templates/        # Templates emails
├── types/                      # (optionnel) doublon ou génération locale — source de vérité : `src/types/supabase.ts`
├── docs/                       # Documentation
│   ├── PRD-TECHNIQUE.md        # Ce document
│   ├── PRO-ET-MANQUANTS.md     # Roadmap fonctionnalités
│   ├── USERS-ET-PAGES.md       # Rôles et permissions
│   ├── STORAGE-BUCKET.md       # Configuration Storage
│   └── ...
├── public/                     # Assets statiques (images landing, Logo-Rtnc.png, etc.)
├── theme.config.ts             # Configuration thème Ant Design
└── package.json
```

---

## 🗄️ Schéma de base de données

### Tables principales

#### `profiles`
Profils utilisateurs liés aux comptes Supabase Auth.

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | uuid (PK) | ID utilisateur (lié à auth.users) |
| `email` | text | Email de l'utilisateur |
| `role` | enum `app_role` | Rôle legacy: `admin`, `advertiser`, `validator` (synchronisé avec `role_id`) |
| `role_id` | uuid (FK) | Référence `roles.id` — **obligatoire pour les listes admin jointes** ; l’inscription minimaliste peut laisser NULL jusqu’à `updateProfileAfterSignup` |
| `company_name` | text | Nom de l'entreprise (annonceurs) |
| `sectors` | text[] | Secteurs d’activité (multi, migration 012) |
| `channel_id` | uuid (FK) | Chaîne rattachée : null = super admin ou sans chaîne ; sinon admin / user de cette chaîne (013) |
| `direction_id` | uuid | Direction organisationnelle |
| `department_id` | uuid | Département |
| `service_id` | uuid | Service |
| `created_at` | timestamp | Date de création |
| `updated_at` | timestamp | Dernière mise à jour |

**Relations:**
- Lié à `auth.users` via `id`
- `roles` via `role_id` (slug métier : `advertiser`, `admin`, `direction_*`, etc.)
- Peut être rattaché à une `channel`, `direction`, `department`, `service`

**Note annonceurs / onglet Admin « Annonceurs » :** filtrer sur `roles.slug = 'advertiser'` **ou** `role = 'advertiser'` si `role_id` est encore NULL (trigger minimal 006).

#### `channels`
Chaînes TV/Radio gérées par la plateforme.

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | uuid (PK) | Identifiant unique |
| `name` | text | Nom de la chaîne |
| `type` | enum | `TV` ou `Radio` |
| `location` | text | Localisation |
| `address` | text | Adresse physique |
| `latitude` | numeric | Coordonnée GPS |
| `longitude` | numeric | Coordonnée GPS |
| `base_price_30s` | numeric | Prix de base pour 30s |
| `is_active` | boolean | Chaîne active |
| `created_at` | timestamp | Date de création |
| `updated_at` | timestamp | Dernière mise à jour |

#### `programs`
Programmes/émissions diffusés sur les chaînes.

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | uuid (PK) | Identifiant unique |
| `channel_id` | uuid (FK) | Référence à `channels` |
| `name` | text | Nom du programme |
| `start_time` | time | Heure de début |
| `end_time` | time | Heure de fin |
| `day_of_week` | int | Jour (0=dimanche, 6=samedi) |
| `created_at` | timestamp | Date de création |
| `updated_at` | timestamp | Dernière mise à jour |

#### `ad_slots`
Créneaux publicitaires disponibles.

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | uuid (PK) | Identifiant unique |
| `channel_id` | uuid (FK) | Référence à `channels` |
| `start_datetime` | timestamp | Date/heure de début |
| `duration_sec` | int | Durée en secondes |
| `base_price` | numeric | Prix de base |
| `status` | enum | `available`, `booked`, `locked` |
| `created_at` | timestamp | Date de création |
| `updated_at` | timestamp | Dernière mise à jour |

**Statuts:**
- `available`: Disponible à la réservation
- `booked`: Réservé
- `locked`: Bloqué (programme État, maintenance)

#### `bookings`
Réservations de créneaux publicitaires.

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | uuid (PK) | Identifiant unique |
| `user_id` | uuid (FK) | Référence à `profiles` |
| `slot_id` | uuid (FK) | Référence à `ad_slots` |
| `media_url` | text | URL du spot vidéo/audio |
| `status` | enum | `pending_validation`, `approved`, `rejected` |
| `payment_status` | enum | `pending`, `paid`, `failed`, `refunded` |
| `created_at` | timestamp | Date de création |
| `updated_at` | timestamp | Dernière mise à jour |

#### Tables organisationnelles

- **`roles`**: Rôles système et personnalisés avec permissions JSON
- **`directions`**: Directions (Commerciale, Censure, Programmes, Finance)
- **`departments`**: Départements rattachés aux directions
- **`services`**: Services rattachés aux départements

### Migrations appliquées

1. `001_initial_schema.sql` — Schéma de base
2. `002_profile_trigger_storage.sql` — Trigger création profil
3. `003_directions_roles_entities.sql` — Structure organisationnelle
4. `004_fix_profile_insert_rls.sql` — Correction RLS profils
5. `005_fix_trigger_profile_creation.sql` — Amélioration trigger
6. `006_trigger_minimal_sans_roles.sql` — Trigger simplifié
7. `007_fix_user_creation_robust.sql` — Création utilisateur robuste
8. `008_allow_anon_read_channels.sql` — Lecture chaînes publique
9. `009_channels_address_geolocation.sql` — Géolocalisation chaînes
10. `010_plan_media_dynamic_slot_status.sql` — Statuts dynamiques
11. `011_slot_time_rules.sql` — Règles horaires créneaux
12. `012_profiles_sectors.sql` — Secteurs d'activité
13. `013_profiles_channel_admin.sql` — Admin par chaîne
14. `014_channels_base_price_30s.sql` — Prix de base 30s

---

## 👥 Rôles et permissions

### Rôles prédéfinis

| Rôle | Slug | Accès | Pages principales |
|------|------|-------|-------------------|
| **Administrateur** | `admin` | Complet | `/admin` (tous onglets) |
| **Annonceur** | `advertiser` | Réservations | `/`, `/plan-media`, `/reservations` |
| **Validateur** | `validator` | Validation spots | `/admin` (Validation uniquement) |
| **Direction Commerciale** | `direction_commerciale` | Stats commerciales | Dashboard + stats |
| **Direction Censure** | `direction_censure` | Validation contenu | `/admin` (Validation) |
| **Direction Programmes** | `direction_programmes` | Gestion grille | `/admin` (Programmes) |
| **Direction Finance** | `direction_finance` | Paiements | Liste réservations + export |

### Permissions par rôle

Les permissions sont stockées en JSON dans la table `roles` et incluent:
- `channels.create`, `channels.update`, `channels.delete`
- `programs.create`, `programs.update`, `programs.delete`
- `bookings.validate`, `bookings.view_all`
- `users.manage`, `roles.manage`
- etc.

---

## 🔐 Authentification et sécurité

### Flow d'authentification

1. **Inscription** (`/register`)
   - Création compte Supabase Auth
   - Trigger automatique création profil dans `profiles`
   - Rôle par défaut: `advertiser`

2. **Connexion** (`/login`)
   - Authentification via Supabase Auth
   - Session stockée en cookie (SSR-compatible)
   - Redirection selon rôle

3. **Middleware** (`src/middleware.ts`)
   - Vérification session sur routes protégées
   - Redirection `/login` si non authentifié
   - Refresh token automatique

### Row Level Security (RLS)

Toutes les tables ont des politiques RLS activées:

- **`profiles`**: Lecture publique, modification par propriétaire
- **`channels`**: Lecture publique (même anonyme), écriture admin
- **`ad_slots`**: Lecture publique, modification admin/système
- **`bookings`**: Lecture par propriétaire + admin, création par authentifié
- **`programs`**: Lecture publique, écriture admin

### Storage (Supabase)

- **Bucket `spots`**: Stockage vidéos/audios publicitaires
  - Politique INSERT: utilisateurs authentifiés
  - Politique SELECT: public
  - Formats acceptés: MP4, MOV, MP3, WAV

---

## 🎨 Thème et design

### Identité visuelle et favicon

- **Favicon / icône d’onglet :** fichier `src/app/icon.png` — logo officiel RTNC (emblème + typographie « rtnc »). Next.js App Router génère automatiquement les balises `<link rel="icon">` à partir de ce fichier (pas besoin de `metadata.icons` pointant vers un SVG obsolète).
- **Palette institutionnelle (référence marque) :** bleu principal `#0056A4`, bleu clair `#00ADEF`, rouge `#CE1126`, jaune `#FAD02C` (drapeau RDC). Réutiliser avec parcimonie dans l’UI (déjà des accents sur la landing et l’admin).
- **Mise à jour :** si le logo change, remplacer `icon.png` (carré, idéalement ≥ 512 px pour qualité PWA) puis documenter la date dans le tableau « Historique document » ci-dessus.

### Configuration Ant Design

Fichier: `theme.config.ts`

- **Mode sombre** activé par défaut
- **Couleurs primaires**: Bleu RTNC (#1890ff)
- **Composants personnalisés**: Form, Card, Table, Drawer, Upload, etc.
- **Overrides CSS globaux** dans `globals.css`

### Design tokens

```typescript
{
  colorPrimary: '#1890ff',
  colorBgContainer: '#141414',
  colorBgElevated: '#1f1f1f',
  colorText: 'rgba(255, 255, 255, 0.85)',
  borderRadius: 8,
  // ... voir theme.config.ts pour la liste complète
}
```

---

## 📱 Fonctionnalités principales

### 1. Dashboard (`/`)

- **Statistiques globales**: Réservations, revenus, créneaux disponibles
- **Graphiques**: Évolution réservations, répartition par chaîne
- **Alertes**: Réservations en attente, paiements en retard

### 2. Plan Média 30 jours (`/plan-media`)

- **Grille interactive**: 30 jours × créneaux horaires
- **Codes couleur**:
  - 🟢 Vert: Disponible
  - 🔴 Rouge: Réservé
  - 🟠 Orange: En validation
  - ⚫ Gris: Bloqué (programme État)
- **Drawer de réservation**: Sélection créneau → Upload spot → Confirmation
- **Filtres**: Par chaîne, date, durée

### 3. Réservations (`/reservations`)

- **Liste des réservations** de l'utilisateur connecté
- **Statuts**: En attente, Approuvé, Rejeté
- **Actions**: Voir détails, télécharger facture, annuler
- **Filtres**: Date, chaîne, statut

### 4. Administration (`/admin`)

#### Onglets disponibles

1. **Chaînes**: CRUD chaînes TV/Radio
2. **Programmes**: Gestion grille des programmes
3. **Validation vidéos**: Approuver/rejeter spots
4. **Directions**: Gestion directions
5. **Départements**: Gestion départements
6. **Services**: Gestion services
7. **Rôles**: Gestion rôles et permissions
8. **Utilisateurs**: Gestion utilisateurs

#### Workflow de validation

1. Annonceur réserve créneau + upload spot
2. Statut `pending_validation`
3. Validateur/Direction Censure visionne
4. Approuve → `approved` + `payment_status` vérifié
5. Rejette → `rejected` + slot redevient `available`

### 5. Carte géographique (`/carte`)

- **Visualisation** des chaînes sur carte Leaflet
- **Marqueurs** avec popup (nom, type, adresse)
- **Filtres**: Par type (TV/Radio), région

### 6. Catalogue (`/catalogue`)

- **Liste des créneaux disponibles** avec filtres avancés
- **Recherche** par date, heure, chaîne, prix
- **Réservation rapide** depuis le catalogue

---

## 🔄 Workflows clés

### Workflow de réservation

```mermaid
graph TD
    A[Annonceur sélectionne créneau] --> B[Upload spot vidéo/audio]
    B --> C[Confirmation réservation]
    C --> D[Création booking status=pending_validation]
    D --> E[Slot status=booked]
    E --> F[Validateur reçoit notification]
    F --> G{Validation}
    G -->|Approuvé| H[Status=approved]
    G -->|Rejeté| I[Status=rejected + slot=available]
    H --> J[Paiement requis]
    J --> K{Paiement}
    K -->|Succès| L[payment_status=paid]
    K -->|Échec| M[payment_status=failed]
```

### Workflow de création utilisateur

```mermaid
graph TD
    A[Inscription /register] --> B[Supabase Auth crée user]
    B --> C[Trigger auto crée profile]
    C --> D[Role par défaut: advertiser]
    D --> E[Email confirmation envoyé]
    E --> F[User confirme email]
    F --> G[Accès complet plateforme]
```

---

## 🚀 Déploiement

### Variables d'environnement

Fichier `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://[PROJECT_ID].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[ANON_KEY]
```

### Commandes

```bash
# Développement
npm run dev

# Build production
npm run build

# Démarrage production
npm start

# Lint
npm run lint
```

### Déploiement Vercel

1. Lier le repo GitHub à Vercel
2. Configurer les variables d'environnement
3. Déploiement automatique sur push `main`

---

## 📊 État actuel du projet

### ✅ Fonctionnalités implémentées

- [x] Authentification Supabase (login/register)
- [x] Gestion multi-chaînes avec context
- [x] Plan média 30 jours (UI)
- [x] Dashboard avec statistiques
- [x] Pages administration complètes
- [x] Système de rôles et permissions
- [x] Structure organisationnelle (directions, départements, services)
- [x] Carte géographique des chaînes
- [x] Thème dark mode personnalisé
- [x] Middleware authentification
- [x] Géolocalisation chaînes
- [x] Prix de base par chaîne

### 🚧 En cours / À finaliser

- [ ] **Connexion plan média ↔ Supabase**: Charger créneaux réels depuis `ad_slots`
- [ ] **Upload spots vers Storage**: Intégration complète avec bucket `spots`
- [ ] **Workflow validation complet**: Notifications + actions validateur
- [ ] **Calcul prix avec coefficients**: Prime time, durée, etc.
- [ ] **Génération automatique ad_slots**: Script/job pour créer créneaux 30j
- [ ] **Système de paiement**: Intégration Stripe/Orange Money
- [ ] **Notifications temps réel**: Supabase Realtime pour alertes
- [ ] **Export données**: CSV/Excel réservations et plan média
- [ ] **Tests**: Unitaires + E2E (Playwright/Cypress)

### ⚠️ Points d'attention

1. **Données mock vs réelles**: Actuellement, certaines données sont en dur (ex: chaînes dans le sélecteur). À remplacer par appels Supabase.
2. **RLS à affiner**: Vérifier les politiques pour éviter fuites de données.
3. **Performance**: Pagination nécessaire sur listes longues (réservations, admin).
4. **Responsive**: Plan média à optimiser pour mobile.
5. **Accessibilité**: Ajouter `aria-label` et améliorer navigation clavier.

---

## 🛠️ Guide développeur

### Ajouter une nouvelle page

1. Créer `src/app/ma-page/page.tsx`
2. Ajouter route dans sidebar si nécessaire
3. Configurer middleware si route protégée
4. Ajouter permissions dans `roles` si accès restreint

### Ajouter un nouveau rôle

1. Insérer dans table `roles` via SQL ou UI Admin
2. Définir permissions JSON
3. Mettre à jour types TypeScript si nécessaire
4. Adapter UI selon permissions

### Créer une migration Supabase

```bash
# Créer fichier dans supabase/migrations/
# Format: 015_description.sql
# Exécuter via Supabase Dashboard > SQL Editor
```

### Conventions de code

- **TypeScript strict**: Pas de `any`, typage complet
- **Composants fonctionnels**: Hooks uniquement
- **Naming**: camelCase variables, PascalCase composants
- **CSS**: TailwindCSS en priorité, CSS modules si nécessaire
- **Commits**: Messages clairs et descriptifs

---

## 📚 Ressources

### Documentation externe

- [Next.js App Router](https://nextjs.org/docs/app)
- [Supabase Docs](https://supabase.com/docs)
- [Ant Design Components](https://ant.design/components/overview/)
- [TailwindCSS](https://tailwindcss.com/docs)
- [React Leaflet](https://react-leaflet.js.org/)

### Documentation interne

- [PRO-ET-MANQUANTS.md](./PRO-ET-MANQUANTS.md) — Roadmap et améliorations
- [USERS-ET-PAGES.md](./USERS-ET-PAGES.md) — Rôles et pages
- [STORAGE-BUCKET.md](./STORAGE-BUCKET.md) — Configuration Storage
- [SEED-DONNEES.md](./SEED-DONNEES.md) — Données de test

---

## 📝 Changelog

### 2026-04-22 — Favicon RTNC + PRD

- Favicon : `src/app/icon.png` (logo RTNC), metadata sans `/favicon.svg`.
- PRD : tableau `profiles` aligné sur les migrations, note annonceurs / `role_id`, structure dossiers, historique document.

### Version 0.1.0

**Date:** 2026-02-15

**Ajouts:**
- Structure projet complète
- Authentification Supabase
- Dashboard et plan média (UI)
- Administration multi-onglets
- Système de rôles avancé
- Carte géographique
- 14 migrations DB

**Corrections:**
- Trigger création profil robuste
- RLS profils et chaînes
- Lecture chaînes publique
- Géolocalisation chaînes

**À venir (v0.2.0):**
- Connexion plan média ↔ DB
- Upload spots fonctionnel
- Workflow validation complet
- Calcul prix dynamique
- Paiements intégrés

---

## 🤝 Contribution

### Workflow Git

1. Créer branche feature: `git checkout -b feature/ma-fonctionnalite`
2. Développer et tester localement
3. Commit avec message descriptif
4. Push et créer Pull Request
5. Review par pair avant merge

### Mise à jour de ce document

**IMPORTANT:** Ce PRD doit être mis à jour après:
- Ajout de fonctionnalité majeure
- Modification du schéma DB (nouvelle migration)
- Changement d'architecture
- Correction de bug critique
- Évolution du workflow

**Procédure minimale à chaque merge / livraison :**
1. Ajouter une ligne au tableau **« Historique document »** en tête de fichier (date + résumé en une phrase).
2. Mettre à jour les sections touchées (schéma, routes, variables d’environnement, dépendances majeures).
3. Ajouter une entrée courte dans **« Changelog »** en bas si l’impact est visible pour l’équipe ou les agents.

**Responsable:** la personne qui merge ou livre la modification.

---

## 📞 Contact et support

- **Projet:** RTNC Ad Manager
- **Repository:** (à définir)
- **Issues:** (à définir)
- **Documentation:** `/docs`

---

**Dernière mise à jour:** 2026-04-22  
**Version du document:** 1.1.0  
**Auteur:** Équipe RTNC Dev
