-- HADIKA V1 — Migration 0003 : Bucket Supabase Storage pour les images produits
-- À exécuter après 0002_rls_policies.sql

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880, -- 5 Mo max par image
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Lecture publique uniquement sur le bucket product-images
create policy "product_images_storage_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'product-images');

-- Upload réservé aux administrateurs actifs
create policy "product_images_storage_admin_insert"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

-- Mise à jour réservée aux administrateurs actifs
create policy "product_images_storage_admin_update"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

-- Suppression réservée aux administrateurs actifs
create policy "product_images_storage_admin_delete"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
