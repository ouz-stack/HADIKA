import { z } from "zod";
import { slugify } from "@/lib/utils";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Veuillez saisir votre adresse email.")
    .email("Adresse email invalide."),
  password: z
    .string()
    .min(1, "Veuillez saisir votre mot de passe."),
});

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Le nom doit contenir au moins 2 caractères.")
    .max(80, "Le nom ne doit pas dépasser 80 caractères."),
  slug: z
    .string()
    .trim()
    .transform((val) => (val ? slugify(val) : ""))
    .refine(
      (val) => val.length === 0 || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(val),
      "Le slug ne doit contenir que des lettres minuscules, chiffres et tirets."
    ),
  description: z
    .string()
    .trim()
    .max(500, "La description ne doit pas dépasser 500 caractères.")
    .default(""),
  display_order: z.coerce
    .number()
    .int("L'ordre d'affichage doit être un entier.")
    .min(0, "L'ordre doit être positif ou nul.")
    .max(9999, "L'ordre est trop élevé.")
    .default(0),
  is_active: z.boolean().default(true),
});

export type CategoryInput = z.infer<typeof categorySchema>;
