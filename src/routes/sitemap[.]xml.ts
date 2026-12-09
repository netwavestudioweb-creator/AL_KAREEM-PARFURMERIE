import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { SITE_CONFIG } from "@/lib/site-config";
import { BRANDS } from "@/lib/brands";
import { GUIDES } from "@/lib/guides";

const BASE_URL = process.env.VITE_SITE_URL || process.env.SITE_URL || SITE_CONFIG.url;

const STATIC_PATHS = [
  { path: "/", priority: "1.0", changefreq: "weekly" as const },
  { path: "/boutique", priority: "0.9", changefreq: "daily" as const },
  { path: "/a-propos", priority: "0.5", changefreq: "monthly" as const },
  { path: "/contact", priority: "0.5", changefreq: "monthly" as const },
  { path: "/conseils", priority: "0.7", changefreq: "monthly" as const },
  // Pages légales absentes : elles sont en noindex.
];

const CATEGORY_PATHS = [
  "/boutique/parfums",
  "/boutique/huiles-concentrees",
  "/boutique/senteurs-unisexe",
  "/boutique/brumes-sprays-corporels",
  "/boutique/deodorants",
  "/boutique/coffrets-cadeaux",
  "/boutique/genre/femme",
  "/boutique/genre/homme",
  "/boutique/genre/unisexe",
  ...BRANDS.map((b) => `/marques/${b.slug}`),
  ...GUIDES.map((g) => `/conseils/${g.slug}`),
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        // Même base que le site (variables VITE_ en priorité) : sinon le plan du site peut lire
        // une autre base que celle affichée aux clients et oublier les parfums récents.
        const url = import.meta.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
        const key =
          import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY;
        let productPaths: { path: string; lastmod?: string }[] = [];
        if (url && key) {
          try {
            const sb = createClient(url, key, {
              auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
            });
            const { data } = await sb.from("products").select("slug,updated_at");
            productPaths = (data ?? []).map((p) => ({
              path: `/parfum/${p.slug}`,
              lastmod: p.updated_at ? new Date(p.updated_at).toISOString() : undefined,
            }));
          } catch {
            /* ignore */
          }
        }

        const urls = [
          ...STATIC_PATHS.map((e) => ({ ...e })),
          ...CATEGORY_PATHS.map((path) => ({
            path,
            priority: "0.8",
            changefreq: "weekly" as const,
          })),
          ...productPaths.map((p) => ({
            path: p.path,
            lastmod: p.lastmod,
            changefreq: "weekly" as const,
            priority: "0.7",
          })),
        ].map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            "lastmod" in e && e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
