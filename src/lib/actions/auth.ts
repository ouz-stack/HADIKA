"use server";

import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validation/category";

export interface AuthActionState {
  error?: string;
}

export async function loginAdmin(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase n'est pas encore configuré (.env.local). Impossible de se connecter.",
    };
  }

  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Identifiants invalides.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return {
      error: "Email ou mot de passe incorrect.",
    };
  }

  // Vérifier la présence active dans la liste blanche admin_users
  const { data: adminRecord, error: adminError } = await supabase
    .from("admin_users")
    .select("id, is_active")
    .eq("id", data.user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (adminError || !adminRecord) {
    await supabase.auth.signOut();
    return {
      error: "Ce compte n'est pas autorisé à accéder à l'administration.",
    };
  }

  redirect("/admin");
}

export async function logoutAdmin(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}
