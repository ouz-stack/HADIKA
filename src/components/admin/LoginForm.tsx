"use client";

import { useActionState } from "react";
import { AlertCircle, Lock } from "lucide-react";
import { loginAdmin, type AuthActionState } from "@/lib/actions/auth";

const INITIAL_STATE: AuthActionState = {};

interface LoginFormProps {
  initialErrorMessage?: string;
}

export function LoginForm({ initialErrorMessage }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    loginAdmin,
    INITIAL_STATE
  );

  const errorMessage = state.error || initialErrorMessage;

  return (
    <form action={formAction} className="space-y-4">
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl bg-red-50 p-3.5 text-sm text-red-800 ring-1 ring-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="admin-email"
          className="block text-sm font-semibold text-hadika-ink"
        >
          Adresse email
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="admin@exemple.com"
          className="mt-1.5 w-full rounded-xl border border-hadika-green/20 bg-white px-4 py-2.5 text-sm text-hadika-ink placeholder:text-hadika-muted/70 focus:border-hadika-green focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="block text-sm font-semibold text-hadika-ink"
        >
          Mot de passe
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="••••••••"
          className="mt-1.5 w-full rounded-xl border border-hadika-green/20 bg-white px-4 py-2.5 text-sm text-hadika-ink placeholder:text-hadika-muted/70 focus:border-hadika-green focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-hadika-green px-5 py-3 text-sm font-semibold text-white transition hover:bg-hadika-green-dark disabled:opacity-60"
      >
        <Lock className="h-4 w-4" aria-hidden="true" />
        {isPending ? "Connexion..." : "Se connecter"}
      </button>
    </form>
  );
}
