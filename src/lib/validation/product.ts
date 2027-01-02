import { z } from "zod";
import { slugify } from "@/lib/utils";

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Le nom du produit doit contenir au moins 2 caractères.")
    .max(120, "Le nom du produit ne doit pas dépasser 120 caractères."),
  slug: z
    .string()
    .trim()
    .transform((val) => (val ? slugify(val) : ""))
    .refine(
      (val) => val.length === 0 || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(val),
      "Le slug ne doit contenir que des lettres minuscules, chiffres et tirets."
    ),
  brand: z
    .string()
    .trim()
    .min(1, "La marque est obligatoire.")
    .max(80, "La marque ne doit pas dépasser 80 caractères.")
    .default("Al Makhtar"),
  category_id: z
    .string()
    .uuid("Veuillez sélectionner une catégorie valide."),
  short_description: z
    .string()
    .trim()
    .max(300, "La description courte ne doit pas dépasser 300 caractères.")
    .default(""),
  description: z
    .string()
    .trim()
    .max(5000, "La description ne doit pas dépasser 5000 caractères.")
    .default(""),
  price: z
    .string()
    .trim()
    .transform((val) => {
      if (val === "") return null;
      const normalized = val.replace(/\s+/g, "").replace(",", ".");
      return Number(normalized);
    })
    .refine(
      (val) => val === null || (Number.isFinite(val) && val >= 0 && val <= 100_000_000),
      "Le prix doit être un nombre positif en FCFA (ou laissé vide)."
    ),
  format: z
    .string()
    .trim()
    .max(120, "Le format ne doit pas dépasser 120 caractères.")
    .transform((val) => (val === "" ? null : val)),
  availability_status: z.enum(["available", "out_of_stock", "coming_soon"]),
  is_published: z.boolean().default(false),
  is_featured: z.boolean().default(false),
});

export type ProductInput = z.infer<typeof productSchema>;

export const imageAltSchema = z
  .string()
  .trim()
  .max(200, "Le texte alternatif ne doit pas dépasser 200 caractères.");
