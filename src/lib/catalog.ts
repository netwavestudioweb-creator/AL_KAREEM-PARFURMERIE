import { getSupabase } from "@/integrations/supabase/lazy";

export interface Category {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  image_url: string | null;
}

export interface DbProduct {
  id: string;
  name: string;
  slug: string;
  category_id: string | null;
  price_fcfa: number;
  promo_price_fcfa: number | null;
  promo_end_date: string | null;
  description: string;
  volume: string | null;
  in_stock: boolean;
  image_urls: string[];
  created_at: string;
  updated_at: string;
}

/** Public product shape used across the site. */
export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string; // category name (may be empty)
  categorySlug: string;
  price: number; // effective (promo if active)
  oldPrice?: number; // regular if promo is active
  promo: boolean;
  description: string;
  volume: string | null;
  inStock: boolean;
  images: string[];
  /** Mêmes images en 900 px pour la fiche produit. */
  largeImages: string[];
  image: string; // first image or placeholder
  rawImage?: string; // original unoptimized image for fallback
  createdAt: string;
  updatedAt: string;
}

const PLACEHOLDER =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'><rect width='400' height='400' fill='%23F3E9F7'/><text x='50%25' y='50%25' font-family='serif' font-size='28' fill='%236B2FA0' text-anchor='middle' dominant-baseline='middle'>Al Kareem</text></svg>";

/** À passer à "true" seulement si le projet Supabase a les transformations d'images (offre Pro). */
const IMAGE_TRANSFORMS = import.meta.env.VITE_SUPABASE_IMAGE_TRANSFORMS === "true";

const PRIMARY_SUPABASE_URL: string | undefined =
  import.meta.env.VITE_SUPABASE_URL ||
  (typeof process !== "undefined" ? process.env?.SUPABASE_URL : undefined);

/** Largeurs des vignettes WebP précalculées dans le bucket (thumbs/<largeur>/<chemin>.webp). */
export const THUMB_WIDTHS = [400, 900] as const;

export function thumbnailPath(path: string, width: number): string {
  return `thumbs/${width}/${path.replace(/\.[a-z0-9]+$/i, "")}.webp`;
}

/**
 * URL publique de la vignette la plus proche de `size`, pour une image du bucket
 * « product-images » de la base principale. `null` pour toute autre image (base de secours,
 * lien externe) : elle est alors servie telle quelle.
 */
function thumbnailUrl(url: string, size: number): string | null {
  if (!PRIMARY_SUPABASE_URL || !url.startsWith(PRIMARY_SUPABASE_URL)) return null;
  const m = url.match(/\/storage\/v1\/object\/(?:public|sign)\/product-images\/([^?]+)/);
  if (!m || m[1].startsWith("thumbs/")) return null;
  const width = THUMB_WIDTHS.find((w) => w >= size) ?? THUMB_WIDTHS[THUMB_WIDTHS.length - 1];
  return `${PRIMARY_SUPABASE_URL}/storage/v1/object/public/product-images/${thumbnailPath(decodeURIComponent(m[1]), width)}`;
}

/**
 * Returns an optimized Supabase CDN image URL (WebP, resized, edge-cached).
 * Supports both signed and public bucket URLs from Supabase.
 */
export function getOptimizedImageUrl(
  url: string | null | undefined,
  width = 400,
  height = 400,
  quality = 75,
): string {
  if (!url) return PLACEHOLDER;
  if (url.startsWith("data:")) return url;
  // Le redimensionnement (/render/image/) est réservé aux offres payantes de Supabase :
  // la base principale (offre gratuite) répond 403 « FeatureNotEnabled ». On sert la vignette
  // précalculée (scripts/generate-thumbnails.mjs, uploadImage), sinon l'original.
  if (!IMAGE_TRANSFORMS) return thumbnailUrl(url, Math.max(width, height)) ?? url;

  // Signed storage URL -> transform via Supabase image render endpoint for edge CDN compression
  if (url.includes("/storage/v1/object/sign/")) {
    const transformed = url.replace("/storage/v1/object/sign/", "/storage/v1/render/image/sign/");
    const separator = transformed.includes("?") ? "&" : "?";
    return `${transformed}${separator}width=${width}&height=${height}&quality=${quality}&resize=contain`;
  }

  // Public storage URL -> transform via Supabase image render endpoint
  if (url.includes("/storage/v1/object/public/")) {
    const transformed = url.replace(
      "/storage/v1/object/public/",
      "/storage/v1/render/image/public/",
    );
    const separator = transformed.includes("?") ? "&" : "?";
    return `${transformed}${separator}width=${width}&height=${height}&quality=${quality}&resize=contain`;
  }

  return url;
}

