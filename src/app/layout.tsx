import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { getSiteUrl } from "@/lib/env";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "HADIKA — Ressources locales & marque Al Makhtar",
    template: "%s | HADIKA",
  },
  description:
    "Découvrez HADIKA, ses valeurs et le catalogue des infusions Al Makhtar. Commande simple et directe via WhatsApp.",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "HADIKA",
    title: "HADIKA — Ressources locales & marque Al Makhtar",
    description:
      "Découvrez HADIKA, ses valeurs et le catalogue des infusions Al Makhtar. Commande simple et directe via WhatsApp.",
    images: [{ url: "/images/logo.png", alt: "Logo HADIKA" }],
  },
  twitter: {
    card: "summary",
    title: "HADIKA — Ressources locales & marque Al Makhtar",
    description:
      "Catalogue des infusions Al Makhtar et prise de commande directe via WhatsApp.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${plusJakarta.variable} ${playfair.variable}`}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
