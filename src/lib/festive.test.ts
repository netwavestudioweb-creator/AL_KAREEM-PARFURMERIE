import { describe, expect, it } from "vitest";
import { festiveGreeting, isFestiveSeason } from "./festive";

describe("isFestiveSeason", () => {
  it("est actif du 1er décembre au 6 janvier inclus", () => {
    expect(isFestiveSeason(new Date(2026, 11, 1))).toBe(true);
    expect(isFestiveSeason(new Date(2026, 11, 25))).toBe(true);
    expect(isFestiveSeason(new Date(2026, 11, 31, 23, 59))).toBe(true);
    expect(isFestiveSeason(new Date(2027, 0, 1))).toBe(true);
    expect(isFestiveSeason(new Date(2027, 0, 6, 23, 59))).toBe(true);
  });

  it("se coupe seul en dehors des fêtes", () => {
    expect(isFestiveSeason(new Date(2026, 10, 30))).toBe(false);
    expect(isFestiveSeason(new Date(2027, 0, 7))).toBe(false);
    expect(isFestiveSeason(new Date(2027, 5, 15))).toBe(false);
  });
});

describe("festiveGreeting", () => {
  it("souhaite de belles fêtes en décembre", () => {
    expect(festiveGreeting(new Date(2026, 11, 10))).toContain("très belles fêtes");
  });
  it("souhaite la bonne année du 1er au 6 janvier", () => {
    expect(festiveGreeting(new Date(2027, 0, 2))).toContain("bonne année 2027");
  });
  it("ne dit rien hors saison", () => {
    expect(festiveGreeting(new Date(2027, 0, 7))).toBeNull();
  });
});
