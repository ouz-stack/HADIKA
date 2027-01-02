import type { Metadata } from "next";
import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Truck,
} from "lucide-react";
import { getSiteContent, getSiteSettings } from "@/lib/queries/public";
import { buildWhatsAppUrl, normalizePhoneDigits } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contactez HADIKA directement par WhatsApp, téléphone, email ou via nos réseaux sociaux TikTok et Instagram.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact | HADIKA",
    description:
      "Contactez HADIKA directement par WhatsApp, téléphone, email ou via nos réseaux sociaux TikTok et Instagram.",
    url: "/contact",
  },
};

export default async function ContactPage() {
  const [content, settings] = await Promise.all([
    getSiteContent(),
    getSiteSettings(),
  ]);

  const phoneDisplay = settings.phone_display || "+221 76 142 80 86";
  const phoneHref = `tel:+${normalizePhoneDigits(phoneDisplay)}`;
  const email = settings.email || "hadikatrans@gmail.com";
  const whatsappUrl = buildWhatsAppUrl({
    phone: settings.whatsapp_number,
    message: `${settings.whatsapp_default_message || "Bonjour"} HADIKA, je souhaite vous contacter.`,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-hadika-leaf">
          Échange direct • Sans compte requis
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-hadika-green sm:text-4xl">
          {content.contact_title || "Contacter HADIKA"}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-hadika-muted">
          {content.contact_intro}
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col rounded-3xl bg-hadika-green p-6 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-hadika-green-dark"
        >
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-display text-xl font-bold">WhatsApp</h2>
          <p className="mt-1 text-sm text-white/85">
            Canal recommandé pour commander ou demander un réassort.
          </p>
          <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-hadika-gold">
            Écrire sur WhatsApp
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </span>
        </a>

        <a
          href={phoneHref}
          className="group flex flex-col rounded-3xl bg-white p-6 shadow-sm ring-1 ring-hadika-green/10 transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-hadika-cream text-hadika-green">
            <Phone className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-display text-xl font-bold text-hadika-green">
            Téléphone
          </h2>
          <p className="mt-2 text-lg font-semibold text-hadika-ink">
            {phoneDisplay}
          </p>
          <span className="mt-auto pt-5 text-xs font-semibold text-hadika-muted group-hover:text-hadika-green">
            Appeler directement
          </span>
        </a>

        <a
          href={`mailto:${email}`}
          className="group flex flex-col rounded-3xl bg-white p-6 shadow-sm ring-1 ring-hadika-green/10 transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-hadika-cream text-hadika-green">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-display text-xl font-bold text-hadika-green">
            Email
          </h2>
          <p className="mt-2 break-all text-base font-semibold text-hadika-ink">
            {email}
          </p>
          <span className="mt-auto pt-5 text-xs font-semibold text-hadika-muted group-hover:text-hadika-green">
            Envoyer un email
          </span>
        </a>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-hadika-green/10 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-hadika-green">
            Informations pratiques
          </h2>
          <dl className="mt-5 space-y-5 text-sm">
            {settings.opening_hours && (
              <div className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-5 w-5 shrink-0 text-hadika-leaf"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-semibold text-hadika-ink">Horaires</dt>
                  <dd className="mt-0.5 text-hadika-muted">
                    {settings.opening_hours}
                  </dd>
                </div>
              </div>
            )}

            {settings.address && (
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-hadika-leaf"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-semibold text-hadika-ink">Adresse</dt>
                  <dd className="mt-0.5 text-hadika-muted">{settings.address}</dd>
                </div>
              </div>
            )}

            {settings.delivery_zones && (
              <div className="flex items-start gap-3">
                <Truck
                  className="mt-0.5 h-5 w-5 shrink-0 text-hadika-leaf"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-semibold text-hadika-ink">
                    Zones de livraison
                  </dt>
                  <dd className="mt-0.5 text-hadika-muted">
                    {settings.delivery_zones}
                  </dd>
                </div>
              </div>
            )}
          </dl>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-hadika-green/10 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-hadika-green">
            Réseaux sociaux
          </h2>
          <p className="mt-2 text-sm text-hadika-muted">
            Suivez l&apos;actualité de HADIKA et de la marque Al Makhtar sur nos
            comptes officiels.
          </p>

          <div className="mt-5 space-y-3">
            {settings.tiktok_url && (
              <a
                href={settings.tiktok_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl bg-hadika-cream px-5 py-4 text-sm font-semibold text-hadika-green transition hover:bg-hadika-green/10"
              >
                <span>TikTok — {settings.tiktok_handle || "@hadikatrans"}</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            {settings.instagram_url && (
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl bg-hadika-cream px-5 py-4 text-sm font-semibold text-hadika-green transition hover:bg-hadika-green/10"
              >
                <span>
                  Instagram — {settings.instagram_handle || "@hadikatrans"}
                </span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
