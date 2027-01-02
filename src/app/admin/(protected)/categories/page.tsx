import { CategoryManager } from "@/components/admin/CategoryManager";
import { getAdminCategories } from "@/lib/queries/admin";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await getAdminCategories();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-3xl font-bold text-hadika-green">
          Gestion des catégories
        </h1>
        <p className="mt-1 text-sm text-hadika-muted">
          Créez, organisez et activez ou désactivez les catégories du catalogue.
          Un avertissement s&apos;affiche si vous désactivez une catégorie
          contenant des produits publiés.
        </p>
      </header>

      <CategoryManager categories={categories} />
    </div>
  );
}
