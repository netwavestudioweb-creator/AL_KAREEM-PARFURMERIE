import { brandOf } from "./brands";
import { matchesGenre, normalizeSearch, type Product } from "./catalog";

/** Nature du produit selon son rayon : un déodorant ou un diffuseur n'est pas « un parfum ». */
const KIND_BY_CATEGORY: Record<string, string> = {
  deodorants: "déodorant",
  "diffuseurs-de-parfum": "diffuseur de parfum",
  "brumes-sprays-corporels": "brume",
  "huiles-concentrees": "huile concentrée",
  "coffrets-cadeaux": "coffret",
};

export function genreLabel(p: Product): string {
  const femme = matchesGenre(p, "femme");
  const homme = matchesGenre(p, "homme");
  if (matchesGenre(p, "unisexe") || (femme && homme)) return "unisexe";
  return femme ? "femme" : homme ? "homme" : "";
}

/** Nature du produit : « parfum », « déodorant », « désodorisant »… */
export function productKind(p: Product): string {
  if (/desodorisant|air freshener/.test(normalizeSearch(p.name))) return "désodorisant";
  return KIND_BY_CATEGORY[p.categorySlug] ?? "parfum";
}

/**
 * Texte alternatif d'une photo produit, construit depuis ses données :
 * « {nom} {marque} {contenance} – parfum {genre} – Al Kareem Cotonou ».
 * Une information absente, ou déjà dans le nom, n'est pas ajoutée.
 */
export function productAlt(p: Product, photo = 0): string {
  const name = p.name.trim();
  const compact = (s: string) => normalizeSearch(s).replace(/\s+/g, "");
  const brand = brandOf(p);
  const brandInName = brand?.keywords.some((k) => normalizeSearch(name).includes(k));
  const volumeInName = p.volume && compact(name).includes(compact(p.volume));

  const head = [
    name,
    brand && !brandInName ? brand.name : "",
    p.volume && !volumeInName ? p.volume : "",
  ];
  const nature = productKind(p);
  const genre = genreLabel(p);
  // « Brume Lattafa – brume » n'apprend rien : la nature n'est redite que pour porter le genre.
  const natureInName = normalizeSearch(name).includes(normalizeSearch(nature));
  const kind = natureInName && !genre ? [] : [nature, genre];
  return [
    head.filter(Boolean).join(" "),
    kind.filter(Boolean).join(" "),
    "Al Kareem Cotonou",
    photo > 0 ? `photo ${photo + 1}` : "",
  ]
    .filter(Boolean)
    .join(" – ");
}
