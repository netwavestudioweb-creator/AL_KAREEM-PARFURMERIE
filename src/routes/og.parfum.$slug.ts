import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { fetchProductBySlug } from "@/lib/catalog";
import { SHARE_HEIGHT, SHARE_WIDTH, sharePhotoUrl } from "@/lib/product-share";
import { SITE_CONFIG } from "@/lib/site-config";

/**
 * Aperçu de partage d'une fiche : la photo du flacon entière, centrée en 1200×630 sur un fond
 * tiré de la même photo (floutée). JPEG, le format lu partout (WhatsApp, Facebook…).
 * En cas de problème : la photo telle quelle, sinon l'image de marque ; jamais une erreur.
 */
async function render(photoUrl: string): Promise<Uint8Array<ArrayBuffer>> {
  const res = await fetch(photoUrl, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Photo indisponible (${res.status})`);
  const source = Buffer.from(await res.arrayBuffer());

  const { default: sharp } = await import("sharp");
  const [background, photo] = await Promise.all([
    sharp(source)
      .rotate()
      .resize(SHARE_WIDTH, SHARE_HEIGHT, { fit: "cover" })
      .blur(40)
      .modulate({ brightness: 1.05 })
      .toBuffer(),
    sharp(source).rotate().resize(SHARE_WIDTH, SHARE_HEIGHT, { fit: "inside" }).toBuffer(),
  ]);
  const out = await sharp(background)
    .composite([{ input: photo, gravity: "centre" }])
    .flatten({ background: "#FBF7F0" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  return new Uint8Array(out);
}

export const Route = createFileRoute("/og/parfum/$slug")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        let photo: string | null = null;
        try {
          const product = await fetchProductBySlug(params.slug.replace(/\.jpg$/i, ""));
          photo = product && sharePhotoUrl(product);
          if (photo) {
            return new Response(await render(photo), {
              headers: {
                "Content-Type": "image/jpeg",
                // L'adresse change avec la photo (paramètre v) : long cache sans risque.
                "Cache-Control": "public, max-age=86400, s-maxage=2592000",
              },
            });
          }
        } catch (err) {
          console.error(`[Aperçu ${params.slug}]`, err);
        }
        return new Response(null, {
          status: 302,
          headers: {
            Location: photo ?? SITE_CONFIG.ogImageUrl,
            "Cache-Control": "public, max-age=300",
          },
        });
      },
    },
  },
});
