"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Archive,
  ArchiveRestore,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import {
  deleteProductPermanently,
  setProductArchived,
  toggleProductPublished,
} from "@/lib/actions/products";
import { AvailabilityBadge } from "@/components/ui/AvailabilityBadge";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { getProductImageUrl } from "@/lib/supabase/storage";
import { cn, formatPriceFCFA } from "@/lib/utils";
import type { ProductWithDetails } from "@/types/database";

type FilterTab = "active" | "published" | "draft" | "archived" | "all";

interface ProductListProps {
  products: ProductWithDetails[];
}

export function ProductList({ products }: ProductListProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [tab, setTab] = useState<FilterTab>("active");
  const [query, setQuery] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [pendingArchive, setPendingArchive] =
    useState<ProductWithDetails | null>(null);
  const [pendingDelete, setPendingDelete] =
    useState<ProductWithDetails | null>(null);

  const counts = {
    active: products.filter((p) => p.archived_at === null).length,
    published: products.filter((p) => p.archived_at === null && p.is_published)
      .length,
    draft: products.filter((p) => p.archived_at === null && !p.is_published)
      .length,
    archived: products.filter((p) => p.archived_at !== null).length,
    all: products.length,
  };

  const filtered = products.filter((p) => {
    if (tab === "active" && p.archived_at !== null) return false;
    if (tab === "published" && (p.archived_at !== null || !p.is_published))
      return false;
    if (tab === "draft" && (p.archived_at !== null || p.is_published))
      return false;
    if (tab === "archived" && p.archived_at === null) return false;

    const q = query.trim().toLowerCase();
    if (q) {
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        (p.categories?.name.toLowerCase().includes(q) ?? false)
      );
    }
    return true;
  });

  const handleTogglePublish = (p: ProductWithDetails) => {
    setFeedback(null);
    startTransition(async () => {
      const result = await toggleProductPublished(p.id, !p.is_published);
      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }
      setFeedback({ type: "success", text: result.message || "Mis à jour." });
      router.refresh();
    });
  };

  const handleArchiveToggle = (p: ProductWithDetails, archive: boolean) => {
    setFeedback(null);
    startTransition(async () => {
      const result = await setProductArchived(p.id, archive);
      setPendingArchive(null);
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
      const result = await deleteProductPermanently(pendingDelete.id);
      setPendingDelete(null);
      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }
      setFeedback({ type: "success", text: result.message || "Supprimé." });
      router.refresh();
    });
  };

  const tabs: Array<{ id: FilterTab; label: string; count: number }> = [
    { id: "active", label: "Actifs", count: counts.active },
    { id: "published", label: "Publiés", count: counts.published },
    { id: "draft", label: "Brouillons", count: counts.draft },
    { id: "archived", label: "Archivés", count: counts.archived },
    { id: "all", label: "Tous", count: counts.all },
  ];

  return (
    <div className="space-y-5">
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

      <div className="flex flex-col gap-3 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-hadika-green/10 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1.5" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                tab === t.id
                  ? "bg-hadika-green text-white"
                  : "bg-hadika-cream text-hadika-ink hover:bg-hadika-green/10"
              )}
            >
              {t.label} ({t.count})
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-hadika-muted"
            aria-hidden="true"
          />
          <label htmlFor="admin-product-search" className="sr-only">
            Rechercher un produit
          </label>
          <input
            id="admin-product-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrer par nom, marque..."
            className="w-full rounded-full border border-hadika-green/20 bg-hadika-cream/50 py-2 pl-9 pr-4 text-sm focus:border-hadika-green focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 text-center text-sm text-hadika-muted ring-1 ring-hadika-green/10">
          Aucun produit dans cette vue.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => {
            const imgUrl = getProductImageUrl(p.product_images[0]?.storage_path);
            const isArchived = p.archived_at !== null;
            return (
              <div
                key={p.id}
                className="flex flex-col gap-4 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-hadika-green/10 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-2xl bg-hadika-cream">
                    <Image
                      src={imgUrl}
                      alt={p.product_images[0]?.alt_text || p.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/produits/${p.id}`}
                        className="truncate font-semibold text-hadika-ink hover:text-hadika-green"
                      >
                        {p.name}
                      </Link>
                      {p.is_featured && (
                        <span
                          title="Produit phare"
                          className="inline-flex items-center gap-1 rounded-full bg-hadika-gold/30 px-2 py-0.5 text-[11px] font-semibold text-hadika-ink"
                        >
                          <Star className="h-3 w-3" aria-hidden="true" />
                          Phare
                        </span>
                      )}
                      {isArchived ? (
                        <span className="rounded-full bg-stone-200 px-2.5 py-0.5 text-[11px] font-semibold text-stone-700">
                          Archivé
                        </span>
                      ) : (
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                            p.is_published
                              ? "bg-hadika-green text-white"
                              : "bg-stone-200 text-stone-700"
                          )}
                        >
                          {p.is_published ? "Publié" : "Brouillon"}
                        </span>
                      )}
                      <AvailabilityBadge status={p.availability_status} />
                    </div>
                    <p className="mt-1 text-xs text-hadika-muted">
                      <span className="font-semibold text-hadika-green">
                        {p.brand}
                      </span>{" "}
                      • {p.categories?.name ?? "Sans catégorie"} •{" "}
                      {formatPriceFCFA(p.price)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Link
                    href={`/admin/produits/${p.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-hadika-green/20 px-3 py-1.5 text-xs font-semibold text-hadika-green transition hover:bg-hadika-green/5"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    Éditer
                  </Link>
                  {!isArchived && (
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(p)}
                      disabled={isPending}
                      title={p.is_published ? "Dépublier" : "Publier"}
                      className="inline-flex items-center gap-1 rounded-lg border border-hadika-green/15 px-2.5 py-1.5 text-xs font-semibold text-hadika-ink transition hover:bg-hadika-cream disabled:opacity-40"
                    >
                      {p.is_published ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                          Dépublier
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          Publier
                        </>
                      )}
                    </button>
                  )}
                  {isArchived ? (
                    <button
                      type="button"
                      onClick={() => handleArchiveToggle(p, false)}
                      disabled={isPending}
                      title="Restaurer"
                      className="rounded-lg border border-hadika-green/15 p-1.5 text-hadika-green transition hover:bg-hadika-green/5 disabled:opacity-40"
                      aria-label={`Restaurer ${p.name}`}
                    >
                      <ArchiveRestore className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPendingArchive(p)}
                      disabled={isPending}
                      title="Archiver"
                      className="rounded-lg border border-amber-200 p-1.5 text-amber-700 transition hover:bg-amber-50 disabled:opacity-40"
                      aria-label={`Archiver ${p.name}`}
                    >
                      <Archive className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPendingDelete(p)}
                    disabled={isPending}
                    title="Supprimer définitivement"
                    className="rounded-lg border border-red-200 p-1.5 text-red-700 transition hover:bg-red-50 disabled:opacity-40"
                    aria-label={`Supprimer ${p.name}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingArchive)}
        variant="warning"
        title="Archiver ce produit ?"
        description={
          pendingArchive
            ? `Le produit « ${pendingArchive.name} » sera dépublié et déplacé dans les archives. Vous pourrez le restaurer à tout moment.`
            : ""
        }
        confirmLabel="Archiver"
        loading={isPending}
        onCancel={() => setPendingArchive(null)}
        onConfirm={() => {
          if (pendingArchive) handleArchiveToggle(pendingArchive, true);
        }}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        variant="danger"
        title="Suppression définitive"
        description={
          pendingDelete
            ? `Êtes-vous sûr de vouloir supprimer définitivement « ${pendingDelete.name} » ainsi que ses images stockées ? Cette action est irréversible.`
            : ""
        }
        confirmLabel="Supprimer définitivement"
        loading={isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
