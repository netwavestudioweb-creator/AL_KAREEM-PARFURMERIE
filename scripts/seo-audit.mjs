// Audit SEO en lecture seule : node scripts/seo-audit.mjs [URL de base] [fichier.json]
// Lit le HTML envoyé par le serveur (aucun JavaScript exécuté), 8 requêtes à la fois.
import { writeFileSync } from "node:fs";

const base = (process.argv[2] || "https://www.al-kareemparfurmerie.com").replace(/\/$/, "");
const out = process.argv[3];
const PROD = "https://www.al-kareemparfurmerie.com";
const t0 = Date.now();

const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
const attrs = (tag) => {
  const o = {};
  for (const m of tag.matchAll(/([a-zA-Z:-]+)(?:="([^"]*)")?/g))
    o[m[1].toLowerCase()] ??= decode(m[2] ?? "");
  return o;
};
async function pool(items, n, fn) {
  const res = [];
  let i = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (i < items.length) {
        const k = i++;
        res[k] = await fn(items[k]);
      }
    }),
  );
  return res;
}
const typeOf = (p) =>
  p === "/"
    ? "accueil"
    : p === "/boutique"
      ? "boutique"
      : p.startsWith("/boutique/genre/")
        ? "genre"
        : p.startsWith("/boutique/")
          ? "catégorie"
          : p.startsWith("/parfum/")
            ? "fiche"
            : p.startsWith("/marques/")
              ? "marque"
              : p.startsWith("/conseils/")
                ? "article"
                : "fixe";

function analyse(path, status, html) {
  const metas = [...html.matchAll(/<meta\b[^>]*>/g)].map((m) => attrs(m[0]));
  const meta = (k) => metas.filter((m) => m.property === k || m.name === k).map((m) => m.content);
  const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => attrs(m[0].slice(4)));
  const links = [...html.matchAll(/<link\b[^>]*>/g)].map((m) => attrs(m[0]));
  const ld = [];
  const walk = (x) => {
    if (Array.isArray(x)) x.forEach(walk);
    else if (x && typeof x === "object") {
      if (x["@type"]) ld.push(...[x["@type"]].flat());
      if (x["@graph"]) walk(x["@graph"]);
    }
  };
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      walk(JSON.parse(m[1]));
    } catch {
      ld.push("INVALIDE");
    }
  }
  return {
    path,
    type: typeOf(path),
    status,
    title: decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? ""),
    desc: meta("description").at(-1) ?? "",
    robots: meta("robots").at(-1) ?? "",
    h1: [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map((m) =>
      decode(m[1].replace(/<[^>]+>/g, "")).trim(),
    ),
    canonical: links.filter((l) => l.rel === "canonical").map((l) => l.href),
    og: Object.fromEntries(
      [
        "og:title",
        "og:description",
        "og:image",
        "og:image:width",
        "og:image:height",
        "og:url",
        "og:type",
        "twitter:card",
      ].map((k) => [k, meta(k)]),
    ),
    ld: [...new Set(ld)],
    imgs: imgs.map((i) => ({
      src: i.src,
      alt: "alt" in i ? i.alt : null,
      hidden: "aria-hidden" in i,
      lazy: i.loading === "lazy",
      prio: i.fetchpriority === "high",
      dims: "width" in i && "height" in i,
    })),
  };
}
const get = async (path) => {
  for (let a = 0; ; a++) {
    try {
      const r = await fetch(base + path, { signal: AbortSignal.timeout(25000) });
      return analyse(path, r.status, await r.text());
    } catch (e) {
      if (a >= 1) return { path, type: typeOf(path), status: String(e.message), error: true };
    }
  }
};

const xml = await (await fetch(base + "/sitemap.xml")).text();
const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
  path:
    decode(m[1].match(/<loc>(.*?)<\/loc>/)[1])
      .replace(PROD, "")
      .replace(base, "") || "/",
  lastmod: m[1].match(/<lastmod>(.*?)<\/lastmod>/)?.[1],
}));
const EXTRA = ["/cgv", "/confidentialite", "/mentions-legales", "/panier"];
const pages = await pool([...new Set([...entries.map((e) => e.path), ...EXTRA])], 8, get);
const ok = pages.filter((p) => !p.error && p.status === 200);

const by = (f) =>
  ok.reduce((o, p) => ((o[p.type] ??= []).push(p), o), {}) &&
  Object.fromEntries(
    Object.entries(ok.reduce((o, p) => ((o[p.type] ??= []).push(p), o), {})).map(([k, v]) => [
      k,
      f(v),
    ]),
  );
const EMOJI = /\p{Extended_Pictographic}/u;
const fiches = ok.filter((p) => p.type === "fiche");
const summary = {
  base,
  date: new Date().toISOString(),
  sitemap: {
    total: entries.length,
    avecLastmod: entries.filter((e) => e.lastmod).length,
    parType: entries.reduce((o, e) => ((o[typeOf(e.path)] = (o[typeOf(e.path)] ?? 0) + 1), o), {}),
  },
  erreurs: pages.filter((p) => p.error || p.status !== 200).map((p) => [p.path, p.status]),
  parType: by((v) => {
    const im = v.flatMap((p) => p.imgs);
    return {
      pages: v.length,
      images: im.length,
      sansAttributAlt: im.filter((i) => i.alt === null).length,
      altVide: im.filter((i) => i.alt === "").length,
      sansDimensions: im.filter((i) => !i.dims).length,
      sansLazyNiPriorite: im.filter((i) => !i.lazy && !i.prio).length,
      avecCanonical: v.filter((p) => p.canonical.length === 1).length,
      h1Unique: v.filter((p) => p.h1.length === 1).length,
      og: Object.fromEntries(
        Object.keys(v[0].og).map((k) => [k, v.filter((p) => p.og[k].length).length]),
      ),
      ogEnDouble: v.filter((p) => p.og["og:title"].length > 1 || p.og["og:image"].length > 1)
        .length,
      jsonLd: v.flatMap((p) => p.ld).reduce((o, t) => ((o[t] = (o[t] ?? 0) + 1), o), {}),
    };
  }),
  fiches: {
    total: fiches.length,
    titresPlus60: fiches.filter((p) => [...p.title].length > 60).length,
    descEmoji: fiches.filter((p) => EMOJI.test(p.desc)).length,
    descPlus155: fiches.filter((p) => [...p.desc].length > 155).length,
    descEmojiOuPlus155: fiches.filter((p) => EMOJI.test(p.desc) || [...p.desc].length > 155).length,
  },
};
if (out) writeFileSync(out, JSON.stringify({ summary, pages }, null, 1));
console.log(JSON.stringify(summary, null, 1));
console.error(`Durée : ${((Date.now() - t0) / 1000).toFixed(1)} s`);
