import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Leaf, MessageCircle, ShieldCheck, Sparkles, Sprout } from "lucide-react";
import { ProductCard } from "@/components/catalog/ProductCard";
import {
  getPublishedProducts,
  getSiteContent,
  getSiteSettings,
} from "@/lib/queries/public";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [settings, content, featuredRes] = await Promise.all([
    getSiteSettings(),
    getSiteContent(),
    getPublishedProducts({ featuredOnly: true, limit: 6 }),
  ]);

  let highlightedProducts = featuredRes.products;
  let configured = featuredRes.configured;

  if (featuredRes.configured && !featuredRes.error && highlightedProducts.length === 0) {
    const fallbackRes = await getPublishedProducts({ limit: 6 });
    highlightedProducts = fallbackRes.products;
    configured = fallbackRes.configured;
  }

  const whatsappUrl = buildWhatsAppUrl({
    phone: settings.whatsapp_number,
    message: `${settings.whatsapp_default_message || "Bonjour"} HADIKA, je souhaite découvrir vos produits.`,
  });

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-hadika-green/10 sm:p-10 lg:grid-cols-12 lg:p-12">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full bg-hadika-cream px-3.5 py-1.5 text-xs font-semibold text-hadika-green ring-1 ring-hadika-green/10">
              <Leaf className="h-3.5 w-3.5 text-hadika-leaf" aria-hidden="true" />
              {content.home_hero_eyebrow}
            </p>
            <h1 className="mt-5 font-display text-3xl font-bold leading-tight text-hadika-green sm:text-5xl">
              {content.home_hero_title}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-hadika-muted sm:text-lg">
              {content.home_hero_subtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/catalogue"
                className="inline-flex items-center gap-2 rounded-full bg-hadika-green px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-hadika-green-dark"
              >
                {content.home_hero_cta_primary || "Découvrir le catalogue"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-hadika-green/25 bg-white px-6 py-3.5 text-sm font-semibold text-hadika-green transition hover:bg-hadika-cream"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                {content.home_hero_cta_secondary || "Commander sur WhatsApp"}
              </a>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5">
            <div className="relative flex aspect-square w-full max-w-xs items-center justify-center overflow-hidden rounded-[2rem] bg-hadika-cream p-8 ring-1 ring-hadika-gold/40 sm:max-w-sm">
              <Image
                src="/images/logo.png"
                alt={`Logo ${settings.company_name || "HADIKA"}`}
                width={260}
                height={260}
                priority
                className="h-auto w-full max-w-[220px] object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-hadika-green px-6 py-8 text-white sm:px-10 sm:py-10">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-hadika-gold">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Marque mise en avant
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
            {content.home_brand_title}
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/90 sm:text-base">
            {content.home_brand_description}
          </p>
        </div>
      </section>

      <section
        className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8"
        aria-labelledby="featured-heading"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="featured-heading"
              className="font-display text-2xl font-bold text-hadika-green sm:text-3xl"
            >
              {content.home_featured_title}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-hadika-muted sm:text-base">
              {content.home_featured_intro}
            </p>
          </div>
          <Link
            href="/catalogue"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-hadika-green transition hover:gap-2"
          >
            Voir tout le catalogue
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {!configured ? (
          <div className="mt-6 rounded-3xl bg-white p-6 text-sm text-hadika-muted ring-1 ring-hadika-green/10">
            Le catalogue sera affiché dès que les variables Supabase seront
            configurées dans <code>.env.local</code> et les migrations SQL
            exécutées.
          </div>
        ) : featuredRes.error ? (
          <div className="mt-6 rounded-3xl bg-amber-50 p-6 text-sm text-amber-900 ring-1 ring-amber-200">
            Impossible de charger les produits pour le moment. Vérifiez votre
            configuration Supabase et réessayez.
          </div>
        ) : highlightedProducts.length === 0 ? (
          <div className="mt-6 rounded-3xl bg-white p-6 text-sm text-hadika-muted ring-1 ring-hadika-green/10">
            Aucun produit publié pour le moment.
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {highlightedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section
        className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8"
        aria-labelledby="values-heading"
      >
        <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-hadika-green/10 sm:p-10">
          <div className="max-w-2xl">
            <h2
              id="values-heading"
              className="font-display text-2xl font-bold text-hadika-green sm:text-3xl"
            >
              {content.home_values_title || "Nos valeurs"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-hadika-muted sm:text-base">
              {content.home_values_intro}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                id: "value-1",
                title: content.home_value_1_title,
                text: content.home_value_1_text,
                icon: Sprout,
              },
              {
                id: "value-2",
                title: content.home_value_2_title,
                text: content.home_value_2_text,
                icon: ShieldCheck,
              },
              {
                id: "value-3",
                title: content.home_value_3_title,
                text: content.home_value_3_text,
                icon: MessageCircle,
              },
            ].map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.id}
                  className="rounded-2xl bg-hadika-cream/70 p-5 ring-1 ring-hadika-green/10"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-hadika-green shadow-sm">
                    <Icon className="h-5 w-5 text-hadika-leaf" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-hadika-green">
                    {val.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-hadika-muted">
                    {val.text}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap gap-3 border-t border-hadika-green/10 pt-6">
            <Link
              href="/a-propos"
              className="inline-flex items-center gap-2 rounded-full bg-hadika-green px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-hadika-green-dark"
            >
              En savoir plus sur HADIKA
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-hadika-green/25 bg-white px-5 py-2.5 text-sm font-semibold text-hadika-green transition hover:bg-hadika-cream"
            >
              Voir nos coordonnées
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
