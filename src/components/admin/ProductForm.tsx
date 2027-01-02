"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Save } from "lucide-react";
import { createProduct, updateProduct } from "@/lib/actions/products";
import { AVAILABILITY_OPTIONS } from "@/lib/availability";
import { cn, slugify } from "@/lib/utils";
import type { Category, Product } from "@/types/database";

interface ProductFormProps {
  categories: Category[];
  product?: Product;
}

export function ProductForm({ categories, product }: ProductFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const isEditing = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [brand, setBrand] = useState(product?.brand ?? "Al Makhtar");
  const [categoryId, setCategoryId] = useState(
    product?.category_id ?? categories[0]?.id ?? ""
  );
  const [shortDescription, setShortDescription] = useState(
    product?.short_description ?? ""
  );
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(
    product?.price !== null && product?.price !== undefined
      ? String(product.price)
      : ""
  );
  const [format, setFormat] = useState(product?.format ?? "");
  const [availabilityStatus, setAvailabilityStatus] = useState(
    product?.availability_status ?? "available"
  );
  const [isPublished, setIsPublished] = useState(product?.is_published ?? false);
  const [isFeatured, setIsFeatured] = useState(product?.is_featured ?? false);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    const formData = new FormData();
    formData.set("name", name);
    formData.set("slug", slug || slugify(name));
    formData.set("brand", brand);
    formData.set("category_id", categoryId);
    formData.set("short_description", shortDescription);
    formData.set("description", description);
    formData.set("price", price);
    formData.set("format", format);
    formData.set("availability_status", availabilityStatus);
    formData.set("is_published", String(isPublished));
    formData.set("is_featured", String(isFeatured));

    startTransition(async () => {
      if (isEditing && product) {
        const result = await updateProduct(product.id, formData);
        if (!result.ok) {
          setFeedback({ type: "error", text: result.error });
          return;
        }
        setFeedback({ type: "success", text: result.message || "Enregistré." });
        router.refresh();
      } else {
        const result = await createProduct(formData);
        if (!result.ok) {
          setFeedback({ type: "error", text: result.error });
          return;
        }
        if (result.data?.id) {
          router.push(`/admin/produits/${result.data.id}?created=1`);
        } else {
          router.push("/admin/produits");
        }
      }
    });
  };

  if (categories.length === 0) {
    return (
      <div className="rounded-3xl bg-amber-50 p-6 text-sm text-amber-900 ring-1 ring-amber-200">
        Vous devez d&apos;abord créer au moins une catégorie avant d&apos;ajouter
        un produit.{" "}
        <Link href="/admin/categories" className="font-semibold underline">
          Gérer les catégories
        </Link>
        .
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-hadika-green/10 sm:p-8"
    >
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={cn(
            "flex items-center gap-2 rounded-2xl px-4 py-3 text-sm ring-1",
            feedback.type === "error"
              ? "bg-red-50 text-red-800 ring-red-200"
              : "bg-hadika-green/10 text-hadika-green ring-hadika-green/20"
          )}
        >
          {feedback.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="prod-name"
            className="block text-sm font-semibold text-hadika-ink"
          >
            Nom du produit *
          </label>
          <input
            id="prod-name"
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!isEditing) {
                setSlug(slugify(e.target.value));
              }
            }}
            placeholder="ex. Infusion Quinquiliba"
            className="mt-1.5 w-full rounded-xl border border-hadika-green/20 px-4 py-2.5 text-sm focus:border-hadika-green focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="prod-slug"
            className="block text-sm font-semibold text-hadika-ink"
          >
            Slug (URL)
          </label>
          <input
            id="prod-slug"
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="infusion-quinquiliba"
            className="mt-1.5 w-full rounded-xl border border-hadika-green/20 px-4 py-2.5 font-mono text-xs focus:border-hadika-green focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="prod-brand"
            className="block text-sm font-semibold text-hadika-ink"
          >
            Marque *
          </label>
          <input
            id="prod-brand"
            type="text"
            required
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="Al Makhtar"
            className="mt-1.5 w-full rounded-xl border border-hadika-green/20 px-4 py-2.5 text-sm focus:border-hadika-green focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="prod-category"
            className="block text-sm font-semibold text-hadika-ink"
          >
            Catégorie *
          </label>
          <select
            id="prod-category"
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-hadika-green/20 bg-white px-4 py-2.5 text-sm focus:border-hadika-green focus:outline-none"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name} {!cat.is_active ? "(inactive)" : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="prod-availability"
            className="block text-sm font-semibold text-hadika-ink"
          >
            Disponibilité *
          </label>
          <select
            id="prod-availability"
            value={availabilityStatus}
            onChange={(e) =>
              setAvailabilityStatus(
                e.target.value as "available" | "out_of_stock" | "coming_soon"
              )
            }
            className="mt-1.5 w-full rounded-xl border border-hadika-green/20 bg-white px-4 py-2.5 text-sm focus:border-hadika-green focus:outline-none"
          >
            {AVAILABILITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="prod-price"
            className="block text-sm font-semibold text-hadika-ink"
          >
            Prix en FCFA (facultatif)
          </label>
          <input
            id="prod-price"
            type="text"
            inputMode="decimal"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Laisser vide = Prix à confirmer / sur demande"
            className="mt-1.5 w-full rounded-xl border border-hadika-green/20 px-4 py-2.5 text-sm focus:border-hadika-green focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="prod-format"
            className="block text-sm font-semibold text-hadika-ink"
          >
            Format / conditionnement (facultatif)
          </label>
          <input
            id="prod-format"
            type="text"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            placeholder="ex. Boîte de 20 sachets"
            className="mt-1.5 w-full rounded-xl border border-hadika-green/20 px-4 py-2.5 text-sm focus:border-hadika-green focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="prod-short-desc"
            className="block text-sm font-semibold text-hadika-ink"
          >
            Description courte (carte catalogue)
          </label>
          <textarea
            id="prod-short-desc"
            rows={2}
            maxLength={300}
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-hadika-green/20 px-4 py-2.5 text-sm focus:border-hadika-green focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="prod-desc"
            className="block text-sm font-semibold text-hadika-ink"
          >
            Description complète (fiche produit)
          </label>
          <textarea
            id="prod-desc"
            rows={6}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Évitez toute allégation médicale non justifiée."
            className="mt-1.5 w-full rounded-xl border border-hadika-green/20 px-4 py-2.5 text-sm focus:border-hadika-green focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-6 rounded-2xl bg-hadika-cream/70 p-4">
        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-hadika-ink">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="h-4 w-4 rounded border-hadika-green/30 text-hadika-green focus:ring-hadika-green"
          />
          Publier sur le site public
        </label>

        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-hadika-ink">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="h-4 w-4 rounded border-hadika-green/30 text-hadika-green focus:ring-hadika-green"
          />
          Mettre en avant (produit phare sur l&apos;accueil)
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hadika-green/10 pt-5">
        <Link
          href="/admin/produits"
          className="text-sm font-semibold text-hadika-muted hover:text-hadika-green"
        >
          Retour à la liste
        </Link>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-full bg-hadika-green px-6 py-3 text-sm font-semibold text-white transition hover:bg-hadika-green-dark disabled:opacity-60"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {isPending
            ? "Enregistrement..."
            : isEditing
              ? "Enregistrer les modifications"
              : "Créer et ajouter des photos"}
        </button>
      </div>
    </form>
  );
}
