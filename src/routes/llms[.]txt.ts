import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { LOCAL_INFO, SITE_CONFIG } from "@/lib/site-config";
import { BRANDS } from "@/lib/brands";
import { GUIDES, HOME_FAQ } from "@/lib/guides";
import { CATEGORY_SEO, GENRE_SEO } from "@/lib/category-seo";

// Résumé du site pour les assistants IA (ChatGPT, Perplexity, Gemini…), au format llms.txt.
// Généré depuis les données du site : marques, catégories et conseils restent à jour.
export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: () => {
        const url = SITE_CONFIG.url;
        const lines = [
          `# ${SITE_CONFIG.name}`,
          "",
          `> Parfumerie de Cotonou (Bénin) qui vend des parfums 100 % authentiques : parfums femme, homme et unisexe, parfums orientaux (oud, musc, ambre), huiles concentrées, brumes et coffrets cadeaux. Commande sur le site ou sur WhatsApp (${SITE_CONFIG.phone}), paiement à la réception (espèces, MTN MoMo, Moov Money), livraison au Bénin et dans la sous-région (${SITE_CONFIG.areaServed.join(", ")}).`,
          "",
          `Aussi appelée : ${SITE_CONFIG.alternateNames.join(", ")}.`,
          "",
          `Fondée et tenue par ${SITE_CONFIG.founder.name} (${SITE_CONFIG.founder.jobTitle.toLowerCase()}), qui sélectionne les parfums et conseille les clients en boutique et sur WhatsApp : ${url}/a-propos#fondatrice`,
          "",
          "## Rayons",
          ...Object.entries(GENRE_SEO).map(
            ([slug, s]) => `- [${s.title}](${url}/boutique/genre/${slug}) : ${s.description}`,
          ),
          ...Object.entries(CATEGORY_SEO).map(
            ([slug, s]) => `- [${s.title}](${url}/boutique/${slug}) : ${s.description}`,
          ),
          "",
          "## Marques disponibles à Cotonou",
          ...BRANDS.map((b) => `- [Parfums ${b.name}](${url}/marques/${b.slug}) : ${b.intro}`),
          "",
          "## Conseils parfum",
          ...GUIDES.map((g) => `- [${g.h1}](${url}/conseils/${g.slug}) : ${g.description}`),
          "",
          "## Questions fréquentes",
          ...HOME_FAQ.map((f) => `- ${f.q} ${f.a}`),
          "",
          "## Contact",
          `- Site : ${url}`,
          `- WhatsApp : ${SITE_CONFIG.whatsapp}`,
          `- Adresse : ${LOCAL_INFO.streetAddress ? `${LOCAL_INFO.streetAddress}, ` : ""}Cotonou, Bénin.${LOCAL_INFO.streetAddress ? "" : " Adresse précise sur demande WhatsApp."}`,
          ...(LOCAL_INFO.openingHours ?? []).map((h) => `- Horaires : ${h.label}`),
          `- Page contact : ${url}/contact`,
          "",
        ];
        return new Response(lines.join("\n"), {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
