# execution_prompts.md — Maktaba Livraison

> **Mode d'emploi (Hamza).** Ouvre une session **Claude Code (Sonnet)** dans ce dossier.
> Colle **un seul** prompt à la fois, dans l'ordre (Phase 0 → 5). Chaque prompt est
> autonome : Sonnet démarre « à froid » et doit d'abord lire `CLAUDE.md` et
> `cahier_de_charge.md`. Chaque phase se termine par un commit `phase N: <résumé>`.
> Ne passe à la phase suivante qu'une fois les critères d'acceptation validés.

> Rappel pour Sonnet, valable à **toutes** les phases :
> - Lis `CLAUDE.md` + `cahier_de_charge.md` avant de coder.
> - Stack : Next.js 16 (App Router, Turbopack) + TS + Tailwind 4 + Supabase + pnpm.
> - **Aucun texte en dur** : tout via `lib/i18n.ts` (ar/fr). Mobile-first.
> - Mutations = Server Actions + zod. Le public n'écrit jamais en base directement.
> - Ne pas exposer `SUPABASE_SERVICE_ROLE_KEY` au client.
> - Finis par : `pnpm build` qui passe, puis un commit `phase N: …`.

---

## Phase 0 — Bootstrap, Supabase, i18n + RTL

```
Lis d'abord CLAUDE.md et cahier_de_charge.md à la racine de ce repo.

Objectif Phase 0 : poser les fondations du projet Maktaba Livraison.

À faire :
1. Initialiser une app Next.js 16 (App Router, Turbopack, TypeScript) + Tailwind CSS 4,
   gérée avec pnpm, à la racine de ce dossier (le repo git existe déjà, branche master,
   aucun commit). Ne crée pas de sous-dossier : l'app vit à la racine.
2. Configurer les variables d'env dans .env.local et .env.example :
   NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY.
3. Clients Supabase :
   - lib/supabase/server.ts : client SSR (anon + cookies) via @supabase/ssr.
   - lib/supabase/admin.ts : client service-role, server-only (importe 'server-only'),
     ne jamais utiliser dans un composant client.
4. i18n maison dans lib/i18n.ts :
   - type Locale = 'ar' | 'fr' ; defaultLocale = 'fr'.
   - dict = { ar: {...}, fr: {...} } avec au moins les clés du header/landing.
   - getDir(locale): 'rtl' | 'ltr' ; helper t(locale, key).
   - Lecture/écriture de la locale via cookie 'locale'.
5. app/layout.tsx (server) : lit le cookie locale, pose <html lang={locale} dir={getDir}>,
   monte un LocaleProvider (client) + un header global avec le logo "Maktaba Livraison"
   et le composant LocaleToggle (AR/FR) qui change le cookie et fait router.refresh().
6. Hook client useT() (via LocaleProvider) pour les composants client.
7. Police lisible en arabe (next/font, ex. "Cairo" ou "IBM Plex Sans Arabic") + latin.
8. app/page.tsx provisoire : un titre + un paragraphe traduits (AR/FR) prouvant que la
   bascule de langue et le RTL fonctionnent. Mobile-first.

Critères d'acceptation :
- pnpm dev démarre sans erreur ; pnpm build passe.
- Le bouton AR/FR bascule la langue ET le sens (dir=rtl en arabe), texte traduit.
- Aucun texte en dur dans page.tsx (tout via i18n).

Termine par un commit : "phase 0: bootstrap, supabase clients, i18n + rtl toggle".
```

---

## Phase 1 — Base de données, RLS, Storage, seed villes

```
Lis CLAUDE.md et cahier_de_charge.md (sections "Modèle de données" et "Sécurité").

Objectif Phase 1 : créer le schéma Supabase, les policies RLS, le bucket Storage et le seed.

À faire :
1. Migration SQL dans supabase/migrations/ :
   - Table cities : id uuid pk default gen_random_uuid(), slug text unique,
     name_fr text not null, name_ar text not null, delivery_fee numeric(10,2) not null,
     active boolean not null default true, created_at timestamptz default now().
   - Table orders :
     id uuid pk default gen_random_uuid(),
     ref bigint generated always as identity,
     created_at timestamptz default now(), updated_at timestamptz default now(),
     customer_name text not null, phone text not null,
     city_id uuid not null references cities(id),
     delivery_fee numeric(10,2) not null,           -- snapshot
     address text not null, school_name text not null, school_level text not null,
     list_image_path text not null, notes text,
     supplies_amount numeric(10,2),                  -- nullable, saisi par l'admin
     total_amount numeric(10,2) generated always as (coalesce(supplies_amount,0) + delivery_fee) stored,
     status text not null default 'new'
       check (status in ('new','preparing','ready','delivered')).
   - Trigger pour mettre à jour updated_at sur orders.
2. RLS :
   - cities : enable RLS ; policy SELECT pour anon + authenticated where active = true.
   - orders : enable RLS ; policies SELECT et UPDATE pour authenticated uniquement.
     AUCUNE policy anon (les inserts publics passeront par la service-role en Phase 2).
3. Storage : créer le bucket privé "supply-lists" (public = false). Pas de policy anon.
   (L'upload et la lecture passeront par la service-role / URL signées.)
4. Seed dans supabase/seed.mjs :
   - Insère/upsert les 4 villes : Fès 15, Rabat 25, Témara 20, Casablanca 30
     (slugs: fes, rabat, temara, casablanca ; name_fr / name_ar corrects ; active=true).
   - Affiche un rappel en console : créer l'unique compte admin via le dashboard
     Supabase (Auth > Users) ou un script, et noter son email.
5. Documente dans CLAUDE.md (ou un README court) comment appliquer la migration et lancer le seed.

Critères d'acceptation :
- Migration appliquée sans erreur ; tables + RLS visibles dans Supabase.
- cities contient les 4 villes avec les bons tarifs.
- Bucket "supply-lists" existe et est privé.
- Insert direct en anon dans orders est refusé (RLS) ; select cities en anon fonctionne.

Termine par un commit : "phase 1: db schema, rls, storage, cities seed".
```

