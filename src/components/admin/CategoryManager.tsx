"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Edit3,
  AlertCircle,
  Plus,
  Power,
  Trash2,
  X,
} from "lucide-react";
import {
  createCategory,
  deleteCategory,
  toggleCategoryActive,
  updateCategory,
  updateCategoryOrder,
} from "@/lib/actions/categories";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { slugify, cn } from "@/lib/utils";
import type { CategoryWithCounts } from "@/lib/queries/admin";

interface CategoryManagerProps {
  categories: CategoryWithCounts[];
}

export function CategoryManager({ categories }: CategoryManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Formulaire création / édition
  const [editing, setEditing] = useState<CategoryWithCounts | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);

  // Modales de confirmation
  const [pendingDelete, setPendingDelete] = useState<CategoryWithCounts | null>(
    null
  );
  const [pendingDeactivate, setPendingDeactivate] =
    useState<CategoryWithCounts | null>(null);

  const resetForm = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setDescription("");
    setDisplayOrder(String(categories.length + 1));
    setIsActive(true);
  };

  const startEdit = (cat: CategoryWithCounts) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description);
    setDisplayOrder(String(cat.display_order));
    setIsActive(cat.is_active);
    setFeedback(null);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    const formData = new FormData();
    formData.set("name", name);
    formData.set("slug", slug || slugify(name));
    formData.set("description", description);
    formData.set("display_order", displayOrder);
    formData.set("is_active", String(isActive));

    startTransition(async () => {
      const result = editing
        ? await updateCategory(editing.id, formData)
        : await createCategory(formData);

      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }

      setFeedback({
        type: "success",
        text: result.message || "Enregistré.",
      });
      resetForm();
      router.refresh();
    });
  };

  const handleToggleClick = (cat: CategoryWithCounts) => {
    setFeedback(null);
    // Avertissement obligatoire si la désactivation concerne des produits publiés
    if (cat.is_active && cat.published_products > 0) {
      setPendingDeactivate(cat);
      return;
    }
    executeToggle(cat, !cat.is_active);
  };

  const executeToggle = (cat: CategoryWithCounts, nextActive: boolean) => {
    startTransition(async () => {
      const result = await toggleCategoryActive(cat.id, nextActive);
      setPendingDeactivate(null);
      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }
      setFeedback({ type: "success", text: result.message || "Statut mis à jour." });
      router.refresh();
    });
  };

  const executeDelete = () => {
    if (!pendingDelete) return;
    startTransition(async () => {
      const result = await deleteCategory(pendingDelete.id);
      setPendingDelete(null);
      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }
      setFeedback({ type: "success", text: result.message || "Catégorie supprimée." });
      if (editing?.id === pendingDelete.id) {
        resetForm();
      }
      router.refresh();
    });
  };

  const handleReorder = (cat: CategoryWithCounts, delta: number) => {
    const nextOrder = Math.max(0, cat.display_order + delta);
    startTransition(async () => {
      const result = await updateCategoryOrder(cat.id, nextOrder);
      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }
      router.refresh();
    });
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <section className="lg:col-span-5">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-hadika-green/10">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-hadika-green">
              {editing ? "Modifier la catégorie" : "Nouvelle catégorie"}
            </h2>
            {editing && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-hadika-muted hover:bg-hadika-cream"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Annuler
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="cat-name"
                className="block text-sm font-semibold text-hadika-ink"
              >
                Nom *
              </label>
              <input
                id="cat-name"
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editing) {
                    setSlug(slugify(e.target.value));
                  }
                }}
                placeholder="ex. Infusions"
                className="mt-1.5 w-full rounded-xl border border-hadika-green/20 px-3.5 py-2.5 text-sm focus:border-hadika-green focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cat-slug"
                className="block text-sm font-semibold text-hadika-ink"
              >
                Slug (URL)
              </label>
              <input
                id="cat-slug"
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="infusions"
                className="mt-1.5 w-full rounded-xl border border-hadika-green/20 px-3.5 py-2.5 font-mono text-xs focus:border-hadika-green focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cat-description"
                className="block text-sm font-semibold text-hadika-ink"
              >
                Description
              </label>
              <textarea
                id="cat-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-hadika-green/20 px-3.5 py-2.5 text-sm focus:border-hadika-green focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="cat-order"
                  className="block text-sm font-semibold text-hadika-ink"
                >
                  Ordre
                </label>
                <input
                  id="cat-order"
                  type="number"
                  min={0}
                  max={9999}
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-hadika-green/20 px-3.5 py-2.5 text-sm focus:border-hadika-green focus:outline-none"
                />
              </div>

              <div className="flex items-end pb-2.5">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-hadika-ink">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 rounded border-hadika-green/30 text-hadika-green focus:ring-hadika-green"
                  />
                  Active
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-hadika-green px-5 py-3 text-sm font-semibold text-white transition hover:bg-hadika-green-dark disabled:opacity-60"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {isPending
                ? "Enregistrement..."
                : editing
                  ? "Mettre à jour"
                  : "Créer la catégorie"}
            </button>
          </form>
        </div>
      </section>

      <section className="lg:col-span-7">
        {feedback && (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={cn(
              "mb-4 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm ring-1",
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

        <div className="space-y-3">
          {categories.length === 0 ? (
            <div className="rounded-3xl bg-white p-8 text-center text-sm text-hadika-muted ring-1 ring-hadika-green/10">
              Aucune catégorie pour le moment. Créez votre première catégorie à
              gauche.
            </div>
          ) : (
            categories.map((cat) => (
              <div
                key={cat.id}
                className="flex flex-col justify-between gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-hadika-green/10 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-hadika-ink">{cat.name}</h3>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        cat.is_active
                          ? "bg-hadika-green/10 text-hadika-green"
                          : "bg-stone-200 text-stone-700"
                      )}
                    >
                      {cat.is_active ? "Active" : "Inactive"}
                    </span>
                    <span className="font-mono text-[11px] text-hadika-muted">
                      ordre {cat.display_order}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-hadika-muted">
                    /{cat.slug}
                  </p>
                  <p className="mt-1 text-xs text-hadika-muted">
                    {cat.total_products} produit(s) au total •{" "}
                    {cat.published_products} publié(s)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleReorder(cat, -1)}
                    disabled={isPending || cat.display_order <= 0}
                    aria-label={`Avancer ${cat.name}`}
                    className="rounded-lg border border-hadika-green/15 p-2 text-hadika-muted transition hover:bg-hadika-cream hover:text-hadika-green disabled:opacity-40"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReorder(cat, 1)}
                    disabled={isPending}
                    aria-label={`Reculer ${cat.name}`}
                    className="rounded-lg border border-hadika-green/15 p-2 text-hadika-muted transition hover:bg-hadika-cream hover:text-hadika-green disabled:opacity-40"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(cat)}
                    disabled={isPending}
                    aria-label={`Modifier ${cat.name}`}
                    className="rounded-lg border border-hadika-green/15 p-2 text-hadika-green transition hover:bg-hadika-green/5 disabled:opacity-40"
                  >
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleClick(cat)}
                    disabled={isPending}
                    title={cat.is_active ? "Désactiver" : "Activer"}
                    aria-label={
                      cat.is_active
                        ? `Désactiver ${cat.name}`
                        : `Activer ${cat.name}`
                    }
                    className="rounded-lg border border-hadika-green/15 p-2 text-amber-700 transition hover:bg-amber-50 disabled:opacity-40"
                  >
                    <Power className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(cat)}
                    disabled={isPending}
                    aria-label={`Supprimer ${cat.name}`}
                    className="rounded-lg border border-red-200 p-2 text-red-700 transition hover:bg-red-50 disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(pendingDeactivate)}
        variant="warning"
        title="Catégorie contenant des produits publiés"
        description={
          pendingDeactivate
            ? `Attention : la catégorie « ${pendingDeactivate.name} » contient actuellement ${pendingDeactivate.published_products} produit(s) publié(s). Elle ne sera plus proposée dans les filtres du catalogue public. Souhaitez-vous vraiment la désactiver ?`
            : ""
        }
        confirmLabel="Désactiver malgré tout"
        loading={isPending}
        onCancel={() => setPendingDeactivate(null)}
        onConfirm={() => {
          if (pendingDeactivate) executeToggle(pendingDeactivate, false);
        }}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        variant="danger"
        title="Supprimer cette catégorie ?"
        description={
          pendingDelete
            ? pendingDelete.total_products > 0
              ? `La catégorie « ${pendingDelete.name} » contient encore ${pendingDelete.total_products} produit(s). La suppression échouera tant que ces produits n'auront pas été déplacés vers une autre catégorie ou supprimés.`
              : `Êtes-vous sûr de vouloir supprimer définitivement la catégorie « ${pendingDelete.name} » ?`
            : ""
        }
        confirmLabel="Supprimer"
        loading={isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={executeDelete}
      />
    </div>
  );
}
