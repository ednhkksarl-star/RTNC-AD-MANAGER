# Créer l’admin principal et configuration des inscriptions

## Pourquoi l’erreur « erreur de base de données » ?

Quand vous créez un utilisateur (Dashboard ou inscription app), un trigger crée une ligne dans `public.profiles`. Le blocage venait de :

1. **RLS sur `profiles`** : l’INSERT n’était autorisé que si `auth.uid() = id` → **004** autorise l’INSERT si l’`id` inséré existe dans `auth.users`.
2. **Trigger qui lisait `public.roles`** : le trigger lisait la table `roles` (protégée par RLS pour `authenticated` uniquement), ce qui provoquait une erreur côté backend → **006** simplifie le trigger pour qu’il n’écrive que `(id, email, role, role_id)` avec `role_id = NULL`, sans jamais lire `roles`. Même approche que l’autre projet (RA-RTNC), où aucun trigger ne lit de tables avec RLS.

Après **004** et **006**, la création utilisateur fonctionne. Un script **promote-admin** permet d’attribuer le rôle admin après coup (comme `promote-super-admin.sql` dans l’autre projet).

---

## Étapes à suivre

### 1. Exécuter les migrations 004 et 006

Dans **Supabase > SQL Editor**, exécutez **dans cet ordre** :

1. **`supabase/migrations/004_fix_profile_insert_rls.sql`** (politique d’INSERT sur `profiles`)
2. **`supabase/migrations/006_trigger_minimal_sans_roles.sql`** (trigger minimal sans lecture de `roles`)

La 005 n’est pas nécessaire si vous appliquez la 006 (trigger qui ne lit plus `roles`).

### 2. Créer l’utilisateur dans le Dashboard

1. Allez dans **Authentication > Users**.
2. Cliquez sur **Add user > Create new user**.
3. Renseignez l’**email** (ex. `admin@rtnc.cd`) et un **mot de passe**.
4. Cochez **« Auto Confirm User »** (aucun email de confirmation).
5. Cliquez sur **Create user**.

La création devrait aboutir (le trigger crée la ligne dans `profiles` avec le rôle « annonceur » et `role_id` à NULL).

### 3. Donner le rôle admin (script type « promote-admin »)

Comme dans l’autre projet (RA-RTNC) avec `promote-super-admin.sql`, exécutez un script après création de l’utilisateur.

**Option A – Script prêt à l’emploi**  
Ouvrez **`supabase/scripts/promote-admin.sql`**, remplacez l’UUID et l’email par ceux de votre utilisateur, puis exécutez-le dans le SQL Editor.

**Option B – Requête manuelle** (remplacez l’email) :

```sql
UPDATE public.profiles p
SET
  role = 'admin',
  role_id = (SELECT id FROM public.roles WHERE slug = 'admin' LIMIT 1)
WHERE p.email = 'admin@rtnc.cd';
```

Vérifiez qu’une ligne a été mise à jour, puis connectez-vous dans l’app avec cet email/mot de passe.

---

## Inscriptions depuis l’app et emails de confirmation

Pour que **les autres utilisateurs** s’inscrivent via l’app et **reçoivent un email de confirmation** :

### 1. Activer les emails de confirmation

1. **Authentication > Providers > Email** : laisser **« Confirm email »** activé (ou l’activer).
2. **Authentication > Email Templates** : personnaliser si besoin le template **« Confirm signup »** (sujet, texte, lien de confirmation).

### 2. Comportement côté app

- Les utilisateurs qui s’inscrivent via **/register** reçoivent l’email de confirmation (sauf si vous désactivez « Confirm email »).
- Tant qu’ils n’ont pas cliqué sur le lien, leur compte peut être en état « non confirmé » selon votre config Auth.
- Une fois le profil créé (par le trigger), vous pouvez leur attribuer un rôle (annonceur, validateur, etc.) depuis **Admin > Utilisateurs** dans l’app, ou en SQL comme pour l’admin.

### 3. (Optionnel) Désactiver la confirmation pour les tests

Pour ne pas exiger l’email de confirmation en développement :

- **Authentication > Providers > Email** : décocher **« Confirm email »**.

En production, il est recommandé de laisser la confirmation activée pour les inscriptions depuis l’app, et de réserver la **création manuelle + rôle admin** dans le Dashboard pour le premier compte admin uniquement.

---

## Résumé

| Action | Où | Comment |
|--------|-----|--------|
| Créer l’admin principal | Dashboard Supabase > Auth > Users | Créer un utilisateur + cocher « Confirmation automatique » |
| Lui donner le rôle admin | SQL Editor | `UPDATE public.profiles SET role = 'admin', role_id = (SELECT id FROM public.roles WHERE slug = 'admin') WHERE email = '...';` |
| Autres utilisateurs | Inscription dans l’app (/register) | Activer « Confirm email » dans Auth > Providers > Email pour qu’ils reçoivent l’email de confirmation |

Après avoir exécuté **004** et **006**, créez l’utilisateur dans le Dashboard puis exécutez le script **promote-admin** (ou l’`UPDATE`) pour en faire l’admin.

### Si l’erreur persiste

- **Depuis l’app** : le message d’erreur exact s’affiche sous le formulaire ; notez-le.
- **Dans Supabase** : **Logs > Postgres** au moment du clic sur « Create user » pour voir l’erreur SQL.
- Vérifiez que **004** et **006** ont bien été exécutées en entier dans le SQL Editor.
