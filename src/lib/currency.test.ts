import { describe, expect, it } from "vitest";
import { formatFCFA } from "./currency";

describe("formatFCFA", () => {
  it("donne exactement le même texte qu'Intl.NumberFormat en français", () => {
    const intl = new Intl.NumberFormat("fr-FR");
    for (const n of [0, 5, 999, 1000, 13000, 125500, 1250000, 12345678, -4500])
      expect(formatFCFA(n)).toBe(`${intl.format(n)} FCFA`);
  });
});
