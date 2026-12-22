import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PHOTO_PATH, sitePhotoUrl } from "./site-photo";

const PRIMARY = "https://base.supabase.co";
const THUMBS = `${PRIMARY}/storage/v1/object/public/product-images/thumbs`;

beforeEach(() => vi.stubEnv("VITE_SUPABASE_URL", PRIMARY));
afterEach(() => vi.unstubAllEnvs());

describe("sitePhotoUrl", () => {
  it("sert les vignettes de la base principale depuis le site", () => {
    expect(sitePhotoUrl(`${THUMBS}/400/products/ab-12.webp`)).toBe(
      "/photos/400/products/ab-12.webp",
    );
    expect(sitePhotoUrl(`${THUMBS}/900/ab-12.webp`)).toBe("/photos/900/ab-12.webp");
  });

  it("laisse les autres images intactes", () => {
    for (const url of [
      `${THUMBS}/400/products/ab.webp`.replace("base.", "secours."),
      `${PRIMARY}/storage/v1/object/public/product-images/products/ab.jpg`,
      "/assets/local.webp",
      "data:image/svg+xml,x",
    ])
      expect(sitePhotoUrl(url)).toBe(url);
  });

  it("n'accepte que des vignettes du catalogue sur la route", () => {
    expect(PHOTO_PATH.test("400/products/ab-12.webp")).toBe(true);
    for (const bad of ["../x.webp", "400/../x.webp", "300/a.webp", "400/a.jpg", "400/a.webp?x=1"])
      expect(PHOTO_PATH.test(bad)).toBe(false);
  });
});
