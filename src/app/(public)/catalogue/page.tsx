import type { Metadata } from "next";
import { Suspense } from "react";
import { PackageSearch } from "lucide-react";
import { CatalogFilters } from "@/components/catalog/CatalogFilters";
import { ProductCard } from "@/components/catalog/ProductCard";
import {
  getActiveCategories,
  getPublishedProducts,
  getSiteContent,
} from "@/lib/queries/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catalogue",
  description:
    "Parcourez le catalogue HADIKA et les infusions Al Makhtar. Recherchez par nom, filtrez par catégorie et commandez sur WhatsApp.",
  alternates: { canonical: "/catalogue" },
  openGraph: {
    title: "Catalogue | HADIKA",
    description:
      "Parcourez le catalogue HADIKA et les infusions Al Makhtar. Recherchez par nom, filtrez par catégorie et commandez sur WhatsApp.",
    url: "/catalogue",
  },
};

interface CataloguePageProps {
  searchParams: Promise<{
    q?: string | string[];
    categorie?: string | string[];
  }>;
}

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0]?.trim() ?? "";
  return value?.trim() ?? "";
}

export default async function CataloguePage({
  searchParams,
}: CataloguePageProps) {
  const params = await searchParams;
  const search = firstParam(params.q);
  const categorySlug = firstParam(params.categorie);

  const [content, categoriesRes] = await Promise.all([
    getSiteContent(),
    getActiveCategories(),
  ]);

  const selectedCategory = categorySlug
    ? categoriesRes.categories.find((c) => c.slug === categorySlug) ?? null
    : null;

  const productsRes = await getPublishedProducts({
    search,
    categoryId: selectedCategory?.id,
  });

  const unknownCategoryFilter =
    Boolean(categorySlug) &&
    categoriesRes.configured &&
    !categoriesRes.error &&
    !selectedCategory;

  const visibleProducts = unknownCategoryFilter ? [] : productsRes.products;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-hadika-leaf">
          Al Makhtar &amp; sélections HADIKA
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-hadika-green sm:text-4xl">
          {content.catalog_title || "Notre catalogue"}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-hadika-muted">
          {content.catalog_intro}
        </p>
      </header>

      <div className="mt-8">
        <Suspense
          fallback={
            <div className="h-28 animate-pulse rounded-3xl bg-white/70" />
          }
        >
          <CatalogFilters
            categories={categoriesRes.categories}
            initialSearch={search}
            initialCategorySlug={selectedCategory?.slug ?? ""}
          />
        </Suspense>
      </div>

      {!productsRes.configured ? (
        <div className="mt-8 rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-hadika-green/10">
          <PackageSearch
            className="mx-auto h-10 w-10 text-hadika-muted"
            aria-hidden="true"
          />
          <h2 className="mt-4 text-lg font-semibold text-hadika-ink">
            Connexion Supabase requise
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-hadika-muted">
            Configurez <code>.env.local</code> et exécutez les migrations SQL de
            l&apos;Étape 2 pour afficher les produits publiés.
          </p>
        </div>
      ) : productsRes.error || categoriesRes.error ? (
        <div className="mt-8 rounded-3xl bg-amber-50 p-8 text-center text-sm text-amber-900 ring-1 ring-amber-200">
          Une erreur est survenue lors du chargement du catalogue. Veuillez
          réessayer dans un instant.
        </div>
      ) : visibleProducts.length === 0 ? (
        <div className="mt-8 rounded-3xl bg-white p-10 text-center shadow-sm ring-1 ring-hadika-green/10">
          <PackageSearch
            className="mx-auto h-10 w-10 text-hadika-leaf"
            aria-hidden="true"
          />
          <h2 className="mt-4 text-lg font-semibold text-hadika-ink">
            Aucun produit trouvé
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-hadika-muted">
            {search || categorySlug
              ? "Aucun produit publié ne correspond à votre recherche ou à ce filtre."
              : "Aucun produit n'est encore publié dans le catalogue."}
          </p>
        </div>
      ) : (
        <>
          <p className="mt-6 text-sm font-medium text-hadika-muted">
            {visibleProducts.length} produit
            {visibleProducts.length > 1 ? "s" : ""} affiché
            {visibleProducts.length > 1 ? "s" : ""}
            {selectedCategory ? ` dans « ${selectedCategory.name} »` : ""}
            {search ? ` pour « ${search} »` : ""}
          </p>

          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
