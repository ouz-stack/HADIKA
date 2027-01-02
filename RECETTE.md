# RECETTE.md — Procès-verbal et grille de recette (HADIKA V1)

> **Référence :** `Cahier_des_charges_HADIKA_V1.pdf` — Section 10 (*Tests et critères de recette*)  
> **Environnement testé :** `______________________________` (local / staging / production)  
> **Date :** `____ / ____ / ______`

Cochez chaque critère après vérification manuelle sur **ordinateur, tablette et mobile**.

---

## 1. Navigation
- [ ] Les pages publiques principales sont accessibles : `/`, `/catalogue`, `/catalogue/[slug]`, `/a-propos`, `/contact`.
- [ ] Tous les liens du header, du menu mobile et du pied de page fonctionnent (aucune erreur 404).
- [ ] Une URL inexistante ou un slug produit inconnu affiche la page 404 (`not-found.tsx`) avec liens de retour.

## 2. Catalogue
- [ ] Seuls les produits publiés et non archivés s'affichent dans `/catalogue`.
- [ ] La recherche par nom (`?q=...`) fonctionne et gère les recherches sans résultat.
- [ ] Le filtre par catégorie (`?categorie=...`) fonctionne et le bouton **Réinitialiser** efface les filtres.
- [ ] Un produit `out_of_stock` reste visible avec le badge **Indisponible** (*Option B*).
- [ ] Un produit `coming_soon` s'affiche avec le badge **Bientôt disponible**.

## 3. Fiche produit
- [ ] Le nom, la marque (ex. *Al Makhtar*), la catégorie, la description et la galerie correspondent exactement aux données enregistrées dans l'admin.
- [ ] Un prix renseigné s'affiche en **FCFA** ; un prix vide (`null`) affiche **« Prix à confirmer / sur demande »**.
- [ ] Un format vide (`null`) affiche **« À confirmer »**.
- [ ] Les miniatures changent l'image principale et le visuel provisoire s'affiche si aucune photo n'est liée.

## 4. WhatsApp & Contact
- [ ] Le bouton WhatsApp d'un produit **disponible** ouvre `https://wa.me/221761428086?text=...` avec un message prérempli contenant « Bonjour HADIKA » et le nom du produit.
- [ ] Le bouton WhatsApp d'un produit **indisponible** affiche *« Demander la date de réassort »* avec un message adapté (*Option B*).
- [ ] Le bouton WhatsApp d'un produit **bientôt disponible** affiche *« Me prévenir sur WhatsApp »*.
- [ ] La page `/contact` affiche uniquement les coordonnées et liens directs (WhatsApp, téléphone `tel:`, email `mailto:`, TikTok, Instagram, horaires, adresse, zones de livraison), **sans formulaire ni collecte de données personnelles**.

## 5. Authentification
- [ ] En navigation privée, `/admin`, `/admin/produits`, `/admin/categories` et `/admin/contenus` redirigent vers `/admin/login`.
- [ ] Aucun lien ni formulaire d'inscription publique n'est présent sur `/admin/login`.
- [ ] Un compte Auth non présent (ou inactif) dans `public.admin_users` est refusé.
- [ ] La connexion avec `agnealhousseynou@gmail.com` donne accès au tableau de bord `/admin`.
- [ ] La déconnexion ferme la session et bloque de nouveau l'accès à `/admin/*`.

## 6. Gestion des produits, catégories et contenus
- [ ] Création, modification, publication/dépublication, archivage/restauration et suppression définitive d'un produit fonctionnent avec modale de confirmation sur les actions sensibles.
- [ ] Téléversement d'une photo JPEG/PNG/WebP (< 5 Mo), modification du texte alternatif, réordonnancement (`↑`/`↓`) et suppression fonctionnent (refus des formats interdits ou > 5 Mo).
- [ ] La désactivation d'une catégorie contenant des produits publiés affiche **une modale d'avertissement**.
- [ ] La suppression d'une catégorie contenant encore des produits est bloquée proprement avec message explicatif.
- [ ] Les modifications dans `/admin/contenus` (textes et coordonnées) sont validées côté serveur (refus d'email invalide ou d'URL non `http(s)`) et visibles immédiatement sur le site public.

## 7. Responsive & Accessibilité
- [ ] Aucun débordement horizontal bloquant sur mobile (360–414 px), tablette (768 px) et ordinateur (1280+ px).
- [ ] Navigation au clavier fonctionnelle (`Tab`, lien *« Aller au contenu principal »*, fermeture du menu mobile et des modales avec `Échap`).
- [ ] Contrastes lisibles et textes alternatifs renseignés sur les images.

## 8. Sécurité & Technique
- [ ] `npm run lint` et `npm run build` passent sans erreur.
- [ ] Aucun mot de passe, clé privée ou fichier `.env.local` présent dans le dépôt Git.
- [ ] Les politiques RLS sont actives sur les 6 tables (`categories`, `products`, `product_images`, `site_content`, `site_settings`, `admin_users`) et le bucket `product-images`.
- [ ] En-têtes HTTP présents : `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Strict-Transport-Security`, et `X-Powered-By` absent.
- [ ] HTTPS actif sur le domaine de production.

## 9. SEO
- [ ] Chaque page publique possède un `<title>`, une méta-description, une URL canonique et des balises Open Graph.
- [ ] `/robots.txt` autorise le site public, interdit `/admin` et référence `/sitemap.xml`.
- [ ] `/sitemap.xml` liste `/`, `/catalogue`, `/a-propos`, `/contact` et les fiches produits publiées.
- [ ] Le JSON-LD `Organization` est présent sur les pages publiques et le JSON-LD `Product` sur les fiches produits (**sans prix tant que `price` est `null`**).

## 10. Contenus finaux avant mise en ligne (action client)
- [ ] Logo officiel remplacé dans `public/images/logo.png`.
- [ ] Photos HD téléversées sur chaque produit via `/admin/produits/[id]`.
- [ ] Textes officiels validés (histoire, mission, vision, descriptions produits — **sans allégation santé non justifiée**).
- [ ] Horaires (`Du Lundi au Vendredi 24h/24`), adresse, zones de livraison, prix et formats confirmés dans `/admin/contenus` et `/admin/produits`.

---

## Validation

| Rôle | Nom | Date | Signature |
| --- | --- | --- | --- |
| Représentant HADIKA | | | |
| Développeur / mainteneur | | | |
