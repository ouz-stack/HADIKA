import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAuthenticatedAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Connexion administrateur",
  robots: { index: false, follow: false },
};

interface AdminLoginPageProps {
  searchParams: Promise<{ error?: string | string[] }>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const existing = await getAuthenticatedAdmin();
  if (existing) {
    redirect("/admin");
  }

  const params = await searchParams;
  const errorCode = Array.isArray(params.error)
    ? params.error[0]
    : params.error;

  const initialErrorMessage =
    errorCode === "config"
      ? "Supabase n'est pas encore configuré (.env.local)."
      : errorCode === "unauthorized"
        ? "Connexion administrateur requise pour accéder à cet espace."
        : undefined;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-hadika-cream px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Image
            src="/images/logo.png"
            alt="Logo HADIKA"
            width={64}
            height={64}
            priority
            className="mx-auto h-16 w-16 rounded-full border border-hadika-green/15 bg-white object-contain p-1"
          />
          <h1 className="mt-4 font-display text-3xl font-bold text-hadika-green">
            Espace administrateur
          </h1>
          <p className="mt-2 text-sm text-hadika-muted">
            Accès réservé aux administrateurs autorisés de HADIKA.
          </p>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-hadika-green/10 sm:p-8">
          <LoginForm initialErrorMessage={initialErrorMessage} />
        </div>

        <p className="mt-6 text-center text-xs text-hadika-muted">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-semibold text-hadika-green hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Retour au site public
          </Link>
        </p>
      </div>
    </main>
  );
}
