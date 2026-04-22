# RTNC Ad Manager — Améliorations pro & fonctionnalités manquantes

## 1. Couleurs / lisibilité (fait)

- Thème Ant Design étendu (Form, Card, Statistic, Alert, Drawer, Tabs, Upload, Input).
- Overrides CSS globaux pour tableaux, formulaires, boutons, Select, Drawer.
- Texte des cellules du Plan Média en clair (`text-white/90`).

---

## 2. Ce qu’on peut ajouter pour une app “pro”

### UX & interface
- **Loading states** : squelettes (Skeleton) sur les listes et le plan média pendant le chargement.
- **Toasts / notifications** : succès / erreur après réservation, validation, création de chaîne (Ant Design `message` ou `notification`).
- **Confirmations** : modales “Confirmer la réservation ?”, “Rejeter cette vidéo ?” pour éviter les clics accidentels.
- **Empty states** : illustrations + texte quand “Aucune réservation”, “Aucun créneau” au lieu de tableaux vides.
- **Breadcrumbs** : fil d’Ariane sur les pages profondes (ex. Admin > Validation).
- **Recherche & filtres** : sur les réservations (date, statut, chaîne) et sur le plan média (déjà partiellement là).

### Données & performance
- **Pagination** : sur les tableaux (réservations, admin) dès qu’il y a beaucoup de lignes.
- **Cache / invalidation** : React Query ou SWR pour Supabase avec refetch après mutation.
- **Export** : export CSV/Excel des réservations et du plan média (par chaîne / période).

### Sécurité & robustesse
- **Rôles réels** : vérifier `profiles.role` (admin / validator / advertiser) et masquer ou désactiver les actions selon le rôle.
- **Routes protégées** : redirection vers login si non connecté ; page `/admin` réservée aux admin/validator.
- **Gestion d’erreurs** : boundaries React (Error Boundary) + messages clairs en cas d’échec Supabase.

### Technique & déploiement
- **Tests** : tests unitaires (composants critiques) et e2e (réservation, validation) pour éviter les régressions.
- **Monitoring** : Sentry (ou équivalent) pour les erreurs en production.
- **SEO / meta** : titres et descriptions par page pour le partage et le référencement.

### “Polish” pro
- **Onboarding** : court tutoriel ou tooltips au premier usage (ex. “Sélectionnez une chaîne puis un créneau”).
- **Responsive** : vérifier Plan Média et Admin sur mobile (grille scrollable, drawer plein écran si besoin).
- **Accessibilité** : contrastes OK (déjà améliorés), focus clavier, `aria-label` sur les boutons icônes.

---

## 3. Workflow & pages — ce qui manque

### Auth (connexion / inscription)
- **Manquant** : pages `/login` et `/register` (ou modales).
- **Manquant** : après signup, création/mise à jour du `profile` (role, company_name) dans `profiles`.
- **Manquant** : lien “Déconnexion” dans le header qui appelle vraiment `signOut` (Supabase).

### Chaîne (context switcher)
- **Manquant** : le sélecteur de chaîne dans le header charge les **vraies** chaînes depuis `channels` (Supabase), pas une liste en dur.
- **Manquant** : le Plan Média et les stats du dashboard filtrent par `channelId` sélectionné.

### Plan Média 30 jours
- **Manquant** : les créneaux viennent de Supabase (`ad_slots` + `bookings`) pour la chaîne choisie et la période (30 jours), pas de données mock.
- **Manquant** : prise en compte des **programmes** (`programs`) pour afficher “Émission État” (gris) aux bons créneaux.
- **Manquant** : calcul du prix avec **coefficient d’heure** (ex. prime 20h–22h) comme dans le cahier des charges.
- **Partiel** : le Drawer envoie bien les infos mais il faut : upload vers **Supabase Storage**, création d’une ligne dans `bookings`, passage du `ad_slots.status` à `booked`.

### Réservations
- **Manquant** : la liste “Mes réservations” lit les **bookings** Supabase pour l’utilisateur connecté (et éventuellement filtrés par chaîne).
- **Manquant** : détails d’une réservation (créneau, chaîne, statut, paiement, lien vers la vidéo).

### Paiement
- **Manquant** : toute la partie paiement (pour l’instant “simulation”, statut “Pending Payment”). Intégration future : Stripe, Orange Money, ou autre.

### Admin
- **Manquant** : création de chaîne = appel Supabase `insert` dans `channels` (pas seulement state local).
- **Manquant** : liste des réservations “en attente de validation” depuis `bookings` (status = `pending_validation`).
- **Manquant** : boutons “Approuver” / “Rejeter” qui mettent à jour `bookings.status` et, si rejet, remettent le `ad_slots.status` à `available`.
- **Partiel** : lecteur vidéo utilise `media_url` ; à brancher sur l’URL signée Supabase Storage si les fichiers sont privés.

### Paramètres
- **Manquant** : édition du **profil** (company_name, etc.) sauvegardée dans `profiles` via Supabase.

### Données de base
- **Manquant** : génération ou import des **ad_slots** (ex. pour les 30 prochains jours, par chaîne) — script ou job — sinon la grille reste vide en réel.
- **Optionnel** : seed des **programs** (grille récurrente) pour afficher les émissions et bloquer les créneaux “État”.

---

## Résumé priorisation

| Priorité | À faire |
|----------|--------|
| **Haute** | Auth (login/register + profil), chaînes depuis Supabase, Plan Média & Réservations branchés sur les tables, Admin (CRUD chaînes + validation réelle). |
| **Moyenne** | Loading / toasts / confirmations, routes protégées par rôle, calcul prix avec coefficient, upload Storage + lien dans `bookings`. |
| **Basse** | Paiement réel, export, onboarding, tests, monitoring. |

En faisant d’abord les éléments “Haute priorité”, l’app aura un **workflow complet et cohérent** avec le cahier des charges ; les points de la section “pro” rendront ensuite l’ensemble plus solide et crédible.
