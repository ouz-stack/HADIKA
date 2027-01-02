"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminAction } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { categorySchema } from "@/lib/validation/category";

export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string };

const uuidSchema = z.string().uuid("Identifiant de catégorie invalide.");

function revalidateCategoryPaths() {
  revalidatePath("/");
  revalidatePath("/catalogue");
  revalidatePath("/admin");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/produits");
}

function mapCategoryDbError(code: string | undefined, message: string): string {
  if (code === "23505") {
    return "Une catégorie avec ce slug existe déjà. Veuillez modifier le nom ou le slug.";
  }
  if (code === "23503") {
    return "Impossible de supprimer cette catégorie car elle contient encore des produits. Déplacez ou supprimez d'abord ces produits.";
  }
  console.error("[admin/categories] Erreur Supabase:", message);
  return "Une erreur est survenue lors de l'enregistrement de la catégorie.";
}

export async function createCategory(formData: FormData): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();

    const parsed = categorySchema.safeParse({
      name: String(formData.get("name") ?? ""),
      slug: String(formData.get("slug") ?? ""),
      description: String(formData.get("description") ?? ""),
      display_order: formData.get("display_order") ?? 0,
      is_active: formData.get("is_active") === "true",
    });

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Données invalides.",
      };
    }

    const finalSlug = parsed.data.slug || slugify(parsed.data.name);
    if (!finalSlug) {
      return { ok: false, error: "Impossible de générer un slug valide." };
    }

    const { error } = await supabase.from("categories").insert({
      name: parsed.data.name,
      slug: finalSlug,
      description: parsed.data.description,
      display_order: parsed.data.display_order,
      is_active: parsed.data.is_active,
    });

    if (error) {
      return { ok: false, error: mapCategoryDbError(error.code, error.message) };
    }

    revalidateCategoryPaths();
    return { ok: true, message: "Catégorie créée avec succès." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erreur inattendue.",
    };
  }
}

export async function updateCategory(
  id: string,
  formData: FormData
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();

    const idParsed = uuidSchema.safeParse(id);
    if (!idParsed.success) {
      return { ok: false, error: idParsed.error.issues[0].message };
    }

    const parsed = categorySchema.safeParse({
      name: String(formData.get("name") ?? ""),
      slug: String(formData.get("slug") ?? ""),
      description: String(formData.get("description") ?? ""),
      display_order: formData.get("display_order") ?? 0,
      is_active: formData.get("is_active") === "true",
    });

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Données invalides.",
      };
    }

    const finalSlug = parsed.data.slug || slugify(parsed.data.name);
    if (!finalSlug) {
      return { ok: false, error: "Impossible de générer un slug valide." };
    }

    const { error } = await supabase
      .from("categories")
      .update({
        name: parsed.data.name,
        slug: finalSlug,
        description: parsed.data.description,
        display_order: parsed.data.display_order,
        is_active: parsed.data.is_active,
      })
      .eq("id", idParsed.data);

    if (error) {
      return { ok: false, error: mapCategoryDbError(error.code, error.message) };
    }

    revalidateCategoryPaths();
    return { ok: true, message: "Catégorie mise à jour." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erreur inattendue.",
    };
  }
}

export async function toggleCategoryActive(
  id: string,
  nextActive: boolean
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();

    const idParsed = uuidSchema.safeParse(id);
    if (!idParsed.success) {
      return { ok: false, error: idParsed.error.issues[0].message };
    }

    const { error } = await supabase
      .from("categories")
      .update({ is_active: Boolean(nextActive) })
      .eq("id", idParsed.data);

    if (error) {
      return { ok: false, error: mapCategoryDbError(error.code, error.message) };
    }

    revalidateCategoryPaths();
    return {
      ok: true,
      message: nextActive ? "Catégorie activée." : "Catégorie désactivée.",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erreur inattendue.",
    };
  }
}

export async function updateCategoryOrder(
  id: string,
  displayOrder: number
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();

    const idParsed = uuidSchema.safeParse(id);
    const orderParsed = z.number().int().min(0).max(9999).safeParse(displayOrder);
    if (!idParsed.success || !orderParsed.success) {
      return { ok: false, error: "Paramètres d'ordre invalides." };
    }

    const { error } = await supabase
      .from("categories")
      .update({ display_order: orderParsed.data })
      .eq("id", idParsed.data);

    if (error) {
      return { ok: false, error: mapCategoryDbError(error.code, error.message) };
    }

    revalidateCategoryPaths();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erreur inattendue.",
    };
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();

    const idParsed = uuidSchema.safeParse(id);
    if (!idParsed.success) {
      return { ok: false, error: idParsed.error.issues[0].message };
    }

    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", idParsed.data);

    if (error) {
      return { ok: false, error: mapCategoryDbError(error.code, error.message) };
    }

    revalidateCategoryPaths();
    return { ok: true, message: "Catégorie supprimée." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erreur inattendue.",
    };
  }
}
