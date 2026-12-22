import { LOCAL_INFO, SITE_CONFIG, getCanonicalUrl } from "./site-config";

const ORGANIZATION_ID = `${SITE_CONFIG.url}/#organization`;

/**
 * Fiche unique de la boutique pour Google, présente sur toutes les pages.
 * `Store` est à la fois une organisation et un commerce local dans schema.org.
 * Les informations non confirmées (`null` dans LOCAL_INFO) sont omises, jamais devinées.
 */
export function storeJsonLd(local: typeof LOCAL_INFO = LOCAL_INFO) {
  const { founder } = SITE_CONFIG;
  const areaServed = [
    ...SITE_CONFIG.citiesServed.map((name) => ({ "@type": "City", name })),
    ...SITE_CONFIG.areaServed.map((name) => ({ "@type": "Country", name })),
  ];
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "Store"],
    "@id": ORGANIZATION_ID,
    name: SITE_CONFIG.name,
    alternateName: SITE_CONFIG.alternateNames,
    url: SITE_CONFIG.url,
    logo: {
      "@type": "ImageObject",
      url: SITE_CONFIG.logoUrl,
      width: "512",
      height: "512",
    },
    image: SITE_CONFIG.ogImageUrl,
    description: SITE_CONFIG.description,
    telephone: SITE_CONFIG.phone,
    address: {
      "@type": "PostalAddress",
      ...(local.streetAddress ? { streetAddress: local.streetAddress } : {}),
      addressLocality: SITE_CONFIG.address.addressLocality,
      addressCountry: SITE_CONFIG.address.addressCountry,
    },
    ...(local.geo ? { geo: { "@type": "GeoCoordinates", ...local.geo } } : {}),
    ...(local.googleMapsUrl ? { hasMap: local.googleMapsUrl } : {}),
    ...(local.openingHours
      ? {
          openingHoursSpecification: local.openingHours.map((h) => ({
            "@type": "OpeningHoursSpecification",
            dayOfWeek: h.days,
            opens: h.opens,
            closes: h.closes,
          })),
        }
      : {}),
    currenciesAccepted: SITE_CONFIG.currency,
    paymentAccepted: SITE_CONFIG.paymentMethods.join(", "),
    sameAs: [...SITE_CONFIG.sameAs, `https://wa.me/${SITE_CONFIG.whatsapp.replace(/[^0-9]/g, "")}`],
    areaServed,
    founder: {
      "@type": "Person",
      "@id": `${SITE_CONFIG.url}/a-propos#fondatrice`,
      name: founder.name,
      givenName: founder.givenName,
      familyName: founder.familyName,
      jobTitle: founder.jobTitle,
      image: founder.imageUrl,
      url: `${SITE_CONFIG.url}/a-propos#fondatrice`,
      worksFor: { "@id": ORGANIZATION_ID },
      sameAs: founder.sameAs,
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: SITE_CONFIG.phone,
      contactType: "customer service",
      url: getCanonicalUrl("/contact"),
      availableLanguage: ["French"],
      areaServed,
    },
  };
}

/** Fil d'Ariane pour Google : l'accueil est ajouté, le dernier élément est la page courante. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Accueil", path: "/" }, ...items].map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: getCanonicalUrl(it.path),
    })),
  };
}
