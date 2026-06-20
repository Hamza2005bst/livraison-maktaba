# Cahier de charge — Maktaba Livraison (MVP)

> Plateforme e-commerce simple permettant aux **parents** de commander les
> **fournitures scolaires** de leurs enfants en ligne. Une **librairie partenaire
> unique** prépare la commande ; une **société de livraison** livre à domicile.
> Lancement : **Fès uniquement**, puis scale progressif au Maroc.

---

## 1. Vision & périmètre du MVP

- **Côté parent (public, sans compte)** : remplir un formulaire de commande, joindre
  une photo de la liste scolaire, voir les frais de livraison, confirmer en
  **paiement à la livraison (COD)**.
- **Côté librairie (admin, avec compte)** : consulter les commandes, voir le détail,
  télécharger la photo de la liste, fixer le prix des fournitures, faire avancer le
  statut de la commande.
- **Société de livraison** : **hors application au MVP** — transmission manuelle par
  l'admin (téléphone / message). Le statut « Prête pour livraison » est le signal.

Hors périmètre MVP : paiement en ligne, comptes parents, suivi temps réel du
livreur, multi-librairies, notifications SMS automatiques.

---

## 2. Bilingue (exigence forte)

- **Arabe (RTL)** et **Français (LTR)**.
- Bouton de bascule **AR / FR** visible en permanence (header).
- Tous les textes passent par un système **i18n** (dictionnaires) — aucun texte en dur.
- Le sens d'écriture (`dir=rtl` / `dir=ltr`) et `lang` suivent la langue choisie.

---

## 3. Formulaire de commande (parent)

Champs :

| Champ | Type | Obligatoire |
|---|---|---|
| Nom complet | texte | oui |
| Numéro de téléphone | texte (format MA) | oui |
| Ville | liste : Fès, Rabat, Témara, Casablanca | oui |
| Adresse complète / localisation | texte long | oui |
| Nom de l'école | texte | oui |
| Niveau scolaire | texte (ou liste) | oui |
| Photo de la liste scolaire | image (jpg/png/heic, max ~8 Mo) | oui |
| Notes supplémentaires | texte long | non |

À la sélection de la ville, affichage **immédiat** du récapitulatif (voir §4).
À la soumission : confirmation avec un **numéro de commande** + rappel COD.

---

## 4. Frais de livraison & récapitulatif

Frais par ville (configurables) :

| Ville | Frais |
|---|---|
| Fès | 15 MAD |
| Rabat | 25 MAD |
| Témara | 20 MAD |
| Casablanca | 30 MAD |

Récapitulatif affiché côté parent :

- **Prix des fournitures** : *à déterminer* après vérification de la liste par la
  librairie (voir hypothèse §8).
- **Frais de livraison** : calculés automatiquement selon la ville.
- **Total** : *à déterminer* (fournitures) + frais de livraison.

> Le `delivery_fee` est **figé (snapshot)** sur la commande au moment de l'envoi :
> si le tarif d'une ville change plus tard, les anciennes commandes gardent leur
> tarif d'origine.

---

## 5. Panneau d'administration (librairie)

Accès protégé par authentification (un seul compte admin au MVP).

- **Liste des commandes** : date, nom client, ville, statut, total ; tri récent → ancien ; filtre par statut.
- **Détail d'une commande** : tous les champs + photo de la liste.
- **Télécharger / voir la photo** de la liste scolaire.
- **Fixer le prix des fournitures** (`supplies_amount`) après lecture de la liste → recalcul automatique du total.
- **Changer le statut** :
  1. Nouvelle commande (`new`)
  2. En préparation (`preparing`)
  3. Prête pour livraison (`ready`)
  4. Livrée (`delivered`)

---

## 6. Workflow

