import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/ProductForm";
import { getAdminCategories } from "@/lib/queries/admin";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const categories = await getAdminCategories();

  return (
    <div className="space-y-6">
      <header>
        <Link
          href="/admin/produits"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-hadika-green hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Retour aux produits
        </Link>
        <h1 className="mt-2 font-display text-3xl font-bold text-hadika-green">
          Nouveau produit
        </h1>
        <p className="mt-1 text-sm text-hadika-muted">
          Renseignez les informations du produit. Vous pourrez téléverser ses
          photos dès l&apos;enregistrement.
        </p>
      </header>

      <ProductForm categories={categories} />
    </div>
  );
}
