const THUMB =
  /^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\/product-images\/thumbs\/((?:400|900)\/[\w/-]+\.webp)$/i;

/** Chemins acceptés par la route /photos : une vignette du catalogue, rien d'autre. */
export const PHOTO_PATH = /^(?:400|900)\/[\w/-]+\.webp$/i;

/**
 * Adresse d'une vignette servie par le site (route /photos) au lieu de Supabase : pas de nouvelle
 * connexion à ouvrir avant la photo, et du vrai WebP, plus léger. À utiliser pour l'affichage
 * seulement ; les données produit gardent l'adresse d'origine. Toute autre image reste intacte.
 */
export function sitePhotoUrl(url: string): string {
  const primary = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const path = primary && url.startsWith(`${primary}/`) ? url.match(THUMB)?.[1] : undefined;
  return path ? `/photos/${path}` : url;
}
