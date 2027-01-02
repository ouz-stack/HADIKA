import { z } from "zod";
import { ALLOWED_CONTENT_KEYS, ALLOWED_SETTING_KEYS } from "@/lib/content-fields";

const safeUrlSchema = z
  .string()
  .trim()
  .max(500, "URL trop longue.")
  .refine((val) => {
    if (val === "") return true;
    try {
      const parsed = new URL(val);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }, "L'URL doit commencer par https:// ou http://.");

export const siteContentValueSchema = z
  .string()
  .trim()
  .max(4000, "Chaque texte ne doit pas dépasser 4000 caractères.");

export const siteSettingsSchema = z.object({
  company_name: z.string().trim().min(1, "Le nom de l'entreprise est requis.").max(100),
  default_brand: z.string().trim().min(1, "La marque principale est requise.").max(100),
  currency_label: z.string().trim().min(1, "La devise est requise.").max(20),
  phone_display: z.string().trim().max(40),
  whatsapp_number: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, ""))
    .refine(
      (v) => v.length >= 8 && v.length <= 15,
      "Le numéro WhatsApp doit contenir entre 8 et 15 chiffres avec l'indicatif pays (ex. 221761428086)."
    ),
  whatsapp_default_message: z.string().trim().max(300),
  email: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || z.string().email().safeParse(v).success,
      "Adresse email de contact invalide."
    ),
  tiktok_handle: z.string().trim().max(80),
  tiktok_url: safeUrlSchema,
  instagram_handle: z.string().trim().max(80),
  instagram_url: safeUrlSchema,
  opening_hours: z.string().trim().max(200),
  address: z.string().trim().max(300),
  delivery_zones: z.string().trim().max(300),
});

export function isAllowedContentKey(key: string): boolean {
  return ALLOWED_CONTENT_KEYS.includes(key);
}

export function isAllowedSettingKey(key: string): boolean {
  return ALLOWED_SETTING_KEYS.includes(key);
}
