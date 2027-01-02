import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { AvailabilityBadge } from "@/components/ui/AvailabilityBadge";
import { getProductImageUrl } from "@/lib/supabase/storage";
import { formatPriceFCFA } from "@/lib/utils";
import type { ProductWithDetails } from "@/types/database";

interface ProductCardProps {
  product: ProductWithDetails;
}

export function ProductCard({ product }: ProductCardProps) {
  const mainImage = product.product_images[0];
  const imageUrl = getProductImageUrl(mainImage?.storage_path);
  const imageAlt = mainImage?.alt_text?.trim() || product.name;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-hadika-green/10 transition hover:-translate-y-0.5 hover:shadow-md">
      <Link
        href={`/catalogue/${product.slug}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-hadika-cream"
      >
        <Image
          src={imageUrl}
          alt={imageAlt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3">
          <AvailabilityBadge status={product.availability_status} />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-hadika-muted">
          <span className="font-semibold text-hadika-green">{product.brand}</span>
          {product.categories?.name && (
            <>
              <span aria-hidden="true">•</span>
              <span>{product.categories.name}</span>
            </>
          )}
        </div>

        <h3 className="mt-2 font-display text-xl font-bold text-hadika-ink">
          <Link
            href={`/catalogue/${product.slug}`}
            className="transition hover:text-hadika-green"
          >
            {product.name}
          </Link>
        </h3>

        {product.short_description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-hadika-muted">
            {product.short_description}
          </p>
        )}

        <div className="mt-auto pt-5">
          <div className="flex items-end justify-between gap-3 border-t border-hadika-green/10 pt-4">
            <p className="text-sm font-semibold text-hadika-green">
              {formatPriceFCFA(product.price)}
            </p>
            <Link
              href={`/catalogue/${product.slug}`}
              className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-hadika-green transition group-hover:gap-1.5"
            >
              Voir
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
