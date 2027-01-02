import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getSiteContent, getSiteSettings } from "@/lib/queries/public";
import { buildOrganizationJsonLd, safeJsonLd } from "@/lib/seo";

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, content] = await Promise.all([
    getSiteSettings(),
    getSiteContent(),
  ]);

  const orgJsonLd = buildOrganizationJsonLd(settings);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-hadika-green focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Aller au contenu principal
      </a>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(orgJsonLd) }}
      />
      <SiteHeader
        companyName={settings.company_name || "HADIKA"}
        whatsappNumber={settings.whatsapp_number}
        whatsappDefaultMessage={settings.whatsapp_default_message}
      />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter
        settings={settings}
        tagline={
          content.footer_tagline ||
          "Valorisation des ressources locales — marque Al Makhtar."
        }
      />
    </div>
  );
}
