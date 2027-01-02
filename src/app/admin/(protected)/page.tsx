import Link from "next/link";
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  FolderKanban,
  Package,
  Plus,
} from "lucide-react";
import { AvailabilityBadge } from "@/components/ui/AvailabilityBadge";
import { getAdminDashboardStats } from "@/lib/queries/admin";
import { formatPriceFCFA } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardStats();

  const cards = [
    {
      label: "Produits actifs",
      value: stats.totalProducts,
      sub: `${stats.draftProducts} brouillon(s)`,
      icon: Package,
      color: "text-hadika-green bg-hadika-green/10",
    },
    {
      label: "Produits publiés",
      value: stats.publishedProducts,
      sub: "Visibles sur le catalogue",
      icon: CheckCircle2,
      color: "text-hadika-green bg-hadika-leaf/20",
    },
    {
      label: "Indisponibles",
      value: stats.outOfStockProducts,
      sub: "En attente de réassort",
      icon: AlertTriangle,
      color: "text-amber-800 bg-amber-100",
    },
    {
      label: "Catégories actives",
      value: stats.activeCategories,
      sub: `${stats.totalCategories} au total`,
      icon: FolderKanban,
      color: "text-hadika-green bg-hadika-gold/30",
    },
    {
      label: "Produits archivés",
      value: stats.archivedProducts,
      sub: "Restaurables à tout moment",
      icon: Archive,
      color: "text-stone-700 bg-stone-200",
    },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-hadika-green">
            Tableau de bord
          </h1>
          <p className="mt-1 text-sm text-hadika-muted">
            Vue d&apos;ensemble du catalogue HADIKA et raccourcis de gestion.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/categories"
            className="inline-flex items-center gap-2 rounded-full border border-hadika-green/25 bg-white px-4 py-2.5 text-sm font-semibold text-hadika-green transition hover:bg-hadika-green/5"
          >
            <FolderKanban className="h-4 w-4" aria-hidden="true" />
            Gérer les catégories
          </Link>
          <Link
            href="/admin/produits/nouveau"
            className="inline-flex items-center gap-2 rounded-full bg-hadika-green px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-hadika-green-dark"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nouveau produit
          </Link>
        </div>
      </header>

      <section
        aria-label="Statistiques du catalogue"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5"
      >
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-hadika-green/10"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-hadika-muted">
                  {card.label}
                </span>
                <span className={`rounded-xl p-2 ${card.color}`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-bold text-hadika-ink">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-hadika-muted">{card.sub}</p>
            </div>
          );
        })}
      </section>

      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-hadika-green/10">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-hadika-green">
            Produits récemment modifiés
          </h2>
          <Link
            href="/admin/produits"
            className="text-sm font-semibold text-hadika-green hover:underline"
          >
            Voir tout
          </Link>
        </div>

        {stats.recentProducts.length === 0 ? (
          <p className="mt-4 text-sm text-hadika-muted">
            Aucun produit enregistré pour le moment.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-hadika-green/10">
            {stats.recentProducts.map((product) => (
              <li
                key={product.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5"
              >
                <div>
                  <Link
                    href={`/admin/produits/${product.id}`}
                    className="font-semibold text-hadika-ink hover:text-hadika-green"
                  >
                    {product.name}
                  </Link>
                  <p className="text-xs text-hadika-muted">
                    {product.brand} •{" "}
                    {product.categories?.name ?? "Sans catégorie"} •{" "}
                    {formatPriceFCFA(product.price)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-hadika-cream px-2.5 py-1 text-xs font-semibold text-hadika-ink">
                    {product.is_published ? "Publié" : "Brouillon"}
                  </span>
                  <AvailabilityBadge status={product.availability_status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
