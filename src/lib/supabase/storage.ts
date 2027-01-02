export const PRODUCT_IMAGES_BUCKET = "product-images";
export const PRODUCT_PLACEHOLDER_IMAGE = "/images/product-placeholder.png";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_IMAGE_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 Mo

/**
 * Transforme un chemin stocké dans product_images.storage_path en URL affichable.
 * Accepte :
 * - une image locale dans /public (ex. /images/product-placeholder.png)
 * - une URL absolue https://
 * - un chemin relatif dans le bucket Supabase Storage `product-images`
 */
export function getProductImageUrl(storagePath: string | null | undefined): string {
  const trimmed = storagePath?.trim();
  if (!trimmed) {
    return PRODUCT_PLACEHOLDER_IMAGE;
  }

  if (trimmed.startsWith("/") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!supabaseUrl || supabaseUrl.includes("votre-projet.supabase.co")) {
    return PRODUCT_PLACEHOLDER_IMAGE;
  }

  const cleanBase = supabaseUrl.replace(/\/+$/, "");
  const cleanPath = trimmed.replace(/^\/+/, "");
  return `${cleanBase}/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/${cleanPath}`;
}
