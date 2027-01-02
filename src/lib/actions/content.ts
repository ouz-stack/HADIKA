"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/auth";
import { ALLOWED_CONTENT_KEYS, ALLOWED_SETTING_KEYS } from "@/lib/content-fields";
import {
  siteContentValueSchema,
  siteSettingsSchema,
} from "@/lib/validation/content";
import type { ActionResult } from "@/lib/actions/categories";

function revalidateSitePages() {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/a-propos");
  revalidatePath("/catalogue");
  revalidatePath("/contact");
  revalidatePath("/admin/contenus");
}

export async function saveSiteContent(formData: FormData): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();

    const rows: Array<{ content_key: string; content_value: string }> = [];

    for (const key of ALLOWED_CONTENT_KEYS) {
      const raw = formData.get(key);
      if (raw === null) continue;
      const parsed = siteContentValueSchema.safeParse(String(raw));
      if (!parsed.success) {
        return {
          ok: false,
          error: `Champ « ${key} » : ${parsed.error.issues[0]?.message ?? "valeur invalide."}`,
        };
      }
      rows.push({
        content_key: key,
        content_value: parsed.data,
      });
    }

    if (rows.length === 0) {
      return { ok: false, error: "Aucun contenu à enregistrer." };
    }

    const { error } = await supabase
      .from("site_content")
      .upsert(rows, { onConflict: "content_key" });

    if (error) {
      console.error("[admin/contenus] Erreur sauvegarde site_content:", error.message);
      return {
        ok: false,
        error: "Impossible d'enregistrer les textes. Vérifiez vos droits administrateur.",
      };
    }

    revalidateSitePages();
    return {
      ok: true,
      message: "Tous les textes du site ont été enregistrés.",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erreur inattendue.",
    };
  }
}

export async function saveSiteSettings(formData: FormData): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();

    const rawSettings: Record<string, string> = {};
    for (const key of ALLOWED_SETTING_KEYS) {
      rawSettings[key] = String(formData.get(key) ?? "");
    }

    const parsed = siteSettingsSchema.safeParse(rawSettings);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Paramètres invalides.",
      };
    }

    const rows = ALLOWED_SETTING_KEYS.map((key) => ({
      setting_key: key,
      setting_value: String(
        parsed.data[key as keyof typeof parsed.data] ?? ""
      ),
    }));

    const { error } = await supabase
      .from("site_settings")
      .upsert(rows, { onConflict: "setting_key" });

    if (error) {
      console.error("[admin/contenus] Erreur sauvegarde site_settings:", error.message);
      return {
        ok: false,
        error:
          "Impossible d'enregistrer les paramètres. Vérifiez vos droits administrateur.",
      };
    }

    revalidateSitePages();
    return {
      ok: true,
      message: "Les coordonnées et paramètres ont été enregistrés.",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erreur inattendue.",
    };
  }
}
