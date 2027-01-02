import { getSiteUrl } from "@/lib/env";
import { getProductImageUrl } from "@/lib/supabase/storage";
import { normalizePhoneDigits } from "@/lib/whatsapp";
import type { ProductWithDetails } from "@/types/database";

/**
 * Sérialise un objet JSON-LD en neutralisant `<` pour empêcher toute
 * fermeture prématurée de la balise <script> (protection XSS).
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function toAbsoluteUrl(pathOrUrl: string, siteUrl: string): string {
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  const cleanPath = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${siteUrl}${cleanPath}`;
}

export function buildOrganizationJsonLd(settings: Record<string, string>) {
  const siteUrl = getSiteUrl();
  const sameAs = [settings.tiktok_url, settings.instagram_url].filter(
    (u): u is string => Boolean(u && u.startsWith("https://"))
  );
  const phoneDigits = normalizePhoneDigits(settings.phone_display || "");

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.company_name || "HADIKA",
    url: siteUrl,
    logo: toAbsoluteUrl("/images/logo.png", siteUrl),
    ...(settings.email ? { email: settings.email } : {}),
    ...(phoneDigits ? { telephone: `+${phoneDigits}` } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

const AVAILABILITY_SCHEMA_MAP = {
  available: "https://schema.org/InStock",
  out_of_stock: "https://schema.org/OutOfStock",
  coming_soon: "https://schema.org/PreOrder",
} as const;

export function buildProductJsonLd(
  product: ProductWithDetails,
  settings: Record<string, string>
) {
  const siteUrl = getSiteUrl();
  const productUrl = `${siteUrl}/catalogue/${product.slug}`;
  const images =
    product.product_images.length > 0
      ? product.product_images.map((img) =>
          toAbsoluteUrl(getProductImageUrl(img.storage_path), siteUrl)
        )
      : [toAbsoluteUrl("/images/product-placeholder.png", siteUrl)];

  const hasPrice =
    product.price !== null &&
    product.price !== undefined &&
    Number.isFinite(Number(product.price));

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description:
      product.short_description ||
      product.description ||
      `${product.name} (${product.brand}) proposé par ${settings.company_name || "HADIKA"}.`,
    image: images,
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    ...(product.categories?.name ? { category: product.categories.name } : {}),
    url: productUrl,
    // Inclut le bloc Offer avec prix uniquement lorsque le prix est confirmé
    ...(hasPrice
      ? {
          offers: {
            "@type": "Offer",
            url: productUrl,
            price: Number(product.price),
            priceCurrency: "XOF",
            availability: AVAILABILITY_SCHEMA_MAP[product.availability_status],
          },
        }
      : {}),
  };
}
