"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, MessageCircle, X } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

interface SiteHeaderProps {
  companyName: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
}

const NAV_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/catalogue", label: "Catalogue" },
  { href: "/a-propos", label: "À propos" },
  { href: "/contact", label: "Contact" },
] as const;

export function SiteHeader({
  companyName,
  whatsappNumber,
  whatsappDefaultMessage,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const whatsappUrl = buildWhatsAppUrl({
    phone: whatsappNumber,
    message: whatsappDefaultMessage,
  });

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-hadika-green/10 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-hadika-green"
          onClick={() => setMobileOpen(false)}
        >
          <Image
            src="/images/logo.png"
            alt={`Logo ${companyName}`}
            width={40}
            height={40}
            priority
            className="h-10 w-10 rounded-full border border-hadika-green/15 bg-white object-contain"
          />
          <span className="font-display text-xl font-bold tracking-tight text-hadika-green">
            {companyName}
          </span>
        </Link>

        <nav
          aria-label="Navigation principale"
          className="hidden items-center gap-6 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-semibold transition-colors",
                isActive(link.href)
                  ? "text-hadika-green underline decoration-hadika-leaf decoration-2 underline-offset-8"
                  : "text-hadika-muted hover:text-hadika-green"
              )}
            >
              {link.label}
            </Link>
          ))}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-hadika-green px-4 py-2 text-sm font-semibold text-white transition hover:bg-hadika-green-dark"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-hadika-green/15 text-hadika-green transition hover:bg-hadika-green/5 md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Navigation mobile"
          className="border-t border-hadika-green/10 bg-white px-4 pb-5 pt-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                  isActive(link.href)
                    ? "bg-hadika-green/10 text-hadika-green"
                    : "text-hadika-ink hover:bg-hadika-cream"
                )}
              >
                {link.label}
              </Link>
            ))}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-hadika-green px-4 py-3 text-sm font-semibold text-white transition hover:bg-hadika-green-dark"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Nous écrire sur WhatsApp
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
