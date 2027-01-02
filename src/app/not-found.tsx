import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-hadika-green/10 text-hadika-green">
        <SearchX className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1 className="mt-6 font-display text-3xl font-bold text-hadika-green">
        Page introuvable
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-hadika-muted sm:text-base">
        La page ou le produit demandé n&apos;existe pas ou n&apos;est plus
        publié dans le catalogue.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/catalogue"
          className="inline-flex items-center gap-2 rounded-full bg-hadika-green px-6 py-3 text-sm font-semibold text-white transition hover:bg-hadika-green-dark"
        >
          Voir le catalogue
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-hadika-green/20 bg-white px-6 py-3 text-sm font-semibold text-hadika-green transition hover:bg-hadika-cream"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Retour à l&apos;accueil
        </Link>
      </div>
    </main>
  );
}
