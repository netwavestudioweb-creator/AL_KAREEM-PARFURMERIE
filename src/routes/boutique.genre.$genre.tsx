import { createFileRoute, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { SiteLayout } from "@/components/layout";
import { ShopListing } from "@/components/shop-listing";
import { matchesGenre, type Genre } from "@/lib/catalog";
import { fetchCategories, fetchProducts } from "@/lib/products";
import { GENRE_SEO } from "@/lib/category-seo";
import { jsonLd } from "@/lib/json-ld";
import { breadcrumbJsonLd } from "@/lib/local-seo";
import { OG_IMAGE_META, SITE_CONFIG, getCanonicalUrl } from "@/lib/site-config";

const VALID_GENRES = ["femme", "homme", "unisexe"];

export const Route = createFileRoute("/boutique/genre/$genre")({
  loader: async ({ params, context }) => {
    const norm = params.genre.toLowerCase();
    if (!VALID_GENRES.includes(norm)) {
      throw notFound();
    }

    await Promise.all([
      context.queryClient.ensureQueryData({
        queryKey: ["products"],
        queryFn: () => fetchProducts(),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["categories"],
        queryFn: fetchCategories,
      }),
    ]);
  },
  head: ({ params }) => {
    const genreCapitalized =
      params.genre.charAt(0).toUpperCase() + params.genre.slice(1).toLowerCase();
    const seo = GENRE_SEO[params.genre.toLowerCase()];
    const title = seo?.title ?? `Parfums ${genreCapitalized} à Cotonou — Al Kareem Parfumerie`;
    const desc =
      seo?.description ??
      `Sélection de parfums ${params.genre.toLowerCase()} à Cotonou, Bénin. Flacons 100 % authentiques, paiement à la livraison.`;
    const url = getCanonicalUrl(`/boutique/genre/${params.genre.toLowerCase()}`);

    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:site_name", content: SITE_CONFIG.name },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        ...OG_IMAGE_META,
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: desc },
        { name: "twitter:image", content: SITE_CONFIG.ogImageUrl },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: jsonLd(
            breadcrumbJsonLd([
              { name: "Boutique", path: "/boutique" },
              {
                name: `Parfums ${params.genre.toLowerCase()}`,
                path: `/boutique/genre/${params.genre.toLowerCase()}`,
              },
            ]),
          ),
        },
      ],
    };
  },
  component: GenrePage,
});

function GenrePage() {
  const { genre } = Route.useParams();
  const normGenre = genre.toLowerCase() as Genre;
  const label = normGenre.charAt(0).toUpperCase() + normGenre.slice(1);

  const { data: products = [], isPending } = useQuery({
    queryKey: ["products"],
    queryFn: () => fetchProducts(),
  });
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  const genreProducts = useMemo(
    () => products.filter((p) => matchesGenre(p, normGenre)),
    [products, normGenre],
  );

  return (
    <SiteLayout>
      <ShopListing
        title={`Parfums ${normGenre} à Cotonou`}
        subtitle={normGenre === "unisexe" ? "Pour elle comme pour lui" : `Sélection ${normGenre}`}
        crumbs={[{ label: "Accueil", to: "/" }, { label: "Boutique", to: "/boutique" }, { label }]}
        products={genreProducts}
        categories={categories}
        fixedGenre={normGenre}
        loading={isPending && products.length === 0}
      />
    </SiteLayout>
  );
}
