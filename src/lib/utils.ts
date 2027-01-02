/**
 * Concatène des classes CSS conditionnelles de manière simple et sûre.
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Formate un prix en FCFA, ou retourne le libellé validé si le prix est absent.
 */
export function formatPriceFCFA(price: number | null | undefined): string {
  if (price === null || price === undefined || Number.isNaN(Number(price))) {
    return "Prix à confirmer / sur demande";
  }
  const formatted = new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 0,
  }).format(Number(price));
  return `${formatted} FCFA`;
}

/**
 * Transforme un titre en slug lisible et sûr pour les URLs.
 */
export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
