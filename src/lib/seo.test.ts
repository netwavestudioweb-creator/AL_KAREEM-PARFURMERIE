import { describe, expect, it } from "vitest";
import type { Category, Product } from "./catalog";
import { productAlt } from "./product-alt";
import { shareImageUrl, sharePhotoUrl } from "./product-share";
import { SITE_CONFIG } from "./site-config";
import { buildSitemapEntries } from "./sitemap";

const PHOTO =
  "https://base.supabase.co/storage/v1/object/public/product-images/thumbs/900/products/ab12-cd34-ef.webp";

const product = (over: Partial<Product> = {}): Product => ({
  id: "1",
  slug: "khamrah-x1",
  name: "Khamrah",
  category: "Parfums",
  categorySlug: "parfums",
  price: 25000,
  promo: false,
  description: "Un parfum Lattafa pour femme.",
  volume: "100 ml",
  inStock: true,
  images: [PHOTO],
  largeImages: [PHOTO],
  image: PHOTO,
  createdAt: "2026-11-01T00:00:00+00:00",
  updatedAt: "2026-11-02T00:00:00+00:00",
  ...over,
});

describe("productAlt", () => {
  it("assemble nom, marque, contenance et genre", () => {
    expect(productAlt(product())).toBe("Khamrah Lattafa 100 ml – parfum femme – Al Kareem Cotonou");
  });

  it("ne répète pas une marque ou une contenance déjà dans le nom", () => {
    expect(productAlt(product({ name: "Khamrah by Lattafa 100ML" }))).toBe(
      "Khamrah by Lattafa 100ML – parfum femme – Al Kareem Cotonou",
    );
  });

  it("n'invente rien quand une donnée manque et nomme le bon type de produit", () => {
    const p = product({ description: "", volume: null, categorySlug: "deodorants" });
    expect(productAlt(p)).toBe("Khamrah – déodorant – Al Kareem Cotonou");
  });

  it("ne redit pas la nature du produit quand le nom la donne déjà", () => {
    const p = product({
      name: "Brume Sol",
      description: "",
      categorySlug: "brumes-sprays-corporels",
    });
    expect(productAlt(p)).toBe("Brume Sol 100 ml – Al Kareem Cotonou");
  });

  it("numérote les photos suivantes et reconnaît l'unisexe", () => {
    const p = product({ description: "Pour homme et femme" });
    expect(productAlt(p, 1)).toBe("Khamrah 100 ml – parfum unisexe – Al Kareem Cotonou – photo 2");
  });
});

describe("aperçu de partage", () => {
  it("sert l'image depuis le site, avec une version liée à la photo", () => {
    expect(shareImageUrl(product())).toBe(`${SITE_CONFIG.url}/og/parfum/khamrah-x1.jpg?v=ab12cd34`);
  });

  it("refuse une adresse hors du stockage et retombe sur l'image de marque", () => {
    const p = product({ largeImages: ["https://exemple.com/a.jpg"], rawImage: undefined });
    expect(sharePhotoUrl(p)).toBeNull();
    expect(shareImageUrl(p)).toBe(SITE_CONFIG.ogImageUrl);
  });
});

describe("buildSitemapEntries", () => {
  const cat = (slug: string): Category => ({
    id: slug,
    name: slug,
    slug,
    sort_order: 0,
    image_url: null,
  });
  const entries = buildSitemapEntries(
    [
      product(),
      product({ slug: "diffuseur", categorySlug: "diffuseurs", updatedAt: "2026-12-01T00:00:00Z" }),
    ],
    [cat("parfums"), cat("diffuseurs"), cat("vide")],
  );
  const find = (path: string) => entries.find((e) => e.path === path);

  it("suit les rayons de la base et écarte les rayons vides", () => {
    expect(find("/boutique/diffuseurs")).toBeDefined();
    expect(find("/boutique/vide")).toBeUndefined();
  });

  it("date toutes les pages, avec le produit le plus récent pour les listes", () => {
    expect(entries.every((e) => e.lastmod)).toBe(true);
    expect(find("/boutique")?.lastmod).toBe("2026-12-01T00:00:00.000Z");
    expect(find("/boutique/parfums")?.lastmod).toBe("2026-11-02T00:00:00.000Z");
  });

  it("n'a ni doublon ni page privée", () => {
    expect(new Set(entries.map((e) => e.path)).size).toBe(entries.length);
    expect(entries.some((e) => /panier|admin|avis|\?/.test(e.path))).toBe(false);
  });
});
