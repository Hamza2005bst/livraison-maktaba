# Maktaba Livraison

Plateforme e-commerce MVP pour la commande de fournitures scolaires au Maroc.
Les parents commandent en ligne, une librairie prépare, un livreur livre (COD).

## Stack

- Next.js 16 (App Router, Turbopack) + TypeScript
- Tailwind CSS 4
- Supabase (Postgres, Auth, Storage)
- pnpm

## Déploiement

### 1. Supabase

1. Créer un projet sur [supabase.com](https://supabase.com)
2. Dans l'éditeur SQL, exécuter `supabase/migrations/00001_schema.sql`
3. Copier les clés (Project Settings > API) :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Seed des villes :
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node supabase/seed.mjs
   ```
5. Créer le compte admin : Authentication > Users > Invite User

### 2. Vercel

1. Importer le repo sur [vercel.com](https://vercel.com)
2. Ajouter les 3 variables d'environnement
3. Déployer

### 3. Lancement Fès uniquement

Pour restreindre à Fès : dans Supabase, mettre `active = false` sur les villes
Rabat, Témara et Casablanca. Seule Fès apparaîtra dans le formulaire.

## Développement local

```bash
pnpm install
cp .env.example .env.local
# Remplir les clés Supabase dans .env.local
pnpm dev
```

## Bilingue

Le site supporte **arabe (RTL)** et **français (LTR)**. Bouton de bascule dans le header.
Tous les textes sont dans `lib/i18n.ts`.
