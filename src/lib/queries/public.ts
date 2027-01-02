import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";
import type { Category, ProductImage, ProductWithDetails } from "@/types/database";

export const DEFAULT_SITE_SETTINGS: Record<string, string> = {
  company_name: "HADIKA",
  default_brand: "Al Makhtar",
  phone_display: "+221 76 142 80 86",
  whatsapp_number: "221761428086",
  whatsapp_default_message: "Bonjour",
  email: "hadikatrans@gmail.com",
  tiktok_handle: "@hadikatrans",
  tiktok_url: "https://www.tiktok.com/@hadikatrans",
  instagram_handle: "@hadikatrans",
  instagram_url: "https://www.instagram.com/hadikatrans/",
  opening_hours: "Du Lundi au Vendredi 24h/24",
  address: "Sénégal (adresse à confirmer)",
  delivery_zones: "Sénégal (zones de livraison à confirmer)",
  currency_label: "FCFA",
};

export const DEFAULT_SITE_CONTENT: Record<string, string> = {
  home_hero_eyebrow: "Tradition, innovation et ressources locales",
  home_hero_title: "Découvrez l'univers HADIKA et la marque Al Makhtar",
  home_hero_subtitle:
    "Une sélection d'infusions locales présentées avec simplicité. Consultez le catalogue et envoyez votre demande de commande directement sur WhatsApp.",
  home_hero_cta_primary: "Découvrir le catalogue",
  home_hero_cta_secondary: "Commander sur WhatsApp",
  home_brand_title: "La marque Al Makhtar",
  home_brand_description:
    "Texte de présentation provisoire de la marque Al Makhtar, mise en avant par HADIKA. Ce contenu peut être modifié à tout moment depuis l'espace administrateur.",
  home_featured_title: "Nos produits phares",
  home_featured_intro:
    "Retrouvez les références phares actuellement publiées dans notre catalogue.",
  home_values_title: "Nos valeurs",
  home_values_intro:
    "HADIKA s'engage autour de trois piliers essentiels — textes provisoires à personnaliser selon la charte officielle.",
  home_value_1_title: "Ressources locales",
  home_value_1_text:
    "Valorisation des matières et savoir-faire issus de notre environnement.",
  home_value_2_title: "Qualité et transparence",
  home_value_2_text:
    "Des informations claires sur chaque produit avant toute commande.",
  home_value_3_title: "Proximité",
  home_value_3_text:
    "Un échange simple et direct via WhatsApp pour répondre à vos questions.",
  catalog_title: "Notre catalogue",
  catalog_intro:
    "Parcourez nos produits par catégorie et contactez-nous directement sur WhatsApp pour commander ou obtenir des précisions.",
  about_title: "À propos de HADIKA",
  about_intro:
    "Présentation institutionnelle provisoire de HADIKA, modifiable dans l'espace administrateur.",
  about_history:
    "Texte provisoire relatant l'histoire et la création de HADIKA. À compléter avec les éléments officiels validés par l'entreprise.",
  about_mission:
    "Mettre en valeur des ressources locales à travers des produits soignés et une expérience de prise de contact simple et accessible.",
  about_vision:
    "Développer durablement la marque Al Makhtar et accompagner la création de nouvelles gammes de produits.",
  about_commitments:
    "Transparence sur les produits, écoute des clients et amélioration continue de notre offre.",
  contact_title: "Contacter HADIKA",
  contact_intro:
    "Pour toute question sur un produit, les tarifs, la disponibilité ou la livraison, contactez notre équipe via nos canaux directs.",
  footer_tagline: "Valorisation des ressources locales — marque Al Makhtar.",
};

function sortProductImages(images: ProductImage[] | null | undefined): ProductImage[] {
  if (!images || images.length === 0) return [];
  return [...images].sort((a, b) => a.display_order - b.display_order);
}

/**
 * Échappe les caractères jokers LIKE pour éviter des recherches inattendues.
 */
function sanitizeSearchTerm(raw: string): string {
  return raw.trim().slice(0, 80).replace(/[%_\\]/g, "\\$&");
}

