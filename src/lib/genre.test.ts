import { describe, expect, it } from "vitest";
import { matchesGenre, type Product } from "./catalog";

const p = (name: string, description = "", category = "Parfums") =>
  ({ name, description, category }) as Product;

describe("matchesGenre", () => {
  it("reconnaît les parfums mixtes décrits « pour homme et femme »", () => {
    expect(matchesGenre(p("Hayaati", "Parfum boisé pour homme et femme"), "unisexe")).toBe(true);
    expect(matchesGenre(p("Nouf", "Oriental pour femme et homme"), "unisexe")).toBe(true);
    expect(matchesGenre(p("Opulent", "Adéquat pour homme & femme"), "unisexe")).toBe(true);
    expect(matchesGenre(p("X", "Un parfum mixte"), "unisexe")).toBe(true);
    expect(matchesGenre(p("X", "", "Senteurs Unisexe"), "unisexe")).toBe(true);
  });

  it("ne classe pas en unisexe un parfum pour un seul genre", () => {
    expect(matchesGenre(p("Liam grey", "Un agréable parfum pour homme"), "unisexe")).toBe(false);
    expect(matchesGenre(p("Layaan", "Parfum floral fruité pour femme"), "unisexe")).toBe(false);
  });

  it("garde un parfum mixte dans les rayons femme et homme", () => {
    const mixte = p("Hayaati", "Parfum pour homme et femme");
    expect(matchesGenre(mixte, "femme")).toBe(true);
    expect(matchesGenre(mixte, "homme")).toBe(true);
  });
});
