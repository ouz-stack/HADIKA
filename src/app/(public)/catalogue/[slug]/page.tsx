import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight, Package, Tag } from "lucide-react";
import { AvailabilityBadge } from "@/components/ui/AvailabilityBadge";
import { ProductGallery } from "@/components/catalog/ProductGallery";
import { WhatsAppOrderButton } from "@/components/catalog/WhatsAppOrderButton";
import {
  getPublishedProductBySlug,
  getSiteSettings,
} from "@/lib/queries/public";
import { buildProductJsonLd, safeJsonLd } from "@/lib/seo";
import { getProductImageUrl } from "@/lib/supabase/storage";
import { formatPriceFCFA } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);

  if (!product) {
    return {
      title: "Produit introuvable",
      robots: { index: false, follow: false },
    };
  }

  const title = `${product.name} — ${product.brand}`;
  const description =
    product.short_description ||
    product.description.slice(0, 155) ||
    `Découvrez ${product.name} (${product.brand}) proposé par HADIKA.`;
  const ogImage = getProductImageUrl(product.product_images[0]?.storage_path);

  return {
    title,
    description,
    alternates: { canonical: `/catalogue/${product.slug}` },
    openGraph: {
      type: "website",
      title: `${title} | HADIKA`,
      description,
      url: `/catalogue/${product.slug}`,
      images: [
        {
          url: ogImage,
          alt: product.product_images[0]?.alt_text || product.name,
        },
      ],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([
    getPublishedProductBySlug(slug),
    getSiteSettings(),
  ]);

  if (!product) {
    notFound();
  }

  const productJsonLd = buildProductJsonLd(product, settings);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(productJsonLd) }}
      />
      <nav aria-label="Fil d'Ariane" className="mb-6">
        <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-hadika-muted">
          <li>
            <Link href="/" className="hover:text-hadika-green">
              Accueil
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li>
            <Link href="/catalogue" className="hover:text-hadika-green">
              Catalogue
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li className="text-hadika-ink" aria-current="page">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <ProductGallery
            productName={product.name}
            images={product.product_images}
          />
        </div>

        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-hadika-green/10 px-3 py-1 text-xs font-semibold text-hadika-green">
              {product.brand}
            </span>
            {product.categories?.name && (
              <Link
                href={`/catalogue?categorie=${encodeURIComponent(product.categories.slug)}`}
                className="rounded-full bg-white px-3 py-1 text-xs font-medium text-hadika-muted ring-1 ring-hadika-green/15 transition hover:text-hadika-green"
              >
                {product.categories.name}
              </Link>
            )}
            <AvailabilityBadge status={product.availability_status} />
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold text-hadika-green sm:text-4xl">
            {product.name}
          </h1>

          {product.short_description && (
            <p className="mt-3 text-base font-medium leading-relaxed text-hadika-ink">
              {product.short_description}
            </p>
          )}

          <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-hadika-green/10">
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <Tag
                  className="mt-0.5 h-5 w-5 shrink-0 text-hadika-leaf"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-hadika-muted">
                    Prix
                  </dt>
                  <dd className="mt-0.5 text-lg font-bold text-hadika-green">
                    {formatPriceFCFA(product.price)}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Package
                  className="mt-0.5 h-5 w-5 shrink-0 text-hadika-leaf"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-hadika-muted">
                    Format / conditionnement
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-hadika-ink">
                    {product.format?.trim() || "À confirmer"}
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          <WhatsAppOrderButton
            className="mt-6"
            whatsappNumber={settings.whatsapp_number}
            productName={product.name}
            brand={product.brand}
            availabilityStatus={product.availability_status}
          />

          {product.description && (
            <section
              className="mt-8 border-t border-hadika-green/15 pt-6"
              aria-labelledby="product-description-heading"
            >
              <h2
                id="product-description-heading"
                className="font-display text-xl font-bold text-hadika-green"
              >
                Description
              </h2>
              <div className="mt-3 space-y-3 whitespace-pre-line text-sm leading-relaxed text-hadika-muted sm:text-base">
                {product.description}
              </div>
            </section>
          )}

          <div className="mt-8">
            <Link
              href="/catalogue"
              className="inline-flex items-center gap-2 text-sm font-semibold text-hadika-green transition hover:gap-2.5"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Retour au catalogue
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
