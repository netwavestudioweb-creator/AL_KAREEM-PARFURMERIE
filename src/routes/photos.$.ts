import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { PHOTO_PATH } from "@/lib/site-photo";

/**
 * Vignettes du catalogue servies par le site, en WebP, et gardées par le CDN.
 * Le nom du fichier change avec la photo : un cache long est sans risque.
 * En cas de problème : redirection vers la vignette d'origine.
 */
export const Route = createFileRoute("/photos/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        const origin = import.meta.env.VITE_SUPABASE_URL as string | undefined;
        if (!origin || !PHOTO_PATH.test(path)) return new Response(null, { status: 404 });

        const source = `${origin}/storage/v1/object/public/product-images/thumbs/${path}`;
        try {
          const res = await fetch(source, { signal: AbortSignal.timeout(8000) });
          if (!res.ok) throw new Error(`Photo indisponible (${res.status})`);
          const original = Buffer.from(await res.arrayBuffer());
          const { default: sharp } = await import("sharp");
          const webp = await sharp(original).rotate().webp({ quality: 62 }).toBuffer();
          // Certaines vignettes sont déjà en WebP : on garde la plus légère.
          const keep = res.headers.get("content-type") === "image/webp";
          const body = keep && original.length <= webp.length ? original : webp;
          return new Response(new Uint8Array(body), {
            headers: {
              "Content-Type": "image/webp",
              "Cache-Control": "public, max-age=2592000, s-maxage=31536000",
            },
          });
        } catch (err) {
          console.error(`[Photo ${path}]`, err);
          return new Response(null, {
            status: 302,
            headers: { Location: source, "Cache-Control": "public, max-age=300" },
          });
        }
      },
    },
  },
});
