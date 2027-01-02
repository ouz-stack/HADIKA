import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { AdminUser } from "@/types/database";

export interface AuthenticatedAdmin {
  userId: string;
  admin: AdminUser;
}

/**
 * Vérifie côté serveur l'authentification Supabase Auth (`getUser()`) ET la
 * présence active dans la liste blanche `public.admin_users`.
 * Retourne `null` si la session est absente ou non autorisée.
 */
export async function getAuthenticatedAdmin(): Promise<AuthenticatedAdmin | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("*")
    .eq("id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (adminError || !admin) {
    return null;
  }

  return { userId: user.id, admin };
}

/**
 * Garde serveur pour les pages protégées `/admin/*`.
 * Redirige vers `/admin/login` si non connecté ou non autorisé.
 */
export async function requireAdminPage(): Promise<AuthenticatedAdmin> {
  if (!isSupabaseConfigured()) {
    redirect("/admin/login?error=config");
  }

  const session = await getAuthenticatedAdmin();
  if (!session) {
    redirect("/admin/login?error=unauthorized");
  }

  return session;
}

/**
 * Garde serveur pour les Server Actions d'administration.
 * Lève une erreur contrôlée si l'utilisateur n'est pas un administrateur actif.
 */
export async function requireAdminAction(): Promise<{
  supabase: Awaited<ReturnType<typeof createClient>>;
  admin: AdminUser;
}> {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase n'est pas encore configuré (.env.local).");
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Session expirée. Veuillez vous reconnecter.");
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("*")
    .eq("id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (adminError || !admin) {
    throw new Error("Accès refusé : compte administrateur non autorisé.");
  }

  return { supabase, admin };
}
