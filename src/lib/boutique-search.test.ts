import { describe, expect, it } from "vitest";
import { parseBoutiqueSearch, searchDefaults } from "./boutique-search";

const parse = (raw: unknown) => parseBoutiqueSearch(raw as never);

describe("parseBoutiqueSearch", () => {
  it("applique les valeurs par défaut et ignore les paramètres inconnus", () => {
    expect(parse({})).toEqual(searchDefaults);
    expect(parse({ max: 5 })).toEqual(searchDefaults);
  });

  it("garde les valeurs valides et lit un nombre comme une recherche", () => {
    expect(parse({ q: "khamrah", promo: true, sort: "prix-asc" })).toMatchObject({
      q: "khamrah",
      promo: true,
      sort: "prix-asc",
    });
    expect(parse({ q: 9 }).q).toBe("9");
  });

  it("remplace une valeur invalide au lieu de planter", () => {
    expect(parse({ q: { a: 1 }, promo: "oui", sort: null })).toEqual(searchDefaults);
  });
});
