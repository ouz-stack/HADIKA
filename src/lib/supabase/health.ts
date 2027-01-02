import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";

export type SupabaseStatus =
  | { state: "not_configured" }
  | { state: "connected"; publishedProducts: number; activeCategories: number }
  | { state: "error" };

/**
 * Vérification légère et sûre (lecture publique uniquement via RLS)
 * permettant de valider la connexion Supabase à l'Étape 2.
 * Aucun détail technique interne ni secret n'est retourné à l'interface.
 */
export async function checkSupabaseConnection(): Promise<SupabaseStatus> {
  if (!isSupabaseConfigured()) {
    return { state: "not_configured" };
  }

  try {
    const supabase = createPublicClient();
    const [productsRes, categoriesRes] = await Promise.all([
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("is_published", true)
        .is("archived_at", null),
      supabase
        .from("categories")
        .select("id", { count: "exact", head: true })
        .eq("is_active", true),
    ]);

    if (productsRes.error || categoriesRes.error) {
      return { state: "error" };
    }

    return {
      state: "connected",
      publishedProducts: productsRes.count ?? 0,
      activeCategories: categoriesRes.count ?? 0,
    };
  } catch {
    return { state: "error" };
  }
}
