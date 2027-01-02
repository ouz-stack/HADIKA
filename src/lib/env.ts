import { z } from "zod";

const publicSupabaseEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z
    .string()
    .url("NEXT_PUBLIC_SUPABASE_URL doit être une URL valide.")
    .refine(
      (url) => !url.includes("votre-projet.supabase.co"),
      "Remplacez la valeur d'exemple de NEXT_PUBLIC_SUPABASE_URL dans .env.local."
    ),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z
    .string()
    .min(20, "NEXT_PUBLIC_SUPABASE_ANON_KEY est manquante ou invalide.")
    .refine(
      (key) => !key.includes("votre-cle-anon"),
      "Remplacez la valeur d'exemple de NEXT_PUBLIC_SUPABASE_ANON_KEY dans .env.local."
    ),
});

export type PublicSupabaseEnv = z.infer<typeof publicSupabaseEnvSchema>;

/**
 * Indique si les variables publiques Supabase sont présentes et valides
 * (utile pour éviter un crash brutal tant que .env.local n'est pas configuré).
 */
export function isSupabaseConfigured(): boolean {
  return publicSupabaseEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  }).success;
}

/**
 * Retourne les variables publiques Supabase validées ou lève une erreur explicite.
 */
export function getPublicSupabaseEnv(): PublicSupabaseEnv {
  const parsed = publicSupabaseEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });

  if (!parsed.success) {
    const details = parsed.error.issues.map((i) => i.message).join(" ");
    throw new Error(`Configuration Supabase invalide : ${details}`);
  }

  return parsed.data;
}

/**
 * URL publique du site utilisée pour le SEO, le sitemap et Open Graph.
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}
