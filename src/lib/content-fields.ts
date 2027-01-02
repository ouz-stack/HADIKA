export interface ContentFieldDefinition {
  key: string;
  label: string;
  group:
    | "Accueil"
    | "Accueil — Valeurs"
    | "Catalogue"
    | "À propos"
    | "Contact"
    | "Pied de page";
  multiline?: boolean;
  rows?: number;
  hint?: string;
}

export interface SettingFieldDefinition {
  key: string;
  label: string;
  group: "Identité" | "Contact direct" | "Réseaux sociaux" | "Informations pratiques";
  type?: "text" | "email" | "url";
  hint?: string;
}

export const SITE_CONTENT_FIELDS: ContentFieldDefinition[] = [
  // Accueil
  { key: "home_hero_eyebrow", label: "Sur-titre d'accueil", group: "Accueil" },
  { key: "home_hero_title", label: "Titre principal (H1)", group: "Accueil" },
  {
    key: "home_hero_subtitle",
    label: "Sous-titre d'accueil",
    group: "Accueil",
    multiline: true,
    rows: 3,
  },
  { key: "home_hero_cta_primary", label: "Bouton principal", group: "Accueil" },
  { key: "home_hero_cta_secondary", label: "Bouton secondaire (WhatsApp)", group: "Accueil" },
  { key: "home_brand_title", label: "Titre section marque", group: "Accueil" },
  {
    key: "home_brand_description",
    label: "Présentation de la marque",
    group: "Accueil",
    multiline: true,
    rows: 3,
  },
  { key: "home_featured_title", label: "Titre section produits phares", group: "Accueil" },
  {
    key: "home_featured_intro",
    label: "Introduction produits phares",
    group: "Accueil",
    multiline: true,
    rows: 2,
  },

  // Valeurs
  { key: "home_values_title", label: "Titre section valeurs", group: "Accueil — Valeurs" },
  {
    key: "home_values_intro",
    label: "Introduction valeurs",
    group: "Accueil — Valeurs",
    multiline: true,
    rows: 2,
  },
  { key: "home_value_1_title", label: "Valeur 1 — Titre", group: "Accueil — Valeurs" },
  {
    key: "home_value_1_text",
    label: "Valeur 1 — Texte",
    group: "Accueil — Valeurs",
    multiline: true,
    rows: 2,
  },
  { key: "home_value_2_title", label: "Valeur 2 — Titre", group: "Accueil — Valeurs" },
  {
    key: "home_value_2_text",
    label: "Valeur 2 — Texte",
    group: "Accueil — Valeurs",
    multiline: true,
    rows: 2,
  },
  { key: "home_value_3_title", label: "Valeur 3 — Titre", group: "Accueil — Valeurs" },
  {
    key: "home_value_3_text",
    label: "Valeur 3 — Texte",
    group: "Accueil — Valeurs",
    multiline: true,
    rows: 2,
  },

  // Catalogue
  { key: "catalog_title", label: "Titre page Catalogue", group: "Catalogue" },
  {
    key: "catalog_intro",
    label: "Introduction page Catalogue",
    group: "Catalogue",
    multiline: true,
    rows: 2,
  },

  // À propos
  { key: "about_title", label: "Titre page À propos", group: "À propos" },
  {
    key: "about_intro",
    label: "Introduction À propos",
    group: "À propos",
    multiline: true,
    rows: 3,
  },
  {
    key: "about_history",
    label: "Histoire",
    group: "À propos",
    multiline: true,
    rows: 4,
  },
  {
    key: "about_mission",
    label: "Mission",
    group: "À propos",
    multiline: true,
    rows: 3,
  },
  {
    key: "about_vision",
    label: "Vision",
    group: "À propos",
    multiline: true,
    rows: 3,
  },
  {
    key: "about_commitments",
    label: "Engagements",
    group: "À propos",
    multiline: true,
    rows: 3,
    hint: "Évitez toute allégation médicale ou santé non validée.",
  },

  // Contact
  { key: "contact_title", label: "Titre page Contact", group: "Contact" },
  {
    key: "contact_intro",
    label: "Introduction page Contact",
    group: "Contact",
    multiline: true,
    rows: 3,
  },

  // Pied de page
  {
    key: "footer_tagline",
    label: "Phrase courte en pied de page",
    group: "Pied de page",
    multiline: true,
    rows: 2,
  },
];

export const SITE_SETTINGS_FIELDS: SettingFieldDefinition[] = [
  { key: "company_name", label: "Nom de l'entreprise", group: "Identité" },
  { key: "default_brand", label: "Marque principale", group: "Identité" },
  {
    key: "currency_label",
    label: "Devise affichée",
    group: "Identité",
    hint: "Par défaut : FCFA",
  },
  {
    key: "phone_display",
    label: "Téléphone affiché",
    group: "Contact direct",
    hint: "Ex. +221 76 142 80 86",
  },
  {
    key: "whatsapp_number",
    label: "Numéro WhatsApp (chiffres uniquement avec indicatif)",
    group: "Contact direct",
    hint: "Ex. 221761428086 (utilisé dans les liens https://wa.me/...)",
  },
  {
    key: "whatsapp_default_message",
    label: "Message WhatsApp par défaut",
    group: "Contact direct",
    hint: "Ex. Bonjour",
  },
  {
    key: "email",
    label: "Adresse email de contact",
    group: "Contact direct",
    type: "email",
  },
  { key: "tiktok_handle", label: "Identifiant TikTok", group: "Réseaux sociaux" },
  {
    key: "tiktok_url",
    label: "Lien complet TikTok",
    group: "Réseaux sociaux",
    type: "url",
  },
  { key: "instagram_handle", label: "Identifiant Instagram", group: "Réseaux sociaux" },
  {
    key: "instagram_url",
    label: "Lien complet Instagram",
    group: "Réseaux sociaux",
    type: "url",
  },
  {
    key: "opening_hours",
    label: "Horaires de contact",
    group: "Informations pratiques",
    hint: "À confirmer (actuellement : Du Lundi au Vendredi 24h/24)",
  },
  {
    key: "address",
    label: "Adresse physique",
    group: "Informations pratiques",
  },
  {
    key: "delivery_zones",
    label: "Zones de livraison",
    group: "Informations pratiques",
  },
];

export const ALLOWED_CONTENT_KEYS = SITE_CONTENT_FIELDS.map((f) => f.key);
export const ALLOWED_SETTING_KEYS = SITE_SETTINGS_FIELDS.map((f) => f.key);
