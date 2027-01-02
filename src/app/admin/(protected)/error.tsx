"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface AdminErrorProps {
  reset: () => void;
}

export default function AdminErrorPage({ reset }: AdminErrorProps) {
  return (
    <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-hadika-green/10">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-800">
        <AlertTriangle className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="mt-5 font-display text-2xl font-bold text-hadika-green">
        Impossible de charger cette section
      </h1>
      <p className="mt-2 text-sm text-hadika-muted">
        Vérifiez votre connexion à Supabase et réessayez.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-full bg-hadika-green px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-hadika-green-dark"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Réessayer
        </button>
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 rounded-full border border-hadika-green/20 px-5 py-2.5 text-sm font-semibold text-hadika-green transition hover:bg-hadika-cream"
        >
          Tableau de bord
        </Link>
      </div>
    </div>
  );
}
