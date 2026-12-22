import { describe, expect, it } from "vitest";
import { breadcrumbJsonLd, storeJsonLd } from "./local-seo";
import { WHATSAPP_NUMBER } from "./products";
import { SITE_CONFIG } from "./site-config";

const EMPTY = { streetAddress: null, openingHours: null, geo: null, googleMapsUrl: null };

describe("storeJsonLd", () => {
  it("ne publie ni adresse, ni horaires, ni position tant qu'ils ne sont pas confirmés", () => {
    const store = storeJsonLd(EMPTY);
    expect(store.address).not.toHaveProperty("streetAddress");
    for (const key of ["openingHoursSpecification", "geo", "hasMap", "aggregateRating"])
      expect(store).not.toHaveProperty(key);
  });

  it("publie ces informations dès qu'elles sont remplies", () => {
    const store = storeJsonLd({
      streetAddress: "Rue de test",
      openingHours: [{ days: ["Monday"], opens: "08:00", closes: "12:00", label: "Lun" }],
      geo: { latitude: 1, longitude: 2 },
      googleMapsUrl: "https://maps.example/x",
    });
    expect(store.address).toMatchObject({ streetAddress: "Rue de test" });
    expect(store).toMatchObject({
      geo: { "@type": "GeoCoordinates", latitude: 1, longitude: 2 },
      hasMap: "https://maps.example/x",
      openingHoursSpecification: [{ dayOfWeek: ["Monday"], opens: "08:00", closes: "12:00" }],
    });
  });

  it("garde le même numéro partout", () => {
    expect(SITE_CONFIG.phone).toBe(`+${WHATSAPP_NUMBER}`);
    expect(SITE_CONFIG.whatsapp).toBe(SITE_CONFIG.phone);
    expect(SITE_CONFIG.phoneDisplay.replace(/ /g, "")).toBe(SITE_CONFIG.phone);
  });
});

describe("breadcrumbJsonLd", () => {
  it("part de l'accueil et numérote les niveaux", () => {
    const list = breadcrumbJsonLd([{ name: "Contact", path: "/contact" }]).itemListElement;
    expect(list.map((i) => [i.position, i.name, i.item])).toEqual([
      [1, "Accueil", `${SITE_CONFIG.url}/`],
      [2, "Contact", `${SITE_CONFIG.url}/contact`],
    ]);
  });
});
