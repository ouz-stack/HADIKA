export const DEFAULT_WHATSAPP_NUMBER = "221761428086";

/**
 * Nettoie un numéro de téléphone pour conserver uniquement les chiffres
 * attendus par l'URL wa.me (indicatif pays + numéro).
 */
export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

interface WhatsAppUrlOptions {
  phone?: string;
  message?: string;
}

/**
 * Construit un lien direct WhatsApp (https://wa.me/<numero>?text=...)
 * avec encodage sûr du message prérempli.
 */
export function buildWhatsAppUrl({
  phone = DEFAULT_WHATSAPP_NUMBER,
  message = "Bonjour",
}: WhatsAppUrlOptions = {}): string {
  const digits = normalizePhoneDigits(phone);
  const safeDigits = digits || DEFAULT_WHATSAPP_NUMBER;
  const trimmedMessage = message.trim() || "Bonjour";
  return `https://wa.me/${safeDigits}?text=${encodeURIComponent(trimmedMessage)}`;
}

/**
 * Génère le message prérempli pour une fiche produit selon sa disponibilité.
 */
export function buildProductWhatsAppMessage(params: {
  productName: string;
  brand?: string | null;
  availabilityStatus: "available" | "out_of_stock" | "coming_soon";
}): string {
  const label = params.brand
    ? `${params.productName} (${params.brand})`
    : params.productName;

  if (params.availabilityStatus === "out_of_stock") {
    return `Bonjour HADIKA, le produit ${label} est actuellement indisponible. Pouvez-vous m'indiquer la date de réassort prévue ?`;
  }

  if (params.availabilityStatus === "coming_soon") {
    return `Bonjour HADIKA, je souhaite être informé de la disponibilité prochaine du produit ${label}.`;
  }

  return `Bonjour HADIKA, je souhaite avoir des informations et commander le produit ${label}. Pouvez-vous me confirmer le prix, la disponibilité et les modalités de livraison ?`;
}
