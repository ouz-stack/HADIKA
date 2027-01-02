-- HADIKA V1 — Migration 0002 : Row Level Security (RLS)
-- À exécuter après 0001_initial_schema.sql

-- Helper SECURITY DEFINER pour vérifier si l'utilisateur courant est un admin actif
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users au
    where au.id = auth.uid()
      and au.is_active = true
  );
$$;

-- Activation de RLS sur toutes les tables
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.site_content enable row level security;
alter table public.site_settings enable row level security;
alter table public.admin_users enable row level security;

-- 1. categories
create policy "categories_public_read_active"
  on public.categories
  for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

create policy "categories_admin_insert"
  on public.categories
  for insert
  to authenticated
  with check (public.is_admin());

create policy "categories_admin_update"
  on public.categories
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "categories_admin_delete"
  on public.categories
  for delete
  to authenticated
  using (public.is_admin());

-- 2. products
-- Visibles publiquement : produits publiés et non archivés (incluant out_of_stock et coming_soon — Option B)
create policy "products_public_read_published"
  on public.products
  for select
  to anon, authenticated
  using ((is_published = true and archived_at is null) or public.is_admin());

create policy "products_admin_insert"
  on public.products
  for insert
  to authenticated
  with check (public.is_admin());

create policy "products_admin_update"
  on public.products
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "products_admin_delete"
  on public.products
  for delete
  to authenticated
  using (public.is_admin());

-- 3. product_images
create policy "product_images_public_read_visible_products"
  on public.product_images
  for select
  to anon, authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.products p
      where p.id = product_images.product_id
        and p.is_published = true
        and p.archived_at is null
    )
  );

create policy "product_images_admin_insert"
  on public.product_images
  for insert
  to authenticated
  with check (public.is_admin());

create policy "product_images_admin_update"
  on public.product_images
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "product_images_admin_delete"
  on public.product_images
  for delete
  to authenticated
  using (public.is_admin());

-- 4. site_content
create policy "site_content_public_read"
  on public.site_content
  for select
  to anon, authenticated
  using (true);

create policy "site_content_admin_insert"
  on public.site_content
  for insert
  to authenticated
  with check (public.is_admin());

create policy "site_content_admin_update"
  on public.site_content
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "site_content_admin_delete"
  on public.site_content
  for delete
  to authenticated
  using (public.is_admin());

-- 5. site_settings
create policy "site_settings_public_read"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

create policy "site_settings_admin_insert"
  on public.site_settings
  for insert
  to authenticated
  with check (public.is_admin());

create policy "site_settings_admin_update"
  on public.site_settings
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "site_settings_admin_delete"
  on public.site_settings
  for delete
  to authenticated
  using (public.is_admin());

-- 6. admin_users (aucune lecture publique ; gestion réservée aux admins existants)
create policy "admin_users_read_self_or_admin"
  on public.admin_users
  for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "admin_users_admin_manage_insert"
  on public.admin_users
  for insert
  to authenticated
  with check (public.is_admin());

create policy "admin_users_admin_manage_update"
  on public.admin_users
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "admin_users_admin_manage_delete"
  on public.admin_users
  for delete
  to authenticated
  using (public.is_admin());
