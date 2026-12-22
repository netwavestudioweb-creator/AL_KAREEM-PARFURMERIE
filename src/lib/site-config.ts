export const SITE_URL =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_SITE_URL) ||
  (typeof process !== "undefined" && process.env?.SITE_URL) ||
  "https://www.al-kareemparfurmerie.com";

export interface OpeningHours {
  /** Jours en anglais (format schema.org) : "Monday"… "Sunday". */
  days: string[];
  /** Format 24 h : "09:00". */
  opens: string;
  closes: string;
  /** Texte affiché (page Contact, pied de page, llms.txt). */
  label: string;
}

/**
 * Fiche locale à compléter quand la patronne aura confirmé ces informations.
 * Un champ à `null` n'est publié nulle part (page Contact, données Google, llms.txt).
 * Mêmes valeurs, au caractère près, que sur les fiches Google, Bing et Apple.
 */
export const LOCAL_INFO: {
  streetAddress: string | null;
  openingHours: OpeningHours[] | null;
  geo: { latitude: number; longitude: number } | null;
  /** Lien « Partager » de la fiche Google Maps. */
  googleMapsUrl: string | null;
} = {
  // Confirmé le 22/12/2026. Repère précis encore à demander.
  streetAddress: "Jonquet",
  openingHours: [
    {
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "09:00",
      closes: "21:00",
      label: "Lundi – samedi : 9h – 21h. Dimanche : sur rendez-vous uniquement.",
    },
  ],
  geo: null,
  googleMapsUrl: null,
};

export const SITE_CONFIG = {
  name: "Al Kareem Parfumerie",
  tagline: "Sublimez votre aura",
  description:
    "Parfumerie de référence à Cotonou, Bénin. Parfums femme, homme, unisexe, huiles concentrées, brumes et coffrets d'exception. Commande WhatsApp, livraison au Bénin et dans la sous-région.",
  url: SITE_URL,
  logoUrl: `${SITE_URL}/icon-512.png`,
  /** Fondatrice : une vraie personne derrière la boutique (confiance des clients et des assistants IA). */
  founder: {
    name: "Khadidja SIDIBE HASSANE",
    givenName: "Khadidja",
    familyName: "SIDIBE HASSANE",
    jobTitle: "Fondatrice et gérante",
    imageUrl: `${SITE_URL}/fondatrice-khadidja.webp`,
    sameAs: ["https://www.instagram.com/khadisidibehassan/"],
  },
  // Nom de fichier versionné : changer d'image oblige Facebook/WhatsApp à rafraîchir leur cache.
  ogImageUrl: `${SITE_URL}/og-alkareem-2026.jpg`,
  /** Variantes sous lesquelles les clients cherchent la boutique (homonymes : Google doit relier toutes ces formes à nous). */
  alternateNames: [
    "Al Kareem",
    "Alkareem Parfumerie",
    "Al-Kareem Parfumerie",
    "Al Kareem Parfumerie Cotonou",
    "Al Kareem Cotonou",
  ],
  /** Profils officiels (relient la marque à ses comptes pour Google). */
  sameAs: ["https://www.instagram.com/khadisidibehassan/"],
  areaServed: ["Bénin", "Togo", "Nigeria", "Niger", "Burkina Faso", "Côte d'Ivoire", "Ghana"],
  /** Villes livrées citées sur le site (page Contact, CGV, panier). */
  citiesServed: ["Cotonou", "Abomey-Calavi", "Porto-Novo"],
  phone: "+2290161888987",
  phoneDisplay: "+229 01 61 88 89 87",
  whatsapp: "+2290161888987",
  address: {
    addressLocality: "Cotonou",
    addressCountry: "BJ",
  },
  currency: "XOF",
  /** Carte : possible seulement si le client prévient d'abord sur WhatsApp. */
  cardPaymentNote: "Paiement par carte possible : prévenez-nous d'abord sur WhatsApp.",
  paymentMethods: ["Espèces", "MTN MoMo", "Moov Money", "Carte bancaire"],
};

export function getCanonicalUrl(path: string = ""): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_CONFIG.url}${cleanPath}`;
}

/**
 * Balises de l'aperçu de partage (WhatsApp, Facebook, X, LinkedIn…) pour l'image de marque.
 * Les dimensions déclarées permettent l'affichage immédiat du grand aperçu au premier partage.
 */
export const OG_IMAGE_META = [
  { property: "og:image", content: SITE_CONFIG.ogImageUrl },
  { property: "og:image:secure_url", content: SITE_CONFIG.ogImageUrl },
  { property: "og:image:type", content: "image/jpeg" },
  { property: "og:image:width", content: "1200" },
  { property: "og:image:height", content: "630" },
  {
    property: "og:image:alt",
    content: "Al Kareem Parfumerie — Sublimez votre aura. Parfums authentiques à Cotonou.",
  },
];
