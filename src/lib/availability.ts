import type { AvailabilityStatus } from "@/types/database";

export interface AvailabilityMeta {
  label: string;
  badgeClassName: string;
  dotClassName: string;
  whatsappButtonLabel: string;
  whatsappButtonClassName: string;
  helperText: string;
}

export const AVAILABILITY_META: Record<AvailabilityStatus, AvailabilityMeta> = {
  available: {
    label: "Disponible",
    badgeClassName: "bg-hadika-green/10 text-hadika-green ring-hadika-green/20",
    dotClassName: "bg-hadika-green",
    whatsappButtonLabel: "Commander sur WhatsApp",
    whatsappButtonClassName:
      "bg-hadika-green text-white hover:bg-hadika-green-dark",
    helperText:
      "La commande se finalise directement avec HADIKA sur WhatsApp (aucun paiement en ligne sur le site).",
  },
  out_of_stock: {
    label: "Indisponible",
    badgeClassName: "bg-amber-100 text-amber-900 ring-amber-300/70",
    dotClassName: "bg-amber-600",
    whatsappButtonLabel: "Demander la date de réassort",
    whatsappButtonClassName:
      "bg-amber-700 text-white hover:bg-amber-800",
    helperText:
      "Ce produit est momentanément indisponible. Contactez-nous sur WhatsApp pour connaître la prochaine date de réassort.",
  },
  coming_soon: {
    label: "Bientôt disponible",
    badgeClassName: "bg-hadika-gold/30 text-hadika-ink ring-hadika-gold/60",
    dotClassName: "bg-hadika-gold",
    whatsappButtonLabel: "Me prévenir sur WhatsApp",
    whatsappButtonClassName:
      "bg-hadika-green/90 text-white hover:bg-hadika-green",
    helperText:
      "Ce produit arrive prochainement. Écrivez-nous sur WhatsApp pour être informé de sa disponibilité.",
  },
};

export const AVAILABILITY_OPTIONS: Array<{
  value: AvailabilityStatus;
  label: string;
}> = [
  { value: "available", label: "Disponible" },
  { value: "out_of_stock", label: "Indisponible" },
  { value: "coming_soon", label: "Bientôt disponible" },
];