---

## Phase 2 — Formulaire de commande public + createOrder + upload

```
Lis CLAUDE.md et cahier_de_charge.md (sections 3, 4, "Sécurité").

Objectif Phase 2 : le parcours parent complet, du formulaire à la confirmation.

À faire :
1. app/page.tsx : formulaire de commande (mobile-first, bilingue) avec les champs :
   nom complet, téléphone, ville (select alimenté depuis cities actives, lues côté serveur),
   adresse, nom de l'école, niveau scolaire, upload photo de la liste (accept image/*,
   max ~8 Mo), notes (optionnel). Tous les libellés via i18n.
2. Récapitulatif live (composant client) : à la sélection de la ville, afficher
   "Frais de livraison = delivery_fee de la ville", "Prix des fournitures = à déterminer",
   "Total = à déterminer + frais". Le delivery_fee affiché vient des villes chargées,
   mais sera REcalculé côté serveur à la soumission (ne jamais faire confiance au client).
3. Validation client + zod. Format téléphone marocain souple (ex: 06/07 + 8 chiffres,
   tolérant aux espaces). Messages d'erreur traduits.
4. Server Action createOrder dans app/actions.ts :
   - 'use server' ; reçoit FormData (dont le fichier image).
   - Valide via zod. Recharge la ville par city_id avec le client service-role et
     RECALCULE delivery_fee côté serveur (ignore toute valeur venue du client).
   - Upload l'image dans le bucket privé supply-lists (chemin type
     `${cityId}/${crypto.randomUUID()}.${ext}`) via le client service-role.
   - Insère la commande (status='new', supplies_amount=null, delivery_fee recalculé,
     list_image_path = chemin uploadé) via la service-role.
   - Retourne { ok:true, ref } ou { ok:false, error:<clé-i18n> }.
   - En cas d'échec après upload, supprime l'image orpheline.
5. Sur succès : rediriger vers app/merci/page.tsx affichant le numéro de commande (ref),
   un message de remerciement et le rappel "paiement à la livraison (COD)". Bilingue.
6. États : loading (pendant l'envoi), erreur, succès. Désactiver le bouton pendant l'envoi.

Critères d'acceptation :
- Un parent peut soumettre une commande complète avec photo, en AR ou en FR, sur mobile.
- Les frais de livraison s'affichent automatiquement selon la ville.
- La commande est créée en base avec le bon delivery_fee (recalculé serveur) et l'image
  est bien dans le bucket privé.
- Page de confirmation avec numéro + rappel COD.
- Aucune écriture directe en base depuis le client ; service-role jamais exposée.

Termine par un commit : "phase 2: public order form + createOrder action + image upload".
```

---

## Phase 3 — Auth admin + liste des commandes

```
Lis CLAUDE.md et cahier_de_charge.md (section 5).

Objectif Phase 3 : connexion admin et tableau des commandes.

À faire :
1. app/admin/login/page.tsx : formulaire email + mot de passe (Supabase Auth,
   signInWithPassword via le client server). Bilingue. Redirige vers /admin si déjà connecté.
2. Server Action de login + logout (app/admin/login/actions.ts ou équivalent).
3. lib/auth/dal.ts : requireAdmin() — récupère la session via lib/supabase/server.ts ;
   si pas de session, redirect('/admin/login'). (Rappel MVP : tout user authentifié = admin.)
4. proxy.ts (middleware Next 16) : protège /admin/* (sauf /admin/login) en vérifiant la session.
5. app/admin/layout.tsx : appelle requireAdmin() ; rend un shell admin (header avec
   bouton déconnexion + LocaleToggle).
6. app/admin/page.tsx : liste des commandes (lues via le client server, RLS authenticated) :
   colonnes date, numéro (ref), nom client, ville (name selon locale), statut (libellé i18n),
   total (formaté MAD). Tri created_at desc. Filtre par statut (new/preparing/ready/delivered)
   + "tous". Chaque ligne est un lien vers /admin/orders/[id]. Mobile-first (cartes sur petit écran).

Critères d'acceptation :
- /admin/* inaccessible sans connexion (redirige vers /admin/login).
- Connexion avec le compte admin → accès à la liste ; déconnexion fonctionne.
- La liste affiche les commandes, triées récent→ancien, filtrables par statut.
- Libellés de statut et ville respectent la langue choisie.

Termine par un commit : "phase 3: admin auth + orders list".
```

