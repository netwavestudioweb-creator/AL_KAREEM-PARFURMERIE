import type { Product } from "./catalog";
import { SITE_CONFIG } from "./site-config";

export const SHARE_WIDTH = 1200;
export const SHARE_HEIGHT = 630;

/**
 * Photo du flacon à utiliser pour l'aperçu de partage, sinon null. Limitée au stockage
 * Supabase : la route /og/parfum ne doit pas servir de relais vers une adresse quelconque.
 */
export function sharePhotoUrl(p: Product): string | null {
  for (const url of [p.largeImages[0], p.rawImage]) {
    if (url && /^https:\/\/[a-z0-9-]+\.supabase\.co\//i.test(url)) return url;
  }
  return null;
}

/**
 * Adresse de l'aperçu 1200×630 d'une fiche, servi par le site (route /og/parfum/<slug>.jpg).
 * `v` change avec la photo : WhatsApp et Facebook rafraîchissent alors leur cache.
 */
export function shareImageUrl(p: Product): string {
  const photo = sharePhotoUrl(p);
  if (!photo) return SITE_CONFIG.ogImageUrl;
  const file = photo.split("?")[0].split("/").pop() ?? "";
  const version = file.replace(/[^a-z0-9]/gi, "").slice(0, 8);
  return `${SITE_CONFIG.url}/og/parfum/${encodeURIComponent(p.slug)}.jpg?v=${version}`;
}
