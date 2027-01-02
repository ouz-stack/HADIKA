"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ImagePlus,
  Trash2,
} from "lucide-react";
import {
  deleteProductImage,
  moveProductImage,
  updateProductImageAlt,
  uploadProductImage,
} from "@/lib/actions/products";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import {
  getProductImageUrl,
  MAX_IMAGE_FILE_SIZE_BYTES,
} from "@/lib/supabase/storage";
import { cn } from "@/lib/utils";
import type { ProductImage } from "@/types/database";

interface ImageManagerProps {
  productId: string;
  productName: string;
  images: ProductImage[];
}

export function ImageManager({
  productId,
  productName,
  images,
}: ImageManagerProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isPending, startTransition] = useTransition();
  const [altText, setAltText] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ProductImage | null>(null);

  const handleUpload = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setFeedback({ type: "error", text: "Veuillez choisir une image." });
      return;
    }

    if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
      setFeedback({
        type: "error",
        text: "L'image dépasse la limite autorisée de 5 Mo.",
      });
      return;
    }

    const formData = new FormData();
    formData.set("file", file);
    formData.set("alt_text", altText.trim() || productName);

    startTransition(async () => {
      const result = await uploadProductImage(productId, formData);
      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }
      setAltText("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setFeedback({ type: "success", text: result.message || "Image ajoutée." });
      router.refresh();
    });
  };

  const handleMove = (imageId: string, direction: "up" | "down") => {
    setFeedback(null);
    startTransition(async () => {
      const result = await moveProductImage(productId, imageId, direction);
      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }
      router.refresh();
    });
  };

  const handleAltBlur = (img: ProductImage, nextAlt: string) => {
    if (nextAlt.trim() === img.alt_text.trim()) return;
    startTransition(async () => {
      const result = await updateProductImageAlt(img.id, productId, nextAlt);
      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }
      setFeedback({ type: "success", text: result.message || "Mis à jour." });
      router.refresh();
    });
  };

  const handleDelete = () => {
    if (!pendingDelete) return;
    setFeedback(null);
    startTransition(async () => {
      const result = await deleteProductImage(pendingDelete.id, productId);
      setPendingDelete(null);
      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }
      setFeedback({ type: "success", text: result.message || "Supprimée." });
      router.refresh();
    });
  };

  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-hadika-green/10 sm:p-8">
      <h2 className="font-display text-xl font-bold text-hadika-green">
        Galerie d&apos;images
      </h2>
      <p className="mt-1 text-sm text-hadika-muted">
        Formats acceptés : JPEG, PNG ou WebP (5 Mo max). La première image est
        affichée comme visuel principal dans le catalogue.
      </p>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={cn(
            "mt-4 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm ring-1",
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

      <form
        onSubmit={handleUpload}
        className="mt-5 grid grid-cols-1 gap-4 rounded-2xl bg-hadika-cream/60 p-4 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-5">
          <label
            htmlFor="product-image-file"
            className="block text-xs font-semibold uppercase tracking-wider text-hadika-muted"
          >
            Fichier image
          </label>
          <input
            ref={fileInputRef}
            id="product-image-file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="mt-1.5 block w-full text-xs text-hadika-ink file:mr-3 file:rounded-full file:border-0 file:bg-hadika-green file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-hadika-green-dark"
          />
        </div>

        <div className="sm:col-span-4">
          <label
            htmlFor="product-image-alt"
            className="block text-xs font-semibold uppercase tracking-wider text-hadika-muted"
          >
            Texte alternatif (SEO / accessibilité)
          </label>
          <input
            id="product-image-alt"
            type="text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder={productName}
            className="mt-1.5 w-full rounded-xl border border-hadika-green/20 bg-white px-3 py-2 text-sm focus:border-hadika-green focus:outline-none"
          />
        </div>

        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-hadika-green px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-hadika-green-dark disabled:opacity-60"
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            {isPending ? "Envoi..." : "Téléverser"}
          </button>
        </div>
      </form>

      <div className="mt-6 space-y-3">
        {images.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-hadika-green/25 p-6 text-center text-sm text-hadika-muted">
            Aucune photo associée. Le visuel provisoire par défaut sera affiché
            sur le site public.
          </p>
        ) : (
          images.map((img, index) => (
            <div
              key={img.id}
              className="flex flex-col gap-4 rounded-2xl border border-hadika-green/10 p-3 sm:flex-row sm:items-center"
            >
              <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-hadika-cream">
                <Image
                  src={getProductImageUrl(img.storage_path)}
                  alt={img.alt_text || productName}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
                {index === 0 && (
                  <span className="absolute left-1 top-1 rounded bg-hadika-green px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    Principale
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-hadika-muted">
                  Texte alternatif
                </label>
                <input
                  type="text"
                  defaultValue={img.alt_text}
                  onBlur={(e) => handleAltBlur(img, e.target.value)}
                  className="mt-1 w-full rounded-lg border border-hadika-green/15 px-3 py-1.5 text-sm focus:border-hadika-green focus:outline-none"
                />
                <p className="mt-1 truncate font-mono text-[11px] text-hadika-muted">
                  {img.storage_path}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleMove(img.id, "up")}
                  disabled={isPending || index === 0}
                  aria-label="Monter l'image"
                  className="rounded-lg border border-hadika-green/15 p-2 text-hadika-muted transition hover:bg-hadika-cream disabled:opacity-40"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(img.id, "down")}
                  disabled={isPending || index === images.length - 1}
                  aria-label="Descendre l'image"
                  className="rounded-lg border border-hadika-green/15 p-2 text-hadika-muted transition hover:bg-hadika-cream disabled:opacity-40"
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(img)}
                  disabled={isPending}
                  aria-label="Supprimer l'image"
                  className="rounded-lg border border-red-200 p-2 text-red-700 transition hover:bg-red-50 disabled:opacity-40"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        variant="danger"
        title="Supprimer cette image ?"
        description="Cette photo sera retirée de la fiche produit (et supprimée du stockage Supabase s'il s'agit d'un fichier téléversé)."
        confirmLabel="Supprimer"
        loading={isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleDelete}
      />
    </section>
  );
}
