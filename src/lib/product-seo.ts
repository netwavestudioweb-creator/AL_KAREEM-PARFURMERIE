import { BRANDS } from "./brands";
import { normalizeSearch, type Product } from "./catalog";
import { formatFCFA } from "./currency";
import { genreLabel, productKind } from "./product-alt";

/** Au-delà, Google coupe le titre ou la description dans ses résultats. */
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 155;

/** Familles et notes reconnues dans la fiche : [texte affiché, motif sans accent]. */
const FAMILIES: [string, RegExp][] = [
  ["oriental", /\borienta(l|ux)\b/],
  ["boisé", /\bboisee?s?\b/],
  ["floral", /\bflora(l|le|ux)\b/],
  ["fruité", /\bfruitee?s?\b/],
  ["gourmand", /\bgourmande?s?\b/],
  ["épicé", /\bepicee?s?\b|\bepices\b/],
  ["aromatique", /\baromatique\b/],
  ["musqué", /\bmusquee?\b/],
  ["frais", /\bfrais\b|\bfraiche\b|\bfraicheur\b/],
];

// Les expressions longues d'abord : « poivre rose » n'est pas une note de rose.
const NOTES: [string, RegExp][] = [
  ["poivre rose", /\bpoivre rose\b/],
  ["fleur d'oranger", /\bfleurs? d.oranger\b/],
  ["noix de muscade", /\bnoix de muscade\b/],
  ["noix de coco", /\bnoix de coco\b/],
  ["fève tonka", /\bfeve (de )?tonka\b/],
  ["bois de santal", /\bbois de santal\b/],
  ["fruits rouges", /\bfruits rouges\b/],
  ["oud", /\boud\b/],
  ["vanille", /\bvanille\b/],
  ["ambre", /\bambre\b/],
  ["musc", /\bmusc\b/],
  ["caramel", /\bcaramel\b/],
  ["safran", /\bsafran\b/],
  ["cuir", /\bcuir\b/],
  ["lavande", /\blavande\b/],
  ["bergamote", /\bbergamote\b/],
  ["pamplemousse", /\bpamplemousse\b/],
  ["cannelle", /\bcannelle\b/],
  ["pomme", /\bpomme\b/],
  ["pêche", /\bpeche\b/],
  ["fraise", /\bfraise\b/],
  ["framboise", /\bframboise\b/],
  ["jasmin", /\bjasmin\b/],
  ["rose", /\brose\b/],
  ["cèdre", /\bcedre\b/],
  ["vétiver", /\bvetiver\b/],
  ["menthe", /\bmenthe\b/],
  ["café", /\bcafe\b/],
  ["cacao", /\bcacao\b/],
  ["coco", /\bcoco\b/],
  ["amande", /\bamande\b/],
  ["orange", /\borange\b/],
];

function detect(text: string, words: [string, RegExp][]): string[] {
  let rest = text;
  const found: string[] = [];
  for (const [label, pattern] of words) {
    if (!pattern.test(rest)) continue;
    found.push(label);
    rest = rest.replace(new RegExp(pattern, "g"), " ");
  }
  return found;
}

function list(words: string[]): string {
  return words.length < 2
    ? (words[0] ?? "")
    : `${words.slice(0, -1).join(", ")} et ${words.at(-1)}`;
}

/** Variantes d'une même fiche et fabricant : « A/B/C by X » → { variants: [A, B, C], maker: "by X" }. */
function splitName(raw: string): { variants: string[]; maker: string } {
  let name = raw.replace(/\s+/g, " ").trim();
  for (const b of BRANDS) name = name.replace(new RegExp(`\\b${b.name}\\b`, "gi"), b.name);
  const maker = name.match(/ (?:by|de la maison) .+$/)?.[0] ?? "";
  const variants = name
    .slice(0, name.length - maker.length)
    .split("/")
    .map((v) => v.trim())
    .filter(Boolean)
    .map((v) => v[0].toUpperCase() + v.slice(1));
  return { variants, maker: maker.replace(/^ de la maison /, " by ") };
}