// Cache resolved signed URLs in memory so we only request them once
const signedUrlCache = new Map<string, string>();

/**
 * Ensures any images stored as public URLs or raw paths for the private
 * "product-images" bucket are converted to valid 10-year signed URLs.
 */
async function ensureSignedUrls(products: DbProduct[]): Promise<void> {
  const supabase = await getSupabase();
  const pathsToSign: string[] = [];

  for (const p of products) {
    for (const url of p.image_urls) {
      if (url.includes("/storage/v1/object/public/product-images/")) {
        const path = url.split("/storage/v1/object/public/product-images/")[1];
        if (path && !signedUrlCache.has(path)) {
          pathsToSign.push(path);
        }
      }
    }
  }

  if (pathsToSign.length > 0) {
    try {
      const { data } = await supabase.storage
        .from("product-images")
        .createSignedUrls(pathsToSign, 60 * 60 * 24 * 365 * 10);
      if (data) {
        for (const item of data) {
          if (item.signedUrl && item.path) {
            signedUrlCache.set(item.path, item.signedUrl);
          }
        }
      }
    } catch {
      // Ignore signing errors, keep original URLs
    }
  }

  for (const p of products) {
    p.image_urls = p.image_urls.map((url) => {
      if (url.includes("/storage/v1/object/public/product-images/")) {
        const path = url.split("/storage/v1/object/public/product-images/")[1];
        if (path && signedUrlCache.has(path)) {
          return signedUrlCache.get(path)!;
        }
      }
      return url;
    });
  }
}

type PricingFields = Pick<DbProduct, "price_fcfa" | "promo_price_fcfa" | "promo_end_date">;

/** Même règle que le trigger SQL validate_new_order : promo valide si inférieure et non expirée. */
export function computePricing(p: PricingFields): { price: number; promoActive: boolean } {
  const promoActive =
    p.promo_price_fcfa != null &&
    p.promo_price_fcfa < p.price_fcfa &&
    (!p.promo_end_date || new Date(p.promo_end_date) >= new Date(new Date().toDateString()));
  return { price: promoActive ? p.promo_price_fcfa! : p.price_fcfa, promoActive };
}

export interface LiveProductInfo {
  id: string;
  name: string;
  volume: string | null;
  price: number;
  inStock: boolean;
}

/** Relit en base le prix et le stock actuels des produits d'un panier. */
export async function fetchLiveProducts(ids: string[]): Promise<Map<string, LiveProductInfo>> {
  const supabase = await getSupabase();
  if (ids.length === 0) return new Map();
  const { data, error } = await supabase
    .from("products")
    .select("id,name,volume,price_fcfa,promo_price_fcfa,promo_end_date,in_stock")
    .in("id", ids);
  if (error) throw error;
  return new Map(
    (data ?? []).map((p) => [
      p.id,
      {
        id: p.id,
        name: p.name,
        volume: formatVolume(p.volume),
        price: computePricing(p).price,
        inStock: p.in_stock,
      },
    ]),
  );
}

