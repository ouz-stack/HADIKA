import Link from "next/link";
import { Plus } from "lucide-react";
import { ProductList } from "@/components/admin/ProductList";
import { getAdminProducts } from "@/lib/queries/admin";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await getAdminProducts();

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-hadika-green">
            Gestion des produits
          </h1>
          <p className="mt-1 text-sm text-hadika-muted">
            Créez, modifiez, publiez, archivez ou supprimez les produits de votre
            catalogue.
          </p>
        </div>

        <Link
          href="/admin/produits/nouveau"
          className="inline-flex items-center gap-2 rounded-full bg-hadika-green px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-hadika-green-dark"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nouveau produit
        </Link>
      </header>

      <ProductList products={products} />
    </div>
  );
}
