"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminAction } from "@/lib/auth";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_FILE_SIZE_BYTES,
  PRODUCT_IMAGES_BUCKET,
} from "@/lib/supabase/storage";
import { slugify } from "@/lib/utils";
import { imageAltSchema, productSchema } from "@/lib/validation/product";
import type { ActionResult } from "@/lib/actions/categories";

const uuidSchema = z.string().uuid("Identifiant invalide.");

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function revalidateProductPaths(slug?: string) {
  revalidatePath("/");
  revalidatePath("/catalogue");
  if (slug) {
    revalidatePath(`/catalogue/${slug}`);
  }
  revalidatePath("/admin");
  revalidatePath("/admin/produits");
}

function mapProductDbError(code: string | undefined, message: string): string {
  if (code === "23505") {
    return "Un produit avec ce slug existe déjà. Veuillez modifier le nom ou le slug.";
  }
  if (code === "23503") {
    return "La catégorie sélectionnée est invalide ou introuvable.";
  }
  console.error("[admin/produits] Erreur Supabase:", message);
  return "Une erreur est survenue lors de l'enregistrement du produit.";
}

function parseProductFormData(formData: FormData) {
  return productSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    brand: String(formData.get("brand") ?? "Al Makhtar"),
    category_id: String(formData.get("category_id") ?? ""),
    short_description: String(formData.get("short_description") ?? ""),
    description: String(formData.get("description") ?? ""),
    price: String(formData.get("price") ?? ""),
    format: String(formData.get("format") ?? ""),
    availability_status: String(
      formData.get("availability_status") ?? "available"
    ),
    is_published: formData.get("is_published") === "true",
    is_featured: formData.get("is_featured") === "true",
  });
}

export async function createProduct(
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  try {
    const { supabase } = await requireAdminAction();
    const parsed = parseProductFormData(formData);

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

    const { data, error } = await supabase
      .from("products")
      .insert({
        name: parsed.data.name,
        slug: finalSlug,
        brand: parsed.data.brand,
        category_id: parsed.data.category_id,
        short_description: parsed.data.short_description,
        description: parsed.data.description,
        price: parsed.data.price,
        format: parsed.data.format,
        availability_status: parsed.data.availability_status,
        is_published: parsed.data.is_published,
        is_featured: parsed.data.is_featured,
      })
      .select("id, slug")
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: mapProductDbError(error?.code, error?.message ?? "Insert failed"),
      };
    }

    revalidateProductPaths(data.slug);
    return {
      ok: true,
      data: { id: data.id },
      message: "Produit créé. Vous pouvez maintenant ajouter des photos.",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erreur inattendue.",
    };
  }
}

export async function updateProduct(
  id: string,
  formData: FormData
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const idParsed = uuidSchema.safeParse(id);
    if (!idParsed.success) {
      return { ok: false, error: idParsed.error.issues[0].message };
    }

    const parsed = parseProductFormData(formData);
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

    const { data: existing } = await supabase
      .from("products")
      .select("slug")
      .eq("id", idParsed.data)
      .maybeSingle();

    const { error } = await supabase
      .from("products")
      .update({
        name: parsed.data.name,
        slug: finalSlug,
        brand: parsed.data.brand,
        category_id: parsed.data.category_id,
        short_description: parsed.data.short_description,
        description: parsed.data.description,
        price: parsed.data.price,
        format: parsed.data.format,
        availability_status: parsed.data.availability_status,
        is_published: parsed.data.is_published,
        is_featured: parsed.data.is_featured,
      })
      .eq("id", idParsed.data);

    if (error) {
      return { ok: false, error: mapProductDbError(error.code, error.message) };
    }

    if (existing?.slug && existing.slug !== finalSlug) {
      revalidatePath(`/catalogue/${existing.slug}`);
    }
    revalidateProductPaths(finalSlug);
    revalidatePath(`/admin/produits/${idParsed.data}`);
    return { ok: true, message: "Produit enregistré avec succès." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erreur inattendue.",
    };
  }
}

