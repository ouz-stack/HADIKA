-- HADIKA V1 — Migration 0001 : Schéma initial de la base de données
-- Référence : Cahier_des_charges_HADIKA_V1.pdf + décisions validées dans PLAN.md

create extension if not exists "pgcrypto";

-- Fonction utilitaire pour mettre à jour automatiquement updated_at
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Catégories de produits
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) > 0),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text not null default '',
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_categories_active_order
  on public.categories (is_active, display_order, name);

-- 2. Produits (pas de référence SKU ; marque anticipée ; prix nullable en FCFA)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  brand text not null default 'Al Makhtar' check (char_length(btrim(brand)) > 0),
  name text not null check (char_length(btrim(name)) > 0),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  short_description text not null default '',
  description text not null default '',
  price numeric(12, 2) null check (price is null or price >= 0),
  format text null,
  availability_status text not null default 'available'
    check (availability_status in ('available', 'out_of_stock', 'coming_soon')),
  is_published boolean not null default false,
  is_featured boolean not null default false,
  archived_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category_id
  on public.products (category_id);

create index if not exists idx_products_public_listing
  on public.products (is_published, archived_at, is_featured, created_at desc);

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.handle_updated_at();

-- 3. Galerie d'images produits
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null check (char_length(btrim(storage_path)) > 0),
  alt_text text not null default '',
  display_order integer not null default 0
);

create index if not exists idx_product_images_product_order
  on public.product_images (product_id, display_order);

-- 4. Contenus éditoriaux administrables (/admin/contenus)
create table if not exists public.site_content (
  id uuid primary key default gen_random_uuid(),
  content_key text not null unique check (content_key ~ '^[a-z0-9_]+$'),
  content_value text not null default '',
  updated_at timestamptz not null default now()
);

create trigger trg_site_content_updated_at
  before update on public.site_content
  for each row execute function public.handle_updated_at();

-- 5. Paramètres publics du site (AUCUNE donnée secrète dans cette table)
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique check (setting_key ~ '^[a-z0-9_]+$'),
  setting_value text not null default '',
  updated_at timestamptz not null default now()
);

create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.handle_updated_at();

-- 6. Liste blanche des administrateurs (AUCUN mot de passe stocké ici)
-- L'authentification est intégralement gérée par Supabase Auth (auth.users).
create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  role text not null default 'admin' check (role in ('admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
