import { describe, expect, it } from "vitest";
import { brandOf } from "./brands";
import type { Product } from "./catalog";
import { GUIDES } from "./guides";
import { CATEGORY_SEO, GENRE_SEO } from "./category-seo";
import { DESCRIPTION_MAX, TITLE_MAX, productDescription, productTitle } from "./product-seo";

const product = (name: string, description = "", over: Partial<Product> = {}) =>
  ({
    name,
    description,
    category: "Parfums",
    categorySlug: "parfums",
    price: 20000,
    ...over,
  }) as Product;

describe("productTitle", () => {
  it("annonce le prix quand la place le permet", () => {
    expect(productTitle(product("Athena"))).toBe("Athena : prix à Cotonou | Al Kareem");
  });

  it("retire les dernières variantes mais garde le fabricant", () => {
    const title = productTitle(product("Khamrah/ Khamrah Qahwa/ Khamrah dukhan by lattafa"));
    expect(title).toBe("Khamrah, Khamrah Qahwa by Lattafa à Cotonou | Al Kareem");
  });

  it("ne coupe pas le nom du fabricant", () => {
    expect(productTitle(product("Ameerat al arab rouge et rose by Asdaaf"))).toBe(
      "Ameerat al arab rouge et rose by Asdaaf | Al Kareem",
    );
  });

  it("ne dépasse jamais la limite", () => {
    for (const name of ["Très long ".repeat(12), "Une/deux/".repeat(20), "X".repeat(30)])
      expect(productTitle(product(name)).length).toBeLessThanOrEqual(TITLE_MAX);
  });
});

describe("productDescription", () => {
  it("reprend les faits de la fiche sans son texte brut", () => {
    const d = productDescription(
      product(
        "Fakhar black by lattafa",
        "Parfum oriental pour homme… tt un mélange pomme lavande 🥰",
      ),
    );
    expect(d).toContain(
      "Fakhar black by Lattafa : parfum oriental pour homme, notes de lavande et pomme.",
    );
    expect(d).toContain("FCFA, paiement à la réception");
    expect(d).not.toMatch(/tt un|\p{Extended_Pictographic}/u);
  });

  it("ne confond pas « poivre rose » avec une note de rose", () => {
    const d = productDescription(product("Test", "note de poivre rose"));
    expect(d).toContain("note de poivre rose.");
  });

  it("ne présente pas un désodorisant comme un parfum", () => {
    const d = productDescription(
      product("Stella désodorisant", "Frais doux", { categorySlug: "diffuseurs-de-parfum" }),
    );
    expect(d).toMatch(/^Stella désodorisant : 20/);
  });

  it("accorde et n'invente pas", () => {
    expect(productDescription(product("Test", "ambre et rose"))).toContain(
      "notes d'ambre et rose.",
    );
    expect(productDescription(product("Duo", "un parfum chaud et un frais"))).toMatch(
      /^Duo : parfum\. /,
    );
  });

  it("ne dépasse jamais la limite", () => {
    const d = productDescription(
      product("Un/deux/".repeat(40), "oriental boisé vanille ambre musc"),
    );
    expect(d.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
  });
});

describe("brandOf", () => {
  it("suit le fabricant du nom, pas une marque citée dans la description", () => {
    expect(brandOf(product("Mayar by Amazon", "comme nos Mayar de Lattafa"))).toBeUndefined();
    expect(brandOf(product("Mayar by lattafa"))?.name).toBe("Lattafa");
    expect(brandOf(product("Exchange", "de la marque fragrance world"))?.name).toBe(
      "Fragrance World",
    );
  });
});

it("rayons, genres et articles respectent les longueurs Google", () => {
  const pages = [
    ...Object.values(CATEGORY_SEO),
    ...Object.values(GENRE_SEO),
    ...GUIDES.map((g) => ({ title: `${g.title} | Al Kareem`, description: g.description })),
  ];
  for (const p of pages) {
    expect(p.title.length, p.title).toBeLessThanOrEqual(TITLE_MAX);
    expect(p.description.length, p.description).toBeLessThanOrEqual(DESCRIPTION_MAX);
  }
});