export async function getSiteSettings(): Promise<Record<string, string>> {
  if (!isSupabaseConfigured()) {
    return { ...DEFAULT_SITE_SETTINGS };
  }

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("setting_key, setting_value");

    if (error || !data) {
      return { ...DEFAULT_SITE_SETTINGS };
    }

    const merged = { ...DEFAULT_SITE_SETTINGS };
    for (const row of data) {
      if (row.setting_value.trim().length > 0) {
        merged[row.setting_key] = row.setting_value;
      }
    }
    return merged;
  } catch {
    return { ...DEFAULT_SITE_SETTINGS };
  }
}

export async function getSiteContent(): Promise<Record<string, string>> {
  if (!isSupabaseConfigured()) {
    return { ...DEFAULT_SITE_CONTENT };
  }

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("site_content")
      .select("content_key, content_value");

    if (error || !data) {
      return { ...DEFAULT_SITE_CONTENT };
    }

    const merged = { ...DEFAULT_SITE_CONTENT };
    for (const row of data) {
      if (row.content_value.trim().length > 0) {
        merged[row.content_key] = row.content_value;
      }
    }
    return merged;
  } catch {
    return { ...DEFAULT_SITE_CONTENT };
  }
}

export async function getActiveCategories(): Promise<{
  categories: Category[];
  configured: boolean;
  error: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { categories: [], configured: false, error: false };
  }

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .order("name", { ascending: true });

    if (error) {
      console.error("[catalog] Erreur lecture catégories:", error.message);
      return { categories: [], configured: true, error: true };
    }

    return { categories: data ?? [], configured: true, error: false };
  } catch (err) {
    console.error("[catalog] Exception lecture catégories:", err);
    return { categories: [], configured: true, error: true };
  }
}

export async function getPublishedProducts(options?: {
  search?: string;
  categoryId?: string;
  featuredOnly?: boolean;
  limit?: number;
}): Promise<{
  products: ProductWithDetails[];
  configured: boolean;
  error: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { products: [], configured: false, error: false };
  }

  try {
    const supabase = createPublicClient();
    let query = supabase
      .from("products")
      .select(
        "*, categories(id, name, slug, is_active), product_images(id, product_id, storage_path, alt_text, display_order)"
      )
      .eq("is_published", true)
      .is("archived_at", null);

    if (options?.featuredOnly) {
      query = query.eq("is_featured", true);
    }

    if (options?.categoryId) {
      query = query.eq("category_id", options.categoryId);
    }

    if (options?.search && options.search.trim().length > 0) {
      const safe = sanitizeSearchTerm(options.search);
      query = query.ilike("name", `%${safe}%`);
    }

    query = query
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false });

    if (options?.limit && options.limit > 0) {
      query = query.limit(options.limit);
    }

    const { data, error } = await query;

    if (error) {
      console.error("[catalog] Erreur lecture produits:", error.message);
      return { products: [], configured: true, error: true };
    }

    const normalized: ProductWithDetails[] = (data ?? []).map((item) => ({
      ...item,
      categories: item.categories ?? null,
      product_images: sortProductImages(item.product_images),
    }));

    return { products: normalized, configured: true, error: false };
  } catch (err) {
    console.error("[catalog] Exception lecture produits:", err);
    return { products: [], configured: true, error: true };
  }
}

export async function getPublishedProductBySlug(
  slug: string
): Promise<ProductWithDetails | null> {
  if (!isSupabaseConfigured() || !slug.trim()) {
    return null;
  }

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("products")
      .select(
        "*, categories(id, name, slug, is_active), product_images(id, product_id, storage_path, alt_text, display_order)"
      )
      .eq("slug", slug.trim())
      .eq("is_published", true)
      .is("archived_at", null)
      .maybeSingle();

    if (error || !data) {
      if (error) {
        console.error("[catalog] Erreur lecture fiche produit:", error.message);
      }
      return null;
    }

    return {
      ...data,
      categories: data.categories ?? null,
      product_images: sortProductImages(data.product_images),
    };
  } catch (err) {
    console.error("[catalog] Exception lecture fiche produit:", err);
    return null;
  }
}