export async function toggleProductPublished(
  id: string,
  nextPublished: boolean
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const idParsed = uuidSchema.safeParse(id);
    if (!idParsed.success) {
      return { ok: false, error: idParsed.error.issues[0].message };
    }

    const { data, error } = await supabase
      .from("products")
      .update({ is_published: Boolean(nextPublished) })
      .eq("id", idParsed.data)
      .select("slug")
      .single();

    if (error) {
      return { ok: false, error: mapProductDbError(error.code, error.message) };
    }

    revalidateProductPaths(data?.slug);
    return {
      ok: true,
      message: nextPublished ? "Produit publié." : "Produit dépublié.",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erreur inattendue.",
    };
  }
}

export async function setProductArchived(
  id: string,
  archived: boolean
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const idParsed = uuidSchema.safeParse(id);
    if (!idParsed.success) {
      return { ok: false, error: idParsed.error.issues[0].message };
    }

    const { data, error } = await supabase
      .from("products")
      .update({
        archived_at: archived ? new Date().toISOString() : null,
        ...(archived ? { is_published: false } : {}),
      })
      .eq("id", idParsed.data)
      .select("slug")
      .single();

    if (error) {
      return { ok: false, error: mapProductDbError(error.code, error.message) };
    }

    revalidateProductPaths(data?.slug);
    return {
      ok: true,
      message: archived ? "Produit archivé." : "Produit restauré (en brouillon).",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erreur inattendue.",
    };
  }
}

export async function deleteProductPermanently(
  id: string
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const idParsed = uuidSchema.safeParse(id);
    if (!idParsed.success) {
      return { ok: false, error: idParsed.error.issues[0].message };
    }

    const [{ data: product }, { data: images }] = await Promise.all([
      supabase.from("products").select("slug").eq("id", idParsed.data).maybeSingle(),
      supabase
        .from("product_images")
        .select("storage_path")
        .eq("product_id", idParsed.data),
    ]);

    const storagePaths = (images ?? [])
      .map((img) => img.storage_path)
      .filter((p) => p && !p.startsWith("/") && !p.startsWith("https://"));

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", idParsed.data);

    if (error) {
      return { ok: false, error: mapProductDbError(error.code, error.message) };
    }

    if (storagePaths.length > 0) {
      await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove(storagePaths);
    }

    revalidateProductPaths(product?.slug);
    return { ok: true, message: "Produit supprimé définitivement." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erreur inattendue.",
    };
  }
}

