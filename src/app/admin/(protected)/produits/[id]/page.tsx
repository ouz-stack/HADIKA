import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, ExternalLink } from "lucide-react";
import { ImageManager } from "@/components/admin/ImageManager";
import { ProductForm } from "@/components/admin/ProductForm";
import { getAdminCategories, getAdminProductById } from "@/lib/queries/admin";

export const dynamic = "force-dynamic";

interface EditProductPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string | string[] }>;
}

export default async function EditProductPage({
  params,
  searchParams,
}: EditProductPageProps) {
  const { id } = await params;
  const query = await searchParams;
  const justCreated =
    (Array.isArray(query.created) ? query.created[0] : query.created) === "1";

  const [product, categories] = await Promise.all([
    getAdminProductById(id),
    getAdminCategories(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            href="/admin/produits"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-hadika-green hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Retour aux produits
          </Link>
          <h1 className="mt-2 font-display text-3xl font-bold text-hadika-green">
            {product.name}
          </h1>
          <p className="mt-1 text-sm text-hadika-muted">
            {product.brand} •{" "}
            {product.archived_at
              ? "Archivé"
              : product.is_published
                ? "Publié sur le site"
                : "Brouillon (masqué du public)"}
          </p>
        </div>

        {product.is_published && !product.archived_at && (
          <Link
            href={`/catalogue/${product.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-hadika-green/25 bg-white px-4 py-2 text-xs font-semibold text-hadika-green transition hover:bg-hadika-green/5"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Voir la fiche publique
          </Link>
        )}
      </header>

      {justCreated && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl bg-hadika-green/10 px-4 py-3 text-sm text-hadika-green ring-1 ring-hadika-green/20"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Produit créé avec succès ! Vous pouvez maintenant ajouter des photos
            ci-dessous.
          </span>
        </div>
      )}

      <ProductForm categories={categories} product={product} />

      <ImageManager
        productId={product.id}
        productName={product.name}
        images={product.product_images}
      />
    </div>
  );
}
