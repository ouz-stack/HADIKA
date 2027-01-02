# PLAN.md — Projet HADIKA (V1)

> **Statut global :** Développement V1 terminé (`Étapes 0 à 7` livrées) — prêt pour tests locaux (`RECETTE.md`) et déploiement Vercel + Supabase  
> **Référence :** `Cahier_des_charges_HADIKA_V1.pdf` (Version 1.0 — 29 décembre 2026)  
> **Règle de travail :** Une étape à la fois, arrêt pour test et validation entre chaque étape. Aucune fonctionnalité hors périmètre ajoutée sans accord explicite.

---

## 1. Résumé de l'application

### 1.1 Objectif
Concevoir et développer un **site web vitrine en français, responsive**, avec **catalogue de produits administrable** et **redirection de commande vers WhatsApp** pour **HADIKA**, entreprise engagée dans la valorisation des ressources locales (tradition, innovation et bien-être), mettant en avant sa marque commerciale **Al Makhtar** (tout en pouvant accueillir d'autres marques).

**Objectifs spécifiques :**
- Présenter HADIKA, son activité, sa mission, sa vision et ses valeurs.
- Mettre en valeur la marque **Al Makhtar** et ses produits (références initiales : *infusion Quinquiliba* et *infusion Café* ; les autres références seront ajoutées dans Supabase).
- Offrir un catalogue consultable sur mobile, tablette et ordinateur.
- Afficher des fiches produits détaillées (photos, description, format et prix en FCFA ou mention *« Prix à confirmer / sur demande »*, disponibilité).
- Faciliter la demande de commande (ou de réassort pour les produits indisponibles) via **WhatsApp** (`https://wa.me/221761428086?text=...`).
- Fournir un **espace administrateur privé et sécurisé** pour gérer produits, catégories, images et l'ensemble des contenus/paramètres.
- Assurer un **référencement naturel (SEO)** technique de base, une bonne performance et un niveau de sécurité solide.

### 1.2 Utilisateurs et droits d'accès

| Profil | Droits et actions (V1) |
| --- | --- |
| **Visiteur** | Consulter les pages publiques, parcourir le catalogue, rechercher/filtrer un produit, ouvrir une fiche produit, cliquer vers WhatsApp et contacter l'entreprise. Aucun compte client, aucune collecte de données personnelles. |
| **Administrateur** | Se connecter à l'espace privé (sans inscription publique), créer/modifier/publier/dépublier/archiver/supprimer les produits, gérer les catégories, images et tous les contenus/paramètres. *Premier administrateur : `mademba` (`agnealhousseynou@gmail.com`), rôle unique en V1.* |
| **Développeur / mainteneur** | Déployer, maintenir, corriger les anomalies et gérer les accès techniques selon autorisation. |

### 1.3 Fonctionnalités

#### Incluses dans la V1
- **Site public responsive en français :**
  - **Accueil** : présentation de HADIKA, mise en avant d'Al Makhtar, produits phares, valeurs et appels à l'action.
  - **À propos** : histoire, mission, vision et engagements.
  - **Catalogue** : produits publiés (image principale, nom, marque, courte description, disponibilité), recherche par nom et filtre par catégorie. Produits indisponibles affichés avec badge « Indisponible » et bouton WhatsApp adapté (demande de réassort).
  - **Détail produit** : galerie de photos optimisées, nom, marque, description, format, prix en **FCFA** (ou *« Prix à confirmer / sur demande »* si `null`), disponibilité (`available`, `out_of_stock`, `coming_soon`), bouton « Commander sur WhatsApp » (ou demande de réassort / info disponibilité) avec message prérempli.
  - **Contact** : coordonnées et liens directs uniquement (sans formulaire ni collecte de données personnelles) : téléphone (`+221 76 142 80 86`), email (`hadikatrans@gmail.com`), WhatsApp direct, TikTok (`@hadikatrans`), Instagram (`@hadikatrans`), horaires et adresse/zone de livraison configurables.
- **Espace administrateur sécurisé (`/admin`) :**
  - Connexion réservée (aucune création de compte publique).
  - Dashboard (vue d'ensemble et accès aux modules).
  - Gestion des produits (CRUD, marque, publier/dépublier, produit phare, archivage optionnel / suppression définitive avec confirmation, prix en FCFA et format facultatifs, 3 statuts de disponibilité, galerie d'images).
  - Gestion des catégories (CRUD, ordre d'affichage, activation/désactivation avec **avertissement** si des produits publiés y sont rattachés).
  - Gestion des contenus et paramètres (`/admin/contenus`) : modification de **tous** les textes institutionnels et paramètres de contact.
  - Validation des données côté serveur et contrôle des permissions.
- **Transverse :** SEO technique de base (titres uniques, méta-descriptions, URLs lisibles, `sitemap.xml`, `robots.txt`, données structurées), accessibilité, performance (images optimisées, lazy loading), sécurité (HTTPS, RLS Supabase, validation serveur, secrets en variables d'environnement), tests de recette.

#### Explicitement hors périmètre (V1)
- Paiement en ligne intégré (Wave, Orange Money, carte bancaire).
- Panier e-commerce avec encaissement et calcul automatique du paiement.
- Formulaire de contact collectant des données personnelles.
- Enregistrement automatique des demandes WhatsApp dans le tableau de bord.
- Gestion logistique avancée et suivi de livraison en temps réel.
- Application mobile native.
- Programme de fidélité et comptes clients.
- Blog avancé ou système de publication complexe.

### 1.4 Identité visuelle (validée)

| Usage indicatif | Couleur | Code |
| --- | --- | --- |
| Navigation, titres, boutons principaux | Vert profond | `#075B39` |
| Accents et éléments secondaires | Vert naturel | `#9BBE42` |
| Détails et touches de mise en valeur | Doré | `#E7C85A` |
| Fonds et zones de respiration | Crème | `#F8F5E9` |
| Surfaces et contraste | Blanc | `#FFFFFF` |

---

## 2. Décisions validées (réponses aux questions du cadrage)

| Sujet | Décision retenue |
| --- | --- |
| **Document de référence** | `Cahier_des_charges_HADIKA_V1.pdf` |
| **WhatsApp** | Lien direct `https://wa.me/221761428086?text=...` (numéro `+221 76 142 80 86`, message de base incluant « Bonjour »). |
| **Page Contact** | Coordonnées et liens directs uniquement, sans formulaire ni collecte de données personnelles. |
| **Produits indisponibles** | **Option B** : visibles dans le catalogue avec badge « Indisponible » et bouton WhatsApp modifié (ex. demander la date de réassort). |
| **Devise & prix/format vides** | Tous les prix sont en **FCFA**. Si `price` est `null`, afficher *« Prix à confirmer / sur demande »*. |
| **Référence produit (SKU)** | Non retenue (pas de champ `reference`). |
| **Marques multiples** | Anticipé via un champ `brand` sur `products` (valeur par défaut : `Al Makhtar`). |
| **Produits phares & ordre catégories** | Ajout de `is_featured` (`products`) et `display_order` (`categories`). |
| **Statuts `availability_status`** | Tous les statuts : `available` (Disponible), `out_of_stock` (Indisponible), `coming_soon` (Bientôt disponible). |
| **Suppression / archivage** | Archivage optionnel (`archived_at` nullable) + suppression définitive après confirmation. **Avertissement** lors de la désactivation d'une catégorie contenant des produits publiés. |
| **Autres produits** | Ajoutés ultérieurement par le client dans Supabase. |
| **Logo & photos produits** | Noms de fichiers placeholders (ex. `/images/logo.png`, `/images/product-placeholder.png`) à remplacer ultérieurement dans le code ou via Supabase Storage. |
| **Palette de couleurs** | Palette section 8 validée (`#075B39`, `#9BBE42`, `#E7C85A`, `#F8F5E9`, `#FFFFFF`). |
| **Textes officiels** | Textes provisoires neutres (sans allégation médicale/santé non justifiée), modifiables ensuite via `/admin/contenus` ou dans le code. |
| **Périmètre `/admin/contenus`** | L'administrateur peut modifier **tous** les textes institutionnels et paramètres de contact/réseaux/horaires. |
| **Premier administrateur** | `mademba` — `agnealhousseynou@gmail.com` (compte créé manuellement dans Supabase Auth, aucun mot de passe dans le code). |
| **Hébergement** | **Vercel + Supabase**. |

*(Note restante non bloquante : les horaires « Du Lundi au Vendredi 24h/24 » seront préremplis tels quels dans `site_settings` et librement modifiables par l'administrateur dans `/admin/contenus`.)*

---

## 3. Stack technique retenue

| Composant | Technologie retenue | Justification |
| --- | --- | --- |
| **Framework web full-stack** | **Next.js (App Router) + TypeScript** | Recommandé dans le CDC. Rendu serveur (SSR/ISR) pour le SEO, interface admin et Server Actions typées. |
| **Styles / UI** | **Tailwind CSS** | Recommandé dans le CDC. Responsive rapide et tokens de thème HADIKA centralisés. |
| **Base de données** | **Supabase PostgreSQL** | Recommandé dans le CDC. Base relationnelle avec **Row Level Security (RLS)**. |
| **Authentification** | **Supabase Auth** | Recommandé dans le CDC. Sessions sécurisées, mots de passe hachés, inscription publique désactivée. |
| **Stockage médias** | **Supabase Storage** | Recommandé dans le CDC. Bucket dédié aux photos produits, écriture réservée aux admins. |
| **Versionnement** | **Git + GitHub** | Recommandé dans le CDC. |
| **Hébergement** | **Vercel** | Recommandé dans le CDC. HTTPS automatique, déploiement continu depuis GitHub. |

**Bibliothèques techniques minimales :** `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `lucide-react`, `next/image`.

**Variables d'environnement (`.env.local`, non versionné ; modèle dans `.env.example`) :**
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL`
- *(Optionnel serveur uniquement, jamais `NEXT_PUBLIC_`)* `SUPABASE_SERVICE_ROLE_KEY`

---

## 4. Architecture, modèle de données et arborescence

### 4.1 Architecture globale

```mermaid
flowchart LR
    subgraph Client["Navigateur (Mobile / Tablette / Desktop)"]
        V["Visiteur"]
        A["Administrateur"]
    end

    subgraph Next["Application Next.js (App Router — Vercel)"]
        Pub["Pages publiques SSR/ISR\nAccueil, À propos, Catalogue,\nFiche produit, Contact"]
        Adm["Interface Admin /admin\n(protégée côté serveur)"]
        SA["Server Actions\n(validation Zod + contrôle auth)"]
    end

    subgraph Supa["Supabase"]
        Auth["Supabase Auth\n(sans inscription publique)"]
        DB[("PostgreSQL + RLS")]
        Stor["Supabase Storage\n(bucket product-images)"]
    end

    WA["WhatsApp\nhttps://wa.me/221761428086?text=..."]

    V --> Pub
    Pub -->|"Lecture publique (RLS)"| DB
    Pub -->|"Images publiques"| Stor
    V -->|"Bouton Commander / Réassort"| WA

    A --> Adm
    Adm --> SA
    SA --> Auth
    SA -->|"Écriture admin (RLS is_admin())"| DB
    SA -->|"Upload / suppression admin"| Stor
```

### 4.2 Modèle de données validé

```mermaid
erDiagram
    CATEGORIES ||--o{ PRODUCTS : "contient"
    PRODUCTS ||--o{ PRODUCT_IMAGES : "possède"

    CATEGORIES {
        uuid id PK
        text name
        text slug UK
        text description
        boolean is_active
        int display_order
        timestamptz created_at
    }

    PRODUCTS {
        uuid id PK
        uuid category_id FK
        text brand "default 'Al Makhtar'"
        text name
        text slug UK
        text short_description
        text description
        numeric price "nullable, en FCFA"
        text format "nullable"
        text availability_status "available | out_of_stock | coming_soon"
        boolean is_published
        boolean is_featured
        timestamptz archived_at "nullable"
        timestamptz created_at
        timestamptz updated_at
    }

    PRODUCT_IMAGES {
        uuid id PK
        uuid product_id FK
        text storage_path
        text alt_text
        int display_order
    }

    SITE_CONTENT {
        uuid id PK
        text content_key UK
        text content_value
        timestamptz updated_at
    }

    SITE_SETTINGS {
        uuid id PK
        text setting_key UK
        text setting_value
        timestamptz updated_at
    }

    ADMIN_USERS {
        uuid id PK "FK vers auth.users.id"
        text email UK
        text full_name
        text role "default 'admin'"
        boolean is_active
        timestamptz created_at
    }
```

### 4.3 Principes de sécurité (RLS & Storage)
- **`admin_users`** : ne stocke **aucun mot de passe** ; liste blanche des administrateurs actifs liés à `auth.users.id`.
- **Fonction SQL `is_admin()`** (`SECURITY DEFINER`) : vérifie la présence active de `auth.uid()` dans `admin_users`.
- **Politiques RLS :**
  - `categories` : lecture publique si `is_active = true` ; lecture complète et écriture réservées à `is_admin()`.
  - `products` : lecture publique si `is_published = true` et `archived_at IS NULL` (y compris `out_of_stock` et `coming_soon`) ; lecture complète et écriture réservées à `is_admin()`.
  - `product_images` : lecture publique si le produit associé est visible ; écriture réservée à `is_admin()`.
  - `site_content` / `site_settings` : lecture publique (aucun secret stocké ici) ; écriture réservée à `is_admin()`.
  - `admin_users` : aucune lecture publique ; lecture/gestion réservée à l'administrateur authentifié.
- **Storage (`product-images`)** : lecture publique uniquement ; écriture/suppression réservées à `is_admin()` ; contrôle MIME (`image/jpeg`, `image/png`, `image/webp`) et taille max (`5 Mo`).
- **Inscription publique désactivée** dans Supabase Auth.

### 4.4 Arborescence des dossiers

```text
HADIKA/
├── Cahier_des_charges_HADIKA_V1.pdf
├── PLAN.md
├── README.md
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
├── tsconfig.json
├── postcss.config.mjs
├── public/
│   └── images/
│       ├── logo.png                 # Placeholder à remplacer par le logo officiel
│       └── product-placeholder.png  # Placeholder à remplacer par les photos HD
├── supabase/
│   ├── migrations/
│   │   ├── 0001_initial_schema.sql
│   │   ├── 0002_rls_policies.sql
│   │   └── 0003_storage_bucket.sql
│   └── seed.sql
└── src/
    ├── middleware.ts
    ├── app/
    │   ├── globals.css
    │   ├── layout.tsx
    │   ├── not-found.tsx
    │   ├── error.tsx
    │   ├── sitemap.ts
    │   ├── robots.ts
    │   ├── (public)/
    │   │   ├── layout.tsx
    │   │   ├── page.tsx
    │   │   ├── a-propos/page.tsx
    │   │   ├── catalogue/
    │   │   │   ├── page.tsx
    │   │   │   └── [slug]/page.tsx
    │   │   └── contact/page.tsx
    │   └── admin/
    │       ├── login/page.tsx
    │       └── (protected)/
    │           ├── layout.tsx
    │           ├── page.tsx
    │           ├── produits/
    │           │   ├── page.tsx
    │           │   ├── nouveau/page.tsx
    │           │   └── [id]/page.tsx
    │           ├── categories/page.tsx
    │           └── contenus/page.tsx
    ├── components/
    │   ├── layout/
    │   ├── catalog/
    │   ├── admin/
    │   └── ui/
    ├── lib/
    │   ├── supabase/ (client.ts, server.ts, middleware.ts)
    │   ├── actions/  (auth.ts, products.ts, categories.ts, content.ts)
    │   ├── validation/ (product.ts, category.ts, content.ts)
    │   ├── auth.ts
    │   ├── env.ts
    │   ├── seo.ts
    │   ├── utils.ts
    │   └── whatsapp.ts
    └── types/
        └── database.ts
```

---

## 5. Plan de développement par étapes (du MVP à la V1 complète)

| Étape | Titre | Contenu | Statut |
| --- | --- | --- | --- |
| **0** | **Cadrage & validation** | Lecture du CDC, rédaction et validation de `PLAN.md`. | Terminée |
| **1** | **Socle technique** *(MVP)* | Initialisation Next.js + TypeScript + Tailwind CSS (palette HADIKA), arborescence de base, `.env.example`, `.gitignore`, ESLint, `README.md` initial, placeholders visuels (`logo.png`, `product-placeholder.png`), page d'accueil de vérification responsive. | Validée par le client pour passage à l'Étape 2 |
| **2** | **Base de données Supabase & RLS** *(MVP)* | Migrations SQL (`0001` à `0003`), triggers `updated_at`, fonction `is_admin()`, politiques RLS, bucket Storage, `seed.sql` (Al Makhtar : *Quinquiliba* & *Café*, contenus provisoires neutres, paramètres de contact), clients Supabase et validation `.env`. | Validée par le client pour passage à l'Étape 3 |
| **3** | **Site public MVP : Catalogue, Fiche produit & WhatsApp** *(MVP)* | Layout public (header, footer, menu mobile), accueil MVP, `/catalogue` (recherche + filtre catégorie + badge indisponible), `/catalogue/[slug]` (galerie, prix FCFA / *Prix à confirmer / sur demande*, 3 statuts, bouton WhatsApp adapté `wa.me/221761428086?text=...`). | Validée par le client pour passage à l'Étape 4 |
| **4** | **Administration sécurisée : Auth, Produits & Catégories** *(MVP)* | `/admin/login`, garde serveur `/admin/*`, dashboard, CRUD catégories (ordre + avertissement si désactivation avec produits publiés), CRUD produits (marque, phare, publier/dépublier, archivage optionnel/suppression, upload/suppression/ordre photos, validation Zod). | Validée par le client pour passage à l'Étape 5 |
| **5** | **Pages institutionnelles, Contact & Gestion des contenus** | Accueil complet, `/a-propos`, `/contact` (coordonnées et liens directs uniquement), module `/admin/contenus` pour modifier tous les textes et paramètres. | Validée par le client pour passage à l'Étape 6 |
| **6** | **SEO, Accessibilité, Performance & Sécurité** | Métadonnées uniques, Open Graph, `sitemap.ts`, `robots.ts`, JSON-LD, optimisation images, pages d'erreur, audit accessibilité, en-têtes HTTP de sécurité, revue RLS. | Validée par le client pour passage à l'Étape 7 |
| **7** | **Recette complète & Déploiement** | Vérification de la grille de recette section 10 du CDC (`RECETTE.md`), documentation finale `README.md` (installation, admin, sauvegardes), guide de déploiement GitHub + Vercel + Supabase. | Terminée — prêt pour exécution client |

---

## Journal de suivi

- **2026-12-29 :** Lecture intégrale de `Cahier_des_charges_HADIKA_V1.pdf` et création initiale de `PLAN.md`.
- **2026-12-29 :** Décisions de cadrage validées (`Étape 0` terminée). Fichiers de l'`Étape 1` (Socle technique) créés.
- **2026-12-29 :** Passage à l'`Étape 7` (Recette complète & Déploiement) : création de `RECETTE.md` (grille alignée section 10 du CDC + validation client), finalisation complète de `README.md` (installation, Supabase, guide d'administration, déploiement GitHub/Vercel/Supabase, sauvegardes). **Actions restantes côté client :** exécuter `npm install && npm run lint && npm run build`, appliquer les scripts SQL sur Supabase, créer `mademba` dans Auth, remplacer les visuels/textes provisoires, dérouler `RECETTE.md` puis déployer.
