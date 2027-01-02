"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  X,
} from "lucide-react";
import { logoutAdmin } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

interface AdminShellProps {
  adminName: string;
  adminEmail: string;
  children: React.ReactNode;
}

const ADMIN_LINKS = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { href: "/admin/produits", label: "Produits", icon: Package, exact: false },
  { href: "/admin/categories", label: "Catégories", icon: FolderKanban, exact: false },
  { href: "/admin/contenus", label: "Contenus & Contact", icon: FileText, exact: false },
] as const;

export function AdminShell({
  adminName,
  adminEmail,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <Link
          href="/admin"
          className="flex items-center gap-2.5"
          onClick={() => setSidebarOpen(false)}
        >
          <Image
            src="/images/logo.png"
            alt="Logo HADIKA"
            width={36}
            height={36}
            className="h-9 w-9 rounded-full bg-white object-contain p-0.5"
          />
          <div>
            <p className="font-display text-lg font-bold leading-none text-white">
              HADIKA
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-hadika-gold">
              Administration
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Fermer la navigation"
          className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Navigation administration" className="flex-1 space-y-1 px-3 py-5">
        {ADMIN_LINKS.map((link) => {
          const Icon = link.icon;
          const active = isActive(link.href, link.exact);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition",
                active
                  ? "bg-white text-hadika-green shadow-sm"
                  : "text-white/85 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {link.label}
            </Link>
          );
        })}

        <div className="my-4 border-t border-white/10" />

        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
        >
          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          Voir le site public
        </Link>
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 rounded-xl bg-white/10 px-3 py-2.5">
          <p className="truncate text-xs font-semibold text-white">
            {adminName || "Administrateur"}
          </p>
          <p className="truncate text-[11px] text-white/75">{adminEmail}</p>
        </div>
        <form action={logoutAdmin}>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Se déconnecter
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-hadika-cream lg:flex">
      <aside className="hidden w-64 shrink-0 bg-hadika-green lg:fixed lg:inset-y-0 lg:block">
        {navContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 bg-hadika-green shadow-xl">
            {navContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-hadika-green/10 bg-white px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Ouvrir le menu d'administration"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hadika-green/15 text-hadika-green"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <span className="font-display text-lg font-bold text-hadika-green">
            HADIKA Admin
          </span>
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-hadika-green"
          >
            Site
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