---

## Phase 4 — Détail commande : statut, prix fournitures, photo

```
Lis CLAUDE.md et cahier_de_charge.md (sections 5 et 6).

Objectif Phase 4 : la page de gestion d'une commande par l'admin.

À faire :
1. app/admin/orders/[id]/page.tsx (protégée par le layout admin) : affiche tous les champs
   de la commande (client, téléphone cliquable tel:, ville, adresse, école, niveau, notes,
   dates, delivery_fee, supplies_amount, total, statut).
2. Photo de la liste : générer une URL signée (createSignedUrl, ex. 5 min) côté serveur via
   le client service-role à partir de list_image_path. Afficher un aperçu + un bouton
   "Télécharger / Voir la photo".
3. app/admin/orders/[id]/actions.ts (Server Actions, requireAdmin) :
   - setSuppliesAmount(id, amount) : valide (zod, >= 0), met à jour supplies_amount
     (le total est recalculé automatiquement par la colonne générée). revalidatePath.
   - setStatus(id, status) : valide que status ∈ {new,preparing,ready,delivered}, met à jour,
     revalidatePath. Empêcher les retours en arrière incohérents si simple (optionnel).
   - Retour { ok } | { ok:false, error:<clé-i18n> }.
4. UI : champ "prix des fournitures" éditable + enregistrer ; sélecteur/boutons de statut
   (libellés i18n) ; feedback succès/erreur. Mobile-first.
5. Rappeler à l'écran le workflow : à "ready", l'admin contacte le livreur manuellement (COD).

Critères d'acceptation :
- L'admin ouvre une commande et voit tout le détail + la photo (URL signée).
- Il peut télécharger/voir la photo de la liste.
- Il saisit le prix des fournitures → le total se met à jour.
- Il fait avancer le statut new → preparing → ready → delivered ; ça persiste et la liste reflète le changement.

Termine par un commit : "phase 4: admin order detail, status workflow, supplies pricing, image download".
```

---

## Phase 5 — Polish, mobile, préparation au lancement (Fès)

```
Lis CLAUDE.md et cahier_de_charge.md (sections 8 et 11).

Objectif Phase 5 : finitions, robustesse, prêt à lancer sur Fès.

À faire :
1. Mobile-first : revérifier tous les écrans < 400px (formulaire, confirmation, login,
   liste admin, détail). RTL impeccable en arabe (propriétés logiques, alignements, icônes).
2. États vides / chargement / erreur partout (liste vide, image manquante, échec réseau).
3. Messages de validation complets et traduits (AR/FR) sur tous les formulaires.
4. SEO/UX de base : <title>, meta description bilingue, favicon, og basique, lang correct.
5. Restriction lancement Fès : s'assurer qu'on peut n'activer que Fès (active=false sur les
   autres villes) sans casser l'UI ; documenter la manip.
6. Helper de formatage montants (MAD) et dates selon la locale (lib/format.ts) appliqué partout.
7. Accessibilité de base : labels liés aux champs, focus visibles, contrastes.
8. README / section déploiement : étapes Vercel (env vars) + Supabase (migration, seed,
   création du compte admin, bucket). Checklist des critères d'acceptation du §11 cochée.
9. Passe de QA finale : dérouler le workflow complet (commande parent → admin fixe prix →
   statuts jusqu'à "Livrée") en AR puis en FR.

Critères d'acceptation :
- Tous les critères du §11 du cahier de charge sont cochés.
- pnpm build passe ; aucun texte en dur ; RTL correct.
- Parcours complet testé en AR et en FR sur mobile.
- Documentation de déploiement présente et suivie.

Termine par un commit : "phase 5: polish, mobile-first, launch prep".
```

---

## Évolutions post-MVP (mémo, hors périmètre)

- Notifications SMS automatiques (commande reçue / prête / livrée).
- Comptes parents + historique de commandes.
- Gestion des villes/tarifs depuis l'admin (CRUD) + ajout de nouvelles villes (scale Maroc).
- Intégration de la société de livraison (au lieu du manuel).
- Paiement en ligne (CMI / Stripe).
- Liste scolaire structurée (au lieu d'une simple photo) + catalogue prix.
- Multi-librairies (rejoint l'architecture multi-tenant de Maktaba POS).
