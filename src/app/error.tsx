"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface ErrorPageProps {
  reset: () => void;
}

export default function ErrorPage({ reset }: ErrorPageProps) {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-800">
        <AlertTriangle className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1 className="mt-6 font-display text-3xl font-bold text-hadika-green">
        Une erreur est survenue
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-hadika-muted sm:text-base">
        La page n&apos;a pas pu être affichée correctement. Vous pouvez
        réessayer ou revenir à l&apos;accueil.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-full bg-hadika-green px-6 py-3 text-sm font-semibold text-white transition hover:bg-hadika-green-dark"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Réessayer
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-hadika-green/20 bg-white px-6 py-3 text-sm font-semibold text-hadika-green transition hover:bg-hadika-cream"
        >
          Retour à l&apos;accueil
        </Link>
      </div>
    </main>
  );
}
