-- HADIKA V1 — Données initiales (idempotent)
-- Contenus provisoires neutres, sans prix inventés ni allégations santé non validées.
-- Tous ces textes et paramètres sont modifiables ensuite depuis /admin/contenus.

-- 1. Catégorie initiale
insert into public.categories (name, slug, description, is_active, display_order)
values (
  'Infusions',
  'infusions',
  'Sélection d''infusions inspirées des savoir-faire et ressources locales.',
  true,
  1
)
on conflict (slug) do nothing;

-- 2. Produits initiaux connus (marque Al Makhtar)
insert into public.products (
  category_id,
  brand,
  name,
  slug,
  short_description,
  description,
  price,
  format,
  availability_status,
  is_published,
  is_featured
)
values
  (
    (select id from public.categories where slug = 'infusions'),
    'Al Makhtar',
    'Infusion Quinquiliba',
    'infusion-quinquiliba',
    'Infusion de la marque Al Makhtar. Texte provisoire à valider par HADIKA.',
    'Présentation provisoire de l''infusion Quinquiliba proposée par HADIKA sous la marque Al Makhtar. Contactez notre équipe sur WhatsApp pour connaître la disponibilité, les formats et les modalités de livraison. Ce texte sera remplacé par la description officielle validée.',
    null,
    null,
    'available',
    true,
    true
  ),
  (
    (select id from public.categories where slug = 'infusions'),
    'Al Makhtar',
    'Infusion Café',
    'infusion-cafe',
    'Infusion de la marque Al Makhtar. Texte provisoire à valider par HADIKA.',
    'Présentation provisoire de l''infusion Café proposée par HADIKA sous la marque Al Makhtar. Contactez notre équipe sur WhatsApp pour connaître la disponibilité, les formats et les modalités de livraison. Ce texte sera remplacé par la description officielle validée.',
    null,
    null,
    'available',
    true,
    true
  )
on conflict (slug) do nothing;

-- 3. Images provisoires pour les 2 produits initiaux (évite les doublons à la ré-exécution)
insert into public.product_images (product_id, storage_path, alt_text, display_order)
select p.id, '/images/product-placeholder.png', p.name || ' — visuel provisoire', 0
from public.products p
where p.slug in ('infusion-quinquiliba', 'infusion-cafe')
  and not exists (
    select 1 from public.product_images pi where pi.product_id = p.id
  );

-- 4. Contenus éditoriaux provisoires (modifiables dans /admin/contenus)
insert into public.site_content (content_key, content_value)
values
  ('home_hero_eyebrow', 'Tradition, innovation et ressources locales'),
  ('home_hero_title', 'Découvrez l''univers HADIKA et la marque Al Makhtar'),
  ('home_hero_subtitle', 'Une sélection d''infusions locales présentées avec simplicité. Consultez le catalogue et envoyez votre demande de commande directement sur WhatsApp.'),
  ('home_hero_cta_primary', 'Découvrir le catalogue'),
  ('home_hero_cta_secondary', 'Commander sur WhatsApp'),
  ('home_brand_title', 'La marque Al Makhtar'),
  ('home_brand_description', 'Texte de présentation provisoire de la marque Al Makhtar, mise en avant par HADIKA. Ce contenu peut être modifié à tout moment depuis l''espace administrateur.'),
  ('home_featured_title', 'Nos produits phares'),
  ('home_featured_intro', 'Retrouvez les références phares actuellement publiées dans notre catalogue.'),
  ('home_values_title', 'Nos valeurs'),
  ('home_values_intro', 'HADIKA s''engage autour de trois piliers essentiels — textes provisoires à personnaliser selon la charte officielle.'),
  ('home_value_1_title', 'Ressources locales'),
  ('home_value_1_text', 'Valorisation des matières et savoir-faire issus de notre environnement.'),
  ('home_value_2_title', 'Qualité et transparence'),
  ('home_value_2_text', 'Des informations claires sur chaque produit avant toute commande.'),
  ('home_value_3_title', 'Proximité'),
  ('home_value_3_text', 'Un échange simple et direct via WhatsApp pour répondre à vos questions.'),
  ('catalog_title', 'Notre catalogue'),
  ('catalog_intro', 'Parcourez nos produits par catégorie et contactez-nous directement sur WhatsApp pour commander ou obtenir des précisions.'),
  ('about_title', 'À propos de HADIKA'),
  ('about_intro', 'Présentation institutionnelle provisoire de HADIKA, modifiable dans l''espace administrateur.'),
  ('about_history', 'Texte provisoire relatant l''histoire et la création de HADIKA. À compléter avec les éléments officiels validés par l''entreprise.'),
  ('about_mission', 'Mettre en valeur des ressources locales à travers des produits soignés et une expérience de prise de contact simple et accessible.'),
  ('about_vision', 'Développer durablement la marque Al Makhtar et accompagner la création de nouvelles gammes de produits.'),
  ('about_commitments', 'Transparence sur les produits, écoute des clients et amélioration continue de notre offre.'),
  ('contact_title', 'Contacter HADIKA'),
  ('contact_intro', 'Pour toute question sur un produit, les tarifs, la disponibilité ou la livraison, contactez notre équipe via nos canaux directs.'),
  ('footer_tagline', 'Valorisation des ressources locales — marque Al Makhtar.')
on conflict (content_key) do nothing;

-- 5. Paramètres publics du site (AUCUN secret ici ; modifiables dans /admin/contenus)
insert into public.site_settings (setting_key, setting_value)
values
  ('company_name', 'HADIKA'),
  ('default_brand', 'Al Makhtar'),
  ('phone_display', '+221 76 142 80 86'),
  ('whatsapp_number', '221761428086'),
  ('whatsapp_default_message', 'Bonjour'),
  ('email', 'hadikatrans@gmail.com'),
  ('tiktok_handle', '@hadikatrans'),
  ('tiktok_url', 'https://www.tiktok.com/@hadikatrans'),
  ('instagram_handle', '@hadikatrans'),
  ('instagram_url', 'https://www.instagram.com/hadikatrans/'),
  ('opening_hours', 'Du Lundi au Vendredi 24h/24'),
  ('address', 'Sénégal (adresse à confirmer)'),
  ('delivery_zones', 'Sénégal (zones de livraison à confirmer)'),
  ('currency_label', 'FCFA')
on conflict (setting_key) do nothing;

-- 6. Liaison du premier compte administrateur (mademba)
-- IMPORTANT : Créez d'abord l'utilisateur agnealhousseynou@gmail.com dans
-- Supabase Dashboard > Authentication > Users (Add user, avec mot de passe fort),
-- puis décommentez et exécutez la requête ci-dessous dans SQL Editor :
--
-- insert into public.admin_users (id, email, full_name, role, is_active)
-- select id, email, 'mademba', 'admin', true
-- from auth.users
-- where email = 'agnealhousseynou@gmail.com'
-- on conflict (id) do update set
--   full_name = excluded.full_name,
--   is_active = true;
