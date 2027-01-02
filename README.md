# HADIKA — Site vitrine & catalogue (V1)

Plateforme web officielle de **HADIKA** présentant la marque **Al Makhtar** (et ses futures marques), un catalogue de produits administrable et une prise de commande directe via **WhatsApp**.

- **Cahier des charges :** `Cahier_des_charges_HADIKA_V1.pdf`
- **Plan & suivi :** [`PLAN.md`](./PLAN.md)
- **Grille de recette :** [`RECETTE.md`](./RECETTE.md)

---

## Stack technique

- **Next.js 15 (App Router) + TypeScript**
- **Tailwind CSS v4** (palette officielle HADIKA : `#075B39`, `#9BBE42`, `#E7C85A`, `#F8F5E9`, `#FFFFFF`)
- **Supabase** (PostgreSQL + RLS, Auth, Storage)
- **Zod** (validation serveur) & **Lucide React** (icônes)
- **Vercel** (hébergement cible avec HTTPS automatique)

---

## Prérequis

- Node.js `>= 20`
- npm `>= 10`
- Un compte [GitHub](https://github.com/)
- Un projet [Supabase](https://supabase.com/)
- Un compte [Vercel](https://vercel.com/)

---

## Installation en local

1. Installer les dépendances :
   ```powershell
   npm install
   ```
2. Copier le modèle de variables d'environnement :
   ```powershell
   Copy-Item .env.example .env.local
   ```
3. Renseigner vos variables dans `.env.local` (*Supabase Dashboard → Project Settings → API*) :
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=votre-cle-anon-publique
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
   > **Sécurité :** ne commitez jamais `.env.local` et ne préfixez jamais une clé secrète (`SERVICE_ROLE_KEY`) par `NEXT_PUBLIC_`.
4. Vérifier et lancer :
   ```powershell
   npm run lint
   npm run build
   npm run dev
   ```
5. Ouvrir [http://localhost:3000](http://localhost:3000).

---

## Initialisation de Supabase

1. Dans **Supabase Dashboard → SQL Editor**, exécuter les scripts **dans l'ordre exact** :
   1. `supabase/migrations/0001_initial_schema.sql` (6 tables, contraintes, index, triggers `updated_at`)
   2. `supabase/migrations/0002_rls_policies.sql` (`is_admin()` et politiques RLS sur les 6 tables)
   3. `supabase/migrations/0003_storage_bucket.sql` (bucket public `product-images`, 5 Mo max, JPEG/PNG/WebP, écriture admin uniquement)
   4. `supabase/seed.sql` (catégorie `Infusions`, produits *Infusion Quinquiliba* et *Infusion Café*, textes provisoires et paramètres publics)
2. Dans **Authentication → Providers / Settings**, **désactiver les inscriptions publiques** (*Allow new users to sign up* = off).
3. Dans **Authentication → Users → Add user**, créer manuellement le premier compte administrateur (`agnealhousseynou@gmail.com`) avec un mot de passe fort.
4. Dans **SQL Editor**, décommenter et exécuter le bloc final de `supabase/seed.sql` pour relier `mademba` à `public.admin_users`.

---

## Guide rapide d'administration (`/admin`)

- **Connexion :** ouvrir `/admin/login` (aucune inscription publique).
- **Tableau de bord (`/admin`) :** vue d'ensemble du catalogue et produits récemment modifiés.
- **Catégories (`/admin/categories`) :** créer, modifier, réordonner (`↑`/`↓`), activer/désactiver (avec avertissement si des produits publiés y sont rattachés) ou supprimer (bloqué tant que des produits y sont rattachés).
- **Produits (`/admin/produits`) :** créer, éditer (marque, catégorie, prix en FCFA ou vide = *Prix à confirmer / sur demande*, format, disponibilité `available` / `out_of_stock` / `coming_soon`, produit phare), publier/dépublier, archiver/restaurer ou supprimer définitivement.
- **Photos produits (`/admin/produits/[id]`) :** téléverser JPEG/PNG/WebP (5 Mo max), définir le texte alternatif SEO/accessibilité, changer l'ordre d'affichage (la 1re photo est l'image principale du catalogue) et supprimer.
- **Contenus & Contact (`/admin/contenus`) :** modifier tous les textes du site (Accueil, Valeurs, Catalogue, À propos, Contact, Pied de page) et tous les paramètres (nom, marque, devise, téléphone, WhatsApp, email, TikTok, Instagram, horaires, adresse, zones de livraison).
- **Images statiques provisoires :** remplacez simplement les fichiers ci-dessous en conservant les mêmes noms :
  - `public/images/logo.png` — logo officiel HADIKA
  - `public/images/product-placeholder.png` — image par défaut lorsqu'un produit n'a pas encore de photo

---

## Déploiement (GitHub + Vercel + Supabase)

1. **Publier le code sur GitHub** (sans `.env.local` ni `node_modules` — déjà exclus par `.gitignore`) :
   ```powershell
   git init
   git add .
   git commit -m "HADIKA V1"
   git branch -M main
   git remote add origin https://github.com/<votre-compte>/<votre-depot>.git
   git push -u origin main
   ```
2. **Créer le projet sur Vercel** :
   - Importer le dépôt GitHub (`Framework Preset : Next.js`, aucun `vercel.json` requis).
   - Ajouter les variables d'environnement (`Production` & `Preview`) :
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `NEXT_PUBLIC_SITE_URL` *(URL finale `https://votre-domaine.tld`)*
   - Lancer **Deploy**.
3. **Configurer le domaine et HTTPS** :
   - Dans *Vercel → Settings → Domains*, ajouter votre domaine et suivre les enregistrements DNS. HTTPS est activé automatiquement.
   - Dans *Supabase → Authentication → URL Configuration*, définir **Site URL** sur `https://votre-domaine.tld`.
4. **Exécuter la recette finale** : parcourir [`RECETTE.md`](./RECETTE.md) sur l'URL de production.

---

## Sauvegardes & restauration

- **Plan gratuit Supabase :** les projets inactifs peuvent être mis en pause après 7 jours et ne disposent pas de sauvegardes quotidiennes automatiques. Effectuez régulièrement un export SQL (via `pg_dump` ou Supabase CLI : `supabase db dump`) ainsi qu'une copie des fichiers du bucket `product-images`.
- **Plan Pro Supabase (recommandé en production active) :** inclut des sauvegardes automatiques quotidiennes et évite la mise en pause automatique.
- Conservez toujours les migrations SQL (`supabase/migrations/`) et le code source versionnés sur GitHub.

---

## Scripts utiles

- `npm run dev` — serveur de développement local
- `npm run lint` — analyse statique ESLint
- `npm run build` — compilation de production Next.js
- `npm run start` — démarrage de la version compilée

---

## Avancement

- [x] Étape 0 — Cadrage et validation de `PLAN.md`
- [x] Étape 1 — Socle technique (Next.js, TypeScript, Tailwind CSS, placeholders, helpers)
- [x] Étape 2 — Base de données Supabase, schéma SQL, RLS, Storage et clients
- [x] Étape 3 — Site public MVP : accueil, catalogue, fiche produit et WhatsApp
- [x] Étape 4 — Authentification et administration (produits, catégories, photos)
- [x] Étape 5 — Pages institutionnelles, Contact et gestion des contenus (`/admin/contenus`)
- [x] Étape 6 — SEO, accessibilité, performance et sécurité
- [x] Étape 7 — Grille de recette (`RECETTE.md`) et documentation de déploiement (`README.md`)
