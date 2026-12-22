import { BRANDS, matchesBrand } from "./brands";
import { matchesGenre, type Category, type Genre, type Product } from "./catalog";
import { GUIDES } from "./guides";

export interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq: "daily" | "weekly" | "monthly";
  priority: string;
}

const GENRES: Genre[] = ["femme", "homme", "unisexe"];

/** Pages fixes sans date en base : à mettre à jour quand leur contenu change vraiment. */
const FIXED_PAGES = [
  { path: "/a-propos", lastmod: "2026-12-22" },
  { path: "/contact", lastmod: "2026-12-22" },
];

const latest = (dates: string[]): string | undefined =>
  dates.length ? dates.reduce((a, b) => (a > b ? a : b)) : undefined;

/**
 * Pages à indexer, déduites de la base et des routes. Une page de liste prend la date du
 * parfum modifié le plus récemment ; une liste vide (rayon sans produit) n'est pas proposée.
 * Absents volontairement : panier, avis, admin, recherche, et les pages légales (noindex).
 */
export function buildSitemapEntries(products: Product[], categories: Category[]): SitemapEntry[] {
  const day = (p: Product) => new Date(p.updatedAt).toISOString();
  const listing = (path: string, items: Product[]): SitemapEntry[] =>
    items.length
      ? [{ path, lastmod: latest(items.map(day)), changefreq: "weekly", priority: "0.8" }]
      : [];
  const newest = latest(products.map(day));

  return [
    { path: "/", lastmod: newest, changefreq: "weekly", priority: "1.0" },
    { path: "/boutique", lastmod: newest, changefreq: "daily", priority: "0.9" },
    ...FIXED_PAGES.map((p) => ({ ...p, changefreq: "monthly" as const, priority: "0.5" })),
    {
      path: "/conseils",
      lastmod: latest(GUIDES.map((g) => g.updated)),
      changefreq: "monthly",
      priority: "0.7",
    },
    ...categories.flatMap((c) =>
      listing(
        `/boutique/${c.slug}`,
        products.filter((p) => p.categorySlug === c.slug),
      ),
    ),
    ...GENRES.flatMap((g) =>
      listing(
        `/boutique/genre/${g}`,
        products.filter((p) => matchesGenre(p, g)),
      ),
    ),
    ...BRANDS.flatMap((b) =>
      listing(
        `/marques/${b.slug}`,
        products.filter((p) => matchesBrand(p, b)),
      ),
    ),
    ...GUIDES.map((g) => ({
      path: `/conseils/${g.slug}`,
      lastmod: g.updated,
      changefreq: "monthly" as const,
      priority: "0.8",
    })),
    ...products.map((p) => ({
      path: `/parfum/${p.slug}`,
      lastmod: day(p),
      changefreq: "weekly" as const,
      priority: "0.7",
    })),
  ];
}
