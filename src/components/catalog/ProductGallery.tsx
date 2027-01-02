"use client";

import { useState } from "react";
import Image from "next/image";
import { getProductImageUrl, PRODUCT_PLACEHOLDER_IMAGE } from "@/lib/supabase/storage";
import { cn } from "@/lib/utils";
import type { ProductImage } from "@/types/database";

interface ProductGalleryProps {
  productName: string;
  images: ProductImage[];
}

export function ProductGallery({ productName, images }: ProductGalleryProps) {
  const safeImages =
    images.length > 0
      ? images.map((img) => ({
          id: img.id,
          url: getProductImageUrl(img.storage_path),
          alt: img.alt_text?.trim() || productName,
        }))
      : [
          {
            id: "placeholder",
            url: PRODUCT_PLACEHOLDER_IMAGE,
            alt: `${productName} — visuel provisoire`,
          },
        ];

  const [selectedIndex, setSelectedIndex] = useState(0);
  const current = safeImages[selectedIndex] ?? safeImages[0];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-hadika-green/10">
        <Image
          src={current.url}
          alt={current.alt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </div>

      {safeImages.length > 1 && (
        <div
          className="grid grid-cols-4 gap-3 sm:grid-cols-5"
          role="group"
          aria-label="Miniatures des photos du produit"
        >
          {safeImages.map((img, index) => {
            const active = index === selectedIndex;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`Afficher la photo ${index + 1} sur ${safeImages.length}`}
                aria-pressed={active}
                className={cn(
                  "relative aspect-square overflow-hidden rounded-2xl bg-white ring-2 transition",
                  active
                    ? "ring-hadika-green"
                    : "ring-hadika-green/10 hover:ring-hadika-leaf"
                )}
              >
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