export function toProduct(p: DbProduct, categoriesById: Map<string, Category>): Product {
  const cat = p.category_id ? categoriesById.get(p.category_id) : undefined;
  const { price: effective, promoActive } = computePricing(p);
  const rawImages = p.image_urls.length ? p.image_urls : [PLACEHOLDER];
  const optimizedImages = rawImages.map((img) => getOptimizedImageUrl(img, 400, 400, 80));
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: cat?.name ?? "",
    categorySlug: cat?.slug ?? "",
    price: effective,
    oldPrice: promoActive ? p.price_fcfa : undefined,
    promo: promoActive,
    description: p.description,
    volume: formatVolume(p.volume),
    inStock: p.in_stock,
    images: optimizedImages,
    largeImages: rawImages.map((img) => getOptimizedImageUrl(img, 900, 900, 80)),
    image: optimizedImages[0] ?? PLACEHOLDER,
    rawImage: rawImages[0],
    createdAt: p.created_at,
    updatedAt: p.updated_at,
  };
}

export async function fetchCategories(): Promise<Category[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("categories")
    .select("id,name,slug,sort_order,image_url")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Category[];
}

export async function fetchProducts(limit?: number): Promise<Product[]> {
  const supabase = await getSupabase();
  let query = supabase.from("products").select("*").order("created_at", { ascending: false });

  if (limit && limit > 0) {
    query = query.limit(limit);
  }

  const [cats, { data, error }] = await Promise.all([fetchCategories(), query]);
  if (error) throw error;

  const rawProducts = (data ?? []) as DbProduct[];
  await ensureSignedUrls(rawProducts);

  const map = new Map(cats.map((c) => [c.id, c]));
  return rawProducts.map((p) => toProduct(p, map));
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;

  const rawProduct = data as DbProduct;
  await ensureSignedUrls([rawProduct]);

  const cats = await fetchCategories();
  return toProduct(rawProduct, new Map(cats.map((c) => [c.id, c])));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export type Genre = "femme" | "homme" | "unisexe";

export function normalizeSearch(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function searchableText(p: Product): string {
  return normalizeSearch(`${p.name} ${p.description} ${p.category}`);
}

/** Affichage homogène des contenances saisies à la main : « 100ML », « 100 ml » → « 100 ml ». */
export function formatVolume(v: string | null): string | null {
  const t = v?.trim();
  if (!t) return null;
  return t.replace(
    /(\d)\s*(ml|cl|l|g)\b/gi,
    (_m, d: string, u: string) => `${d} ${u.toLowerCase()}`,
  );
}

/** Le genre n'est pas une colonne en base : on le déduit du nom, de la description et de la catégorie. */
export function matchesGenre(p: Product, genre: Genre): boolean {
  const text = searchableText(p);
  if (genre === "unisexe") return UNISEX_PATTERN.test(text);
  return text.includes(genre);
}

/** « unisexe », « mixte », ou décrit « pour homme et femme » (ordre et liaison libres). */
const UNISEX_PATTERN =
  /\bunisexe?\b|\bmixte\b|\bhommes? (?:et|&|ou) (?:les )?femmes?\b|\bfemmes? (?:et|&|ou) (?:les )?hommes?\b/;

/** Familles olfactives du quiz, reconnues par mots-clés dans la fiche produit. */
export const SCENT_FAMILIES = {
  boise: {
    label: "Boisé & oud",
    keywords: ["oud", "bois", "wood", "cuir", "leather", "ambre", "amber", "encens"],
  },
  frais: {
    label: "Frais & agrumes",
    keywords: [
      "frais",
      "fresh",
      "agrume",
      "citron",
      "citrus",
      "bergamote",
      "marin",
      "aqua",
      "menthe",
    ],
  },
  gourmand: {
    label: "Gourmand & vanillé",
    keywords: [
      "vanille",
      "vanilla",
      "caramel",
      "gourmand",
      "chocolat",
      "miel",
      "praline",
      "sucre",
      "brulee",
    ],
  },
  floral: {
    label: "Floral",
    keywords: [
      "fleur",
      "floral",
      "rose",
      "jasmin",
      "musc blanc",
      "white",
      "iris",
      "fleur d'oranger",
    ],
  },
} as const;

export type ScentFamily = keyof typeof SCENT_FAMILIES;

export function matchesFamily(p: Product, family: ScentFamily): boolean {
  const text = searchableText(p);
  return SCENT_FAMILIES[family].keywords.some((k) => text.includes(k));
}