export async function uploadProductImage(
  productId: string,
  formData: FormData
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const idParsed = uuidSchema.safeParse(productId);
    if (!idParsed.success) {
      return { ok: false, error: idParsed.error.issues[0].message };
    }

    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return { ok: false, error: "Veuillez sélectionner une image." };
    }

    if (
      !ALLOWED_IMAGE_MIME_TYPES.includes(
        file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
      )
    ) {
      return {
        ok: false,
        error: "Format non autorisé. Utilisez JPEG, PNG ou WebP.",
      };
    }

    if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
      return {
        ok: false,
        error: "L'image dépasse la taille maximale autorisée (5 Mo).",
      };
    }

    const altParsed = imageAltSchema.safeParse(
      String(formData.get("alt_text") ?? "")
    );
    if (!altParsed.success) {
      return { ok: false, error: altParsed.error.issues[0].message };
    }

    const ext = MIME_TO_EXT[file.type] ?? "jpg";
    const storagePath = `products/${idParsed.data}/${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .upload(storagePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("[admin/images] Erreur upload storage:", uploadError.message);
      return {
        ok: false,
        error: "Échec du téléversement de l'image dans Supabase Storage.",
      };
    }

    const { data: existingImages } = await supabase
      .from("product_images")
      .select("display_order")
      .eq("product_id", idParsed.data)
      .order("display_order", { ascending: false })
      .limit(1);

    const nextOrder = (existingImages?.[0]?.display_order ?? -1) + 1;

    const { error: dbError } = await supabase.from("product_images").insert({
      product_id: idParsed.data,
      storage_path: storagePath,
      alt_text: altParsed.data,
      display_order: nextOrder,
    });

    if (dbError) {
      // Nettoyage du fichier si l'insertion DB échoue
      await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove([storagePath]);
      console.error("[admin/images] Erreur insert DB:", dbError.message);
      return {
        ok: false,
        error: "L'image a été téléversée mais n'a pas pu être enregistrée.",
      };
    }

    const { data: product } = await supabase
      .from("products")
      .select("slug")
      .eq("id", idParsed.data)
      .maybeSingle();

    revalidateProductPaths(product?.slug);
    revalidatePath(`/admin/produits/${idParsed.data}`);
    return { ok: true, message: "Image ajoutée avec succès." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erreur inattendue.",
    };
  }
}

export async function updateProductImageAlt(
  imageId: string,
  productId: string,
  altText: string
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const imgParsed = uuidSchema.safeParse(imageId);
    const prodParsed = uuidSchema.safeParse(productId);
    const altParsed = imageAltSchema.safeParse(altText);

    if (!imgParsed.success || !prodParsed.success) {
      return { ok: false, error: "Identifiants invalides." };
    }
    if (!altParsed.success) {
      return { ok: false, error: altParsed.error.issues[0].message };
    }

    const { error } = await supabase
      .from("product_images")
      .update({ alt_text: altParsed.data })
      .eq("id", imgParsed.data)
      .eq("product_id", prodParsed.data);

    if (error) {
      return { ok: false, error: "Impossible de mettre à jour le texte alternatif." };
    }

    revalidatePath(`/admin/produits/${prodParsed.data}`);
    return { ok: true, message: "Texte alternatif mis à jour." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erreur inattendue.",
    };
  }
}

export async function moveProductImage(
  productId: string,
  imageId: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const prodParsed = uuidSchema.safeParse(productId);
    const imgParsed = uuidSchema.safeParse(imageId);
    if (!prodParsed.success || !imgParsed.success) {
      return { ok: false, error: "Identifiants invalides." };
    }

    const { data: images, error } = await supabase
      .from("product_images")
      .select("id, display_order")
      .eq("product_id", prodParsed.data)
      .order("display_order", { ascending: true });

    if (error || !images) {
      return { ok: false, error: "Impossible de réordonner les images." };
    }

    const idx = images.findIndex((i) => i.id === imgParsed.data);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (idx === -1 || swapIdx < 0 || swapIdx >= images.length) {
      return { ok: true };
    }

    const reordered = [...images];
    const temp = reordered[idx];
    reordered[idx] = reordered[swapIdx];
    reordered[swapIdx] = temp;

    await Promise.all(
      reordered.map((item, position) =>
        supabase
          .from("product_images")
          .update({ display_order: position })
          .eq("id", item.id)
          .eq("product_id", prodParsed.data)
      )
    );

    const { data: product } = await supabase
      .from("products")
      .select("slug")
      .eq("id", prodParsed.data)
      .maybeSingle();

    revalidateProductPaths(product?.slug);
    revalidatePath(`/admin/produits/${prodParsed.data}`);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erreur inattendue.",
    };
  }
}

export async function deleteProductImage(
  imageId: string,
  productId: string
): Promise<ActionResult> {
  try {
    const { supabase } = await requireAdminAction();
    const imgParsed = uuidSchema.safeParse(imageId);
    const prodParsed = uuidSchema.safeParse(productId);
    if (!imgParsed.success || !prodParsed.success) {
      return { ok: false, error: "Identifiants invalides." };
    }

    const { data: existing } = await supabase
      .from("product_images")
      .select("storage_path")
      .eq("id", imgParsed.data)
      .eq("product_id", prodParsed.data)
      .maybeSingle();

    if (!existing) {
      return { ok: false, error: "Image introuvable." };
    }

    const { error } = await supabase
      .from("product_images")
      .delete()
      .eq("id", imgParsed.data)
      .eq("product_id", prodParsed.data);

    if (error) {
      return { ok: false, error: "Impossible de supprimer cette image." };
    }

    // Ne supprimer du bucket que les fichiers réellement stockés dans Supabase Storage
    if (
      existing.storage_path &&
      !existing.storage_path.startsWith("/") &&
      !existing.storage_path.startsWith("https://")
    ) {
      await supabase.storage
        .from(PRODUCT_IMAGES_BUCKET)
        .remove([existing.storage_path]);
    }

    const { data: product } = await supabase
      .from("products")
      .select("slug")
      .eq("id", prodParsed.data)
      .maybeSingle();

    revalidateProductPaths(product?.slug);
    revalidatePath(`/admin/produits/${prodParsed.data}`);
    return { ok: true, message: "Image supprimée." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erreur inattendue.",
    };
  }
}
