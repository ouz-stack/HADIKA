"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/database";

interface CatalogFiltersProps {
  categories: Category[];
  initialSearch: string;
  initialCategorySlug: string;
}

export function CatalogFilters({
  categories,
  initialSearch,
  initialCategorySlug,
}: CatalogFiltersProps) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);
  const [isPending, startTransition] = useTransition();

  const navigate = (nextSearch: string, nextCategorySlug: string) => {
    const params = new URLSearchParams();
    const trimmed = nextSearch.trim();
    if (trimmed) params.set("q", trimmed);
    if (nextCategorySlug) params.set("categorie", nextCategorySlug);
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/catalogue?${qs}` : "/catalogue");
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigate(search, initialCategorySlug);
  };

  const handleReset = () => {
    setSearch("");
    navigate("", "");
  };

  const hasFilters =
    Boolean(initialSearch.trim()) || Boolean(initialCategorySlug);

  return (
    <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-hadika-green/10 sm:p-5">
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Rechercher un produit"
        className="flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-hadika-muted"
            aria-hidden="true"
          />
          <label htmlFor="catalog-search" className="sr-only">
            Rechercher un produit par nom
          </label>
          <input
            id="catalog-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un produit (ex. Quinquiliba, Café)..."
            className="w-full rounded-full border border-hadika-green/20 bg-hadika-cream/50 py-2.5 pl-10 pr-4 text-sm text-hadika-ink placeholder:text-hadika-muted/80 focus:border-hadika-green focus:bg-white focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex flex-1 items-center justify-center rounded-full bg-hadika-green px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-hadika-green-dark disabled:opacity-60 sm:flex-none"
          >
            Rechercher
          </button>
          {hasFilters && (
            <button
              type="button"
              onClick={handleReset}
              disabled={isPending}
              className="inline-flex items-center gap-1 rounded-full border border-hadika-green/20 px-4 py-2.5 text-sm font-semibold text-hadika-green transition hover:bg-hadika-green/5 disabled:opacity-60"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Réinitialiser
            </button>
          )}
        </div>
      </form>

      {categories.length > 0 && (
        <div
          className="mt-4 flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filtrer par catégorie"
        >
          <button
            type="button"
            onClick={() => navigate(search, "")}
            disabled={isPending}
            aria-pressed={initialCategorySlug === ""}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
              initialCategorySlug === ""
                ? "bg-hadika-green text-white"
                : "bg-hadika-cream text-hadika-ink hover:bg-hadika-green/10 hover:text-hadika-green"
            )}
          >
            Toutes les catégories
          </button>
          {categories.map((cat) => {
            const active = initialCategorySlug === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate(search, cat.slug)}
                disabled={isPending}
                aria-pressed={active}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                  active
                    ? "bg-hadika-green text-white"
                    : "bg-hadika-cream text-hadika-ink hover:bg-hadika-green/10 hover:text-hadika-green"
                )}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
