import Link from "next/link";
import Image from "next/image";
import { Clock, Mail, MessageCircle, Phone } from "lucide-react";
import { buildWhatsAppUrl, normalizePhoneDigits } from "@/lib/whatsapp";

interface SiteFooterProps {
  settings: Record<string, string>;
  tagline: string;
}

export function SiteFooter({ settings, tagline }: SiteFooterProps) {
  const companyName = settings.company_name || "HADIKA";
  const phoneDisplay = settings.phone_display || "+221 76 142 80 86";
  const phoneHref = `tel:+${normalizePhoneDigits(phoneDisplay)}`;
  const email = settings.email || "hadikatrans@gmail.com";
  const openingHours = settings.opening_hours || "";
  const whatsappUrl = buildWhatsAppUrl({
    phone: settings.whatsapp_number,
    message: settings.whatsapp_default_message,
  });

  return (
    <footer className="mt-16 border-t border-hadika-green/15 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <Image
                src="/images/logo.png"
                alt={`Logo ${companyName}`}
                width={40}
                height={40}
                className="h-10 w-10 rounded-full border border-hadika-green/15 bg-white object-contain"
              />
              <span className="font-display text-xl font-bold text-hadika-green">
                {companyName}
              </span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-hadika-muted">
              {tagline}
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-hadika-green">
              Navigation
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-hadika-muted transition hover:text-hadika-green"
                >
                  Accueil
                </Link>
              </li>
              <li>
                <Link
                  href="/catalogue"
                  className="text-hadika-muted transition hover:text-hadika-green"
                >
                  Catalogue
                </Link>
              </li>
              <li>
                <Link
                  href="/a-propos"
                  className="text-hadika-muted transition hover:text-hadika-green"
                >
                  À propos
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-hadika-muted transition hover:text-hadika-green"
                >
                  Contact
                </Link>
              </li>
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-hadika-muted transition hover:text-hadika-green"
                >
                  Commander sur WhatsApp
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-hadika-green">
              Contact direct
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-hadika-muted">
              <li>
                <a
                  href={phoneHref}
                  className="inline-flex items-center gap-2 transition hover:text-hadika-green"
                >
                  <Phone className="h-4 w-4 text-hadika-leaf" aria-hidden="true" />
                  {phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center gap-2 transition hover:text-hadika-green"
                >
                  <Mail className="h-4 w-4 text-hadika-leaf" aria-hidden="true" />
                  {email}
                </a>
              </li>
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition hover:text-hadika-green"
                >
                  <MessageCircle
                    className="h-4 w-4 text-hadika-leaf"
                    aria-hidden="true"
                  />
                  WhatsApp direct
                </a>
              </li>
              {openingHours && (
                <li className="inline-flex items-center gap-2">
                  <Clock className="h-4 w-4 text-hadika-leaf" aria-hidden="true" />
                  <span>{openingHours}</span>
                </li>
              )}
            </ul>

            <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold">
              {settings.tiktok_url && (
                <a
                  href={settings.tiktok_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-hadika-cream px-3 py-1.5 text-hadika-green transition hover:bg-hadika-green/10"
                >
                  TikTok {settings.tiktok_handle || "@hadikatrans"}
                </a>
              )}
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-hadika-cream px-3 py-1.5 text-hadika-green transition hover:bg-hadika-green/10"
                >
                  Instagram {settings.instagram_handle || "@hadikatrans"}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-hadika-green/10 pt-6 text-center text-xs text-hadika-muted">
          © {new Date().getFullYear()} {companyName}. Tous droits réservés.
        </div>
      </div>
    </footer>
  );
}
