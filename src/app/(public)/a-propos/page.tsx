import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Eye, HeartHandshake, History } from "lucide-react";
import { getSiteContent, getSiteSettings } from "@/lib/queries/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "Découvrez l'histoire, la mission, la vision et les engagements de HADIKA autour de la marque Al Makhtar.",
  alternates: { canonical: "/a-propos" },
  openGraph: {
    title: "À propos | HADIKA",
    description:
      "Découvrez l'histoire, la mission, la vision et les engagements de HADIKA autour de la marque Al Makhtar.",
    url: "/a-propos",
  },
};

export default async function AboutPage() {
  const [content, settings] = await Promise.all([
    getSiteContent(),
    getSiteSettings(),
  ]);

  const sections = [
    {
      title: "Notre histoire",
      text: content.about_history,
      icon: History,
    },
    {
      title: "Notre mission",
      text: content.about_mission,
      icon: Compass,
    },
    {
      title: "Notre vision",
      text: content.about_vision,
      icon: Eye,
    },
    {
      title: "Nos engagements",
      text: content.about_commitments,
      icon: HeartHandshake,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-hadika-green/10 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-hadika-leaf">
          {settings.company_name || "HADIKA"} • {settings.default_brand || "Al Makhtar"}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-hadika-green sm:text-4xl">
          {content.about_title || "À propos de HADIKA"}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-hadika-muted sm:text-lg">
          {content.about_intro}
        </p>
      </header>

      <section
        aria-label="Présentation détaillée de HADIKA"
        className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2"
      >
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <article
              key={section.title}
              className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-hadika-green/10 sm:p-8"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-hadika-cream text-hadika-green">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold text-hadika-green">
                {section.title}
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-hadika-muted sm:text-base">
                {section.text}
              </p>
            </article>
          );
        })}
      </section>

      <section className="mt-10 rounded-3xl bg-hadika-green px-6 py-8 text-white sm:px-10 sm:py-10">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">
          Envie de découvrir nos produits ?
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-white/90 sm:text-base">
          Consultez notre catalogue ou échangez directement avec notre équipe
          pour toute question sur nos références et la disponibilité.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/catalogue"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-hadika-green transition hover:bg-hadika-cream"
          >
            Explorer le catalogue
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Nous contacter
          </Link>
        </div>
      </section>
    </div>
  );
}
