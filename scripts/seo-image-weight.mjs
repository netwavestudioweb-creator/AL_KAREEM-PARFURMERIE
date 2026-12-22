// Poids des images citées dans le HTML de l'accueil : node scripts/seo-image-weight.mjs [URL de base]
const base = (process.argv[2] || "https://www.al-kareemparfurmerie.com").replace(/\/$/, "");
const html = await (await fetch(base + "/")).text();
const dec = (s) => s.replace(/&amp;/g, "&");
const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
const urls = [
  ...new Set(
    imgs
      .map((t) => dec(t.match(/ src="([^"]+)"/)?.[1] ?? ""))
      .filter((u) => u && !u.startsWith("data:")),
  ),
];
const rows = await Promise.all(
  urls.map(async (u) => {
    const r = await fetch(new URL(u, base), { signal: AbortSignal.timeout(25000) });
    return {
      ko: +((await r.arrayBuffer()).byteLength / 1024).toFixed(1),
      status: r.status,
      type: r.headers.get("content-type"),
      u: u.split("?")[0],
    };
  }),
);
rows.sort((a, b) => b.ko - a.ko);
console.log({
  balises: imgs.length,
  fichiers: rows.length,
  totalKo: +rows.reduce((s, r) => s + r.ko, 0).toFixed(1),
  plus200Ko: rows.filter((r) => r.ko > 200).length,
});
console.log(rows.slice(0, 5));
console.log(
  "types",
  rows.reduce((o, r) => ((o[r.type] = (o[r.type] ?? 0) + 1), o), {}),
);
console.log(
  "Image principale :",
  dec(imgs.find((t) => /fetchpriority="high"/i.test(t)) ?? "aucune"),
);
