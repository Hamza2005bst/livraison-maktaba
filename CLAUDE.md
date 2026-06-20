# CLAUDE.md — Maktaba Livraison

> Brief projet chargé dans **chaque** session Claude Code (Sonnet = exécutant).
> Lis-le en entier avant de coder. La spec complète est dans `cahier_de_charge.md`.
> Le plan de build phase par phase est dans `execution_prompts.md`.

## C'est quoi

E-commerce simple (MVP) pour le Maroc : des **parents** commandent en ligne les
**fournitures scolaires** de leurs enfants. Une **librairie partenaire unique**
prépare ; une **société de livraison** livre (transmission manuelle au MVP).
Paiement **à la livraison (COD)**. Lancement **Fès**, puis scale Maroc.

Deux surfaces :
- **Public (parent, sans compte)** : formulaire de commande + photo de la liste + récap frais.
- **Admin (librairie, 1 compte)** : liste commandes, détail, photo, prix fournitures, statut.

## Stack (ne pas dévier sans accord)

- **Next.js 16** (App Router, Turbopack) + **TypeScript**
- **Tailwind CSS 4** — mobile-first, propriétés logiques (`ms-`, `me-`, `text-start`…) pour le RTL
- **Supabase** : Postgres + Storage + Auth (admin)
- **pnpm** · **zod** · **Server Actions** pour toutes les mutations
- i18n **maison** (`lib/i18n.ts`), pas de next-intl. Composants UI maison (`components/ui`), pas de shadcn.
- Déploiement : Vercel + Supabase cloud.

## Bilingue AR/FR (exigence forte)

- Locales : `ar` (RTL) et `fr` (LTR). Défaut : `fr`.
- **Aucun texte en dur** : tout passe par `lib/i18n.ts` (`dict.ar` / `dict.fr`).
- Locale stockée en **cookie** `locale`. Le **root layout (server)** lit le cookie
  et pose `<html lang dir>`. Bouton bascule **AR/FR** dans le header (set cookie + `router.refresh()`).
- Composants serveur : lisent le cookie + `dict`. Composants client : `LocaleProvider` + hook `useT()`.

## Sécurité & accès données (important)

- **Le public n'écrit JAMAIS directement en base.** La soumission de commande passe
  par une **Server Action** utilisant la clé **service-role** (serveur uniquement) :
  elle valide (zod), **recalcule `delivery_fee` côté serveur** depuis la ville, upload
  la photo dans le bucket privé, insère la commande (`status='new'`, `supplies_amount=null`).
- **RLS** : `orders` → seul l'`authenticated` (admin) peut `select`/`update` ; aucune
  policy `anon`. `cities` → `select` public si `active=true`.
- **Storage** bucket `supply-lists` **privé** : upload via service-role, lecture admin
  via **URL signée** générée côté serveur. Pas d'accès anon.
- **Admin** : tout utilisateur authentifié Supabase = admin (un seul compte créé).
  `/admin/*` protégé dans `proxy.ts` (middleware Next 16).
- Ne **jamais** exposer `SUPABASE_SERVICE_ROLE_KEY` au client (pas de `NEXT_PUBLIC_`).

## Clients Supabase

- `lib/supabase/server.ts` — client SSR (anon, cookies) pour la session admin.
- `lib/supabase/admin.ts` — client **service-role**, server-only, pour : insert commande
  publique, upload image, URL signées. Ne jamais importer dans un composant client.
- Env : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.

## Modèle de données

**`cities`** : `id` uuid PK · `slug` (fes/rabat/temara/casablanca) · `name_fr` · `name_ar`
· `delivery_fee` numeric · `active` bool · `created_at`.
Seed : Fès 15, Rabat 25, Témara 20, Casablanca 30.

**`orders`** : `id` uuid PK · `ref` bigint identity (numéro lisible) · `created_at` ·
`updated_at` · `customer_name` · `phone` · `city_id` (FK) · `delivery_fee` (snapshot) ·
`address` · `school_name` · `school_level` · `list_image_path` · `notes` (null) ·
`supplies_amount` numeric **null** · `total_amount` = colonne générée
`coalesce(supplies_amount,0)+delivery_fee` · `status` (`new`|`preparing`|`ready`|`delivered`,
check, défaut `new`).

**Storage** `supply-lists` (privé).

## Statuts (workflow)

`new` → `preparing` → `ready` → `delivered`. Libellés AR/FR via i18n. Transmission au
livreur = manuelle (le statut `ready` est le signal). COD : pas de paiement en ligne.

## Conventions de code

- Mutations = **Server Actions** dans `app/<area>/actions.ts`, retour
  `{ ok: true, ... } | { ok: false, error: <clé-i18n> }`. Valider avec **zod**.
- Auth admin via `requireAdmin()` (DAL dans `lib/auth/`), redirige vers `/admin/login` sinon.
- Après mutation admin : `revalidatePath(...)` sur la route concernée.
- Montants en MAD, numeric(10,2), formatés via un helper i18n.
- Mobile-first : tester < 400px d'abord.

## Structure cible (indicative)

```
app/
  layout.tsx                # <html lang dir>, LocaleProvider, header + toggle
  page.tsx                  # formulaire de commande (public)
  actions.ts                # createOrder (service-role)
  merci/page.tsx            # confirmation + numéro + COD
  admin/
    login/page.tsx
    layout.tsx              # requireAdmin()
    page.tsx                # liste commandes + filtres
    orders/[id]/page.tsx    # détail
    orders/[id]/actions.ts  # setStatus, setSuppliesAmount, signedImageUrl
lib/
  i18n.ts                   # dict ar/fr, Locale, getDir, defaultLocale
  supabase/server.ts
  supabase/admin.ts
  auth/dal.ts               # requireAdmin
  format.ts                 # montants, dates
components/
  ui/                       # boutons, champs, modal légers
  LocaleToggle.tsx
proxy.ts                    # protège /admin/*
supabase/
  migrations/*.sql
  seed.mjs                  # villes + (rappel) créer l'admin
```

## Handoff / commits

- Une **phase = un commit** : `phase N: <résumé court>`.
- Le commit initial des docs (ce fichier, la spec, les prompts) = `phase -1: spec, brief, prompts`.
- Chaque prompt de `execution_prompts.md` est **autonome** (session Sonnet à froid) :
  il nomme les fichiers, le schéma, les actions et les critères d'acceptation.
```