1. Le parent envoie la commande → statut **Nouvelle commande**.
2. La librairie (admin) voit la commande, lit la liste, fixe le prix → **En préparation**.
3. Commande préparée → **Prête pour livraison** (l'admin contacte le livreur **manuellement**).
4. Livraison effectuée (paiement cash encaissé) → **Livrée**.

---

## 7. Paiement

- **Paiement à la livraison (Cash on Delivery)** uniquement.
- Aucun paiement en ligne dans cette version.

---

## 8. Décisions techniques & hypothèses (À VALIDER par Hamza)

Ces points ne sont pas explicites dans la demande initiale ; choix par défaut pris
pour avancer, modifiables en une ligne :

1. **Prix des fournitures inconnu à la commande.** Comme le parent envoie une *photo*
   de la liste, le prix réel n'est connu qu'après lecture par la librairie. Donc :
   côté parent, le prix fournitures est affiché « **à déterminer** » ; l'admin saisit
   `supplies_amount` plus tard → le total se calcule. *(Alternative possible : un acompte
   forfaitaire estimé. À confirmer.)*
2. **Stack = Next.js 16 + Supabase** (identique à ton expertise actuelle). Détails en §9.
3. **Sécurité des insertions publiques** : le formulaire parent n'écrit **pas**
   directement en base. Une **Server Action côté serveur** (clé service-role) valide,
   recalcule les frais, upload l'image et insère la commande. La base n'est jamais
   exposée au public → pas de policy `anon` en écriture. (Voir §10.)
4. **Admin = utilisateur unique** : tout utilisateur authentifié Supabase = admin.
   On ne crée qu'**un seul** compte. (Table `admins` = évolution future.)
5. **Langue par défaut = Français** (langue des specs), bascule AR en un clic.
   *(Si tu préfères AR par défaut pour les parents marocains, c'est une constante.)*
6. **Niveau scolaire = champ texte libre** au MVP (liste déroulante = évolution).
7. **Villes en base** (`cities`) plutôt qu'en dur, pour scaler facilement ; lancement
   Fès = activer/désactiver via le flag `active`.

---

## 9. Stack technique (verrouillée)

- **Next.js 16** (App Router, Turbopack) + **TypeScript**
- **Tailwind CSS 4** (mobile-first, propriétés logiques pour le RTL)
- **Supabase** : Postgres + Storage (photos) + Auth (admin)
- **pnpm**
- **i18n maison** : `lib/i18n.ts` (dictionnaires `ar` / `fr`), cookie de locale + toggle
- **Server Actions** + **zod** pour les mutations/validation
- Composants UI maison légers (`components/ui`), pas de librairie de composants
- **Déploiement** : Vercel (app) + Supabase cloud (DB/Storage/Auth)

---

## 10. Modèle de données (résumé)

**Table `cities`** — lecture publique (RLS select pour tous, `active = true`)
- `id` uuid PK, `slug` (fes/rabat/temara/casablanca), `name_fr`, `name_ar`,
  `delivery_fee` numeric, `active` bool, `created_at`.

**Table `orders`** — RLS : seul l'admin (authenticated) peut `select`/`update` ;
les insertions passent par la Server Action service-role (bypass RLS).
- `id` uuid PK, `ref` (identité bigint, numéro lisible), `created_at`, `updated_at`
- `customer_name`, `phone`, `city_id` (FK cities), `delivery_fee` (snapshot),
  `address`, `school_name`, `school_level`, `list_image_path`, `notes` (nullable)
- `supplies_amount` numeric **nullable** (saisi par l'admin)
- `total_amount` = colonne générée `coalesce(supplies_amount,0) + delivery_fee`
- `status` : `new` | `preparing` | `ready` | `delivered` (check, défaut `new`)

**Storage bucket `supply-lists`** — **privé**. Upload via Server Action (service-role).
Admin lit via **URL signée** (générée côté serveur). Aucune policy `anon`.

---

## 11. Critères d'acceptation (MVP « done »)

- [ ] Un parent peut envoyer une commande complète (avec photo) en arabe **ou** en français, sur mobile.
- [ ] Les frais de livraison s'affichent automatiquement selon la ville.
- [ ] Le parent reçoit un numéro de commande + rappel « paiement à la livraison ».
- [ ] L'admin se connecte, voit la liste des commandes et les filtre par statut.
- [ ] L'admin ouvre une commande, télécharge la photo, saisit le prix fournitures, fait avancer le statut.
- [ ] La bascule AR/FR fonctionne partout, RTL correct en arabe.
- [ ] Tout est lisible et utilisable sur mobile.
- [ ] Lancement restreignable à Fès (gestion `active` des villes).
