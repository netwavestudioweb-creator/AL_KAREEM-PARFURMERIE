import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { fetchCategories, fetchProducts } from "@/lib/catalog";
import { SITE_CONFIG } from "@/lib/site-config";
import { buildSitemapEntries } from "@/lib/sitemap";

const BASE_URL = process.env.VITE_SITE_URL || process.env.SITE_URL || SITE_CONFIG.url;

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        let entries;
        try {
          // Mêmes fonctions que les pages : le plan du site lit toujours la base affichée aux clients.
          const [products, categories] = await Promise.all([fetchProducts(), fetchCategories()]);
          entries = buildSitemapEntries(products, categories);
        } catch (err) {
          console.error("[Sitemap]", err);
          // Mieux qu'un plan incomplet : Google garde le précédent et réessaie.
          return new Response("Plan du site momentanément indisponible", {
            status: 503,
            headers: { "Retry-After": "600", "Cache-Control": "no-store" },
          });
        }

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...entries.map((e) =>
            [
              `  <url>`,
              `    <loc>${BASE_URL}${encodeURI(e.path).replace(/&/g, "&amp;")}</loc>`,
              e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
              `    <changefreq>${e.changefreq}</changefreq>`,
              `    <priority>${e.priority}</priority>`,
              `  </url>`,
            ]
              .filter(Boolean)
              .join("\n"),
          ),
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
