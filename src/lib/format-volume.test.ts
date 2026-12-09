import { describe, expect, it } from "vitest";
import { formatVolume } from "./catalog";

describe("formatVolume", () => {
  it("harmonise les contenances", () => {
    expect(formatVolume("100ml")).toBe("100 ml");
    expect(formatVolume("100 ML")).toBe("100 ml");
    expect(formatVolume(" 3ml ")).toBe("3 ml");
    expect(formatVolume("2 x 50ml")).toBe("2 x 50 ml");
    expect(formatVolume("")).toBeNull();
    expect(formatVolume(null)).toBeNull();
  });
});
