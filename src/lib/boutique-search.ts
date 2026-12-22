import type { SearchSchemaInput } from "@tanstack/react-router";

export type BoutiqueSearch = {
  q: string;
  category: string;
  promo: boolean;
  sort: string;
};

export const searchDefaults: BoutiqueSearch = {
  q: "",
  category: "",
  promo: false,
  sort: "nouveaute",
};

/**
 * Paramètres d'adresse de /boutique ; toute valeur inattendue reprend sa valeur par défaut.
 * Écrit sans zod : cette route est dans le fichier JavaScript chargé par toutes les pages.
 */
export function parseBoutiqueSearch(
  search: Partial<BoutiqueSearch> & SearchSchemaInput,
): BoutiqueSearch {
  const raw = search as Record<string, unknown>;
  // Le routeur lit « ?q=9 » comme un nombre : c'est bien une recherche.
  const text = (value: unknown, fallback: string) =>
    typeof value === "string" ? value : typeof value === "number" ? String(value) : fallback;
  return {
    q: text(raw.q, searchDefaults.q),
    category: text(raw.category, searchDefaults.category),
    promo: typeof raw.promo === "boolean" ? raw.promo : searchDefaults.promo,
    sort: text(raw.sort, searchDefaults.sort),
  };
}