/** Le nom le plus complet qui tient dans `max`, en retirant les dernières variantes. */
function fittingName(raw: string, max: number): { name: string; kept: number } | null {
  const { variants, maker } = splitName(raw);
  for (let n = variants.length; n > 0; n--) {
    const name = variants.slice(0, n).join(", ") + maker;
    if (name.length <= max) return { name, kept: n };
  }
  return null;
}

/** Dernier recours : coupe entre deux mots, sans finir sur « by », « de »… */
function cutName(raw: string, max: number): string {
  const { variants, maker } = splitName(raw);
  const words = (variants[0] + maker).split(" ");
  while (words.length > 1 && words.join(" ").length > max) words.pop();
  while (words.length > 1 && /^(by|de|du|pour|et|and|al|the)$/i.test(words.at(-1)!)) words.pop();
  return words.join(" ").slice(0, max);
}

/** Titre Google : « {nom} : prix à Cotonou | Al Kareem », 60 caractères au plus. */
export function productTitle(p: Product): string {
  const { variants, maker } = splitName(p.name);
  const long = `${variants.join(", ")}${maker} : prix à Cotonou | Al Kareem`;
  if (long.length <= TITLE_MAX) return long;
  const city = " à Cotonou | Al Kareem";
  const shop = " | Al Kareem";
  const withCity = fittingName(p.name, TITLE_MAX - city.length);
  // Nom entier, ou au moins deux variantes : sinon mieux vaut céder « à Cotonou » que le nom.
  if (withCity && (withCity.kept === variants.length || withCity.kept > 1))
    return withCity.name + city;
  const withShop = fittingName(p.name, TITLE_MAX - shop.length);
  if (withShop) return withShop.name + shop;
  return cutName(p.name, TITLE_MAX - city.length) + city;
}

/**
 * Description Google construite à partir des faits de la fiche (genre, familles, notes, prix).
 * Le texte saisi en base n'est pas repris tel quel : il contient des emojis et des abréviations.
 */
export function productDescription(p: Product): string {
  const text = normalizeSearch(p.description);
  const kind = productKind(p);
  const genre = genreLabel(p);
  const forWhom = genre === "unisexe" ? "pour homme et femme" : genre ? `pour ${genre}` : "";
  // « Stella désodorisant : désodorisant » n'apprend rien.
  const shownKind = normalizeSearch(p.name).includes(normalizeSearch(kind)) && !forWhom ? "" : kind;
  const perfume = kind === "parfum";
  const notes = perfume || kind === "brume" ? detect(text, NOTES).slice(0, 4) : [];
  // Un duo « chaud et frais » n'est pas « un parfum frais ».
  const families = perfume
    ? detect(text, FAMILIES)
        .filter((f) => f !== "frais" || !/\bchaude?s?\b/.test(text))
        .slice(0, 2)
    : [];
  const lasting = perfume && /\blongue tenue\b/.test(text) ? "longue tenue" : "";

  const price = `${formatFCFA(p.price)}, paiement à la réception, livraison à Cotonou et au Bénin.`;
  const build = (n: number, withLasting: boolean) => {
    const facts = [
      [shownKind, list(families), forWhom].filter(Boolean).join(" "),
      n > 0
        ? `${n > 1 ? "notes" : "note"} ${/^[aeiouyéèê]/i.test(notes[0]) ? "d'" : "de "}${list(notes.slice(0, n))}`
        : "",
      withLasting ? lasting : "",
    ]
      .filter(Boolean)
      .join(", ");
    return facts ? ` : ${facts}. ${price}` : ` : ${price}`;
  };

  const { variants, maker } = splitName(p.name);
  const full = variants.join(", ") + maker;
  for (let n = notes.length; n >= 0; n--) {
    for (const withLasting of [true, false]) {
      const out = full + build(n, withLasting);
      if (out.length <= DESCRIPTION_MAX) return out;
    }
  }
  const details = build(0, false);
  const max = DESCRIPTION_MAX - details.length;
  return (fittingName(p.name, max)?.name ?? cutName(p.name, max)) + details;
}
