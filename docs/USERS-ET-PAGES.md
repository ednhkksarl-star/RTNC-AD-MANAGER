# Utilisateurs (rôles & directions) et pages

## Rôles prédéfinis (table `roles`)

| Slug | Nom | Droits (permissions) | Page dédiée |
|------|-----|----------------------|-------------|
| **admin** | Administrateur | Tout (gestion chaînes, programmes, directions, départements, services, rôles, utilisateurs, validation) | `/admin` (tous les onglets) |
| **advertiser** | Annonceur | Réserver des créneaux, uploader des spots | `/`, `/plan-media`, `/reservations`, `/parametres` |
| **validator** | Validateur | Valider les réservations / spots | `/admin` (onglet Validation vidéos uniquement en lecture + actions Approuver/Rejeter) |
| **direction_commerciale** | Direction Commerciale | Voir toutes les réservations, stats commerciales | Même pages qu’annonceur + éventuellement dashboard commercial (à ajouter) |
| **direction_censure** | Direction de la Censure | Valider le contenu (même périmètre que validateur) | `/admin` (Validation vidéos) |
| **direction_programmes** | Direction des Programmes | Gérer la grille des programmes | `/admin` (onglet Programmes) – à restreindre par permission |
| **direction_finance** | Direction Financière | Voir réservations et statuts de paiement | Liste réservations / export (à ajouter) |

Les rôles sont **modifiables et extensibles** dans **Admin > Rôles** (création, édition, suppression des rôles non système).

## Directions (table `directions`)

- **Direction Commerciale** – Ventes et régie
- **Direction de la Censure** – Contrôle du contenu diffusé
- **Direction des Programmes** – Grille et programmes
- **Direction Financière** – Paiements et facturation

Chaque **utilisateur** (profil) peut être rattaché à une **direction**, un **département** et un **service** (tables `departments`, `services`).  
Ces entités sont **entièrement gérées** dans **Admin > Directions**, **Départements**, **Services** (création, modification, suppression).

## Pages actuelles par type d’utilisateur

- **Tous (authentifiés)** : tableau de bord `/`, plan média `/plan-media`, réservations `/reservations`, paramètres `/parametres`.
- **Admin** : `/admin` avec onglets Chaînes, Programmes, Directions, Départements, Services, Rôles, Utilisateurs, Validation vidéos.
- **Validator / Direction Censure** : accès à `/admin` limité à la validation des vidéos (à affiner selon permissions dans l’UI).
- **Direction Commerciale / Programmes / Finance** : mêmes pages que les annonceurs ; les permissions (JSON) pourront servir à afficher/masquer des blocs ou des onglets (ex. stats commerciales, export).

## Évolutions possibles

- **Pages dédiées par direction** : ex. `/direction/commerciale` (stats ventes), `/direction/censure` (file d’attente de validation), `/direction/finance` (paiements).
- **Restriction des onglets Admin** selon le rôle (ex. “Programmes” visible uniquement pour admin et direction_programmes).
- **Filtrage des listes** par direction/département/service (ex. “Mes réservations” filtrées par la direction de l’utilisateur).
