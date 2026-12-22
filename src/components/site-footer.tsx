import { Link } from "@tanstack/react-router";
import { BRANDS } from "@/lib/brands";
import { GUIDES } from "@/lib/guides";
import { Clock, Instagram, MessageCircle, Phone, MapPin } from "lucide-react";
import { whatsappLink } from "@/lib/products";
import { LOCAL_INFO, SITE_CONFIG } from "@/lib/site-config";

export function SiteFooter() {
  return (
    <footer className="bg-[#2A1838] text-[#D9CFE2] mt-16 pb-[max(2rem,env(safe-area-inset-bottom,0px))]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 grid grid-cols-2 gap-x-6 gap-y-9 [grid-template-areas:'brand_brand'_'shop_info'_'brands_contact'_'guides_guides'] md:grid-cols-4 md:gap-x-10 md:gap-y-8 md:[grid-template-areas:'brand_shop_guides_info'_'brand_brands_guides_contact']">
        <div className="[grid-area:brand]">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-12 w-12 rounded-full bg-white flex items-center justify-center shadow-soft overflow-hidden shrink-0">
              <img
                src="/alkareem-logo-120.webp"
                alt="Al Kareem Parfumerie"
                width={105}
                height={140}
                loading="lazy"
                className="h-10 w-10 object-contain"
              />
            </div>
            <div>
              <div className="font-serif text-2xl leading-tight">Al Kareem</div>
              <div className="text-[10px] tracking-[0.25em] uppercase opacity-70">Parfumerie</div>
            </div>
          </div>
          <p className="text-sm opacity-80 leading-relaxed">
            Sublimez votre aura. Une sélection de parfums d'exception, depuis Cotonou, livrée au
            Bénin et dans la sous-région.
          </p>
        </div>
        <div className="[grid-area:shop]">
          <div className="font-semibold mb-4 text-sm uppercase tracking-wider opacity-80">
            Boutique
          </div>
          <ul className="space-y-2 text-sm opacity-90">
            <li>
              <Link to="/boutique/genre/$genre" params={{ genre: "femme" }}>
                Femme
              </Link>
            </li>
            <li>
              <Link to="/boutique/genre/$genre" params={{ genre: "homme" }}>
                Homme
              </Link>
            </li>
            <li>
              <Link to="/boutique/genre/$genre" params={{ genre: "unisexe" }}>
                Unisexe
              </Link>
            </li>
            <li>
              <Link to="/boutique/$category" params={{ category: "coffrets-cadeaux" }}>
                Coffrets
              </Link>
            </li>
            <li>
              <Link to="/boutique" search={{ promo: true }}>
                Promotions
              </Link>
            </li>
          </ul>
        </div>
        <div className="[grid-area:brands]">
          <div className="mb-4 text-sm font-semibold uppercase tracking-wider opacity-80">
            Nos marques
          </div>
          <ul className="space-y-2 text-sm opacity-90">
            {BRANDS.map((b) => (
              <li key={b.slug}>
                <Link to="/marques/$marque" params={{ marque: b.slug }}>
                  Parfums {b.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="[grid-area:guides]">
          <div className="mb-4 text-sm font-semibold uppercase tracking-wider opacity-80">
            <Link to="/conseils">Conseils parfum</Link>
          </div>
          <ul className="space-y-2 text-sm opacity-90">
            {GUIDES.map((g) => (
              <li key={g.slug}>
                <Link to="/conseils/$slug" params={{ slug: g.slug }}>
                  {g.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="[grid-area:contact]">
          <div className="font-semibold mb-4 text-sm uppercase tracking-wider opacity-80">
            Contact
          </div>
          <ul className="space-y-3 text-sm opacity-90">
            <li className="flex items-start gap-2">
              <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
              {LOCAL_INFO.streetAddress ? `${LOCAL_INFO.streetAddress}, ` : ""}Cotonou, Bénin
            </li>
            {LOCAL_INFO.openingHours?.map((h) => (
              <li key={h.label} className="flex items-start gap-2">
                <Clock className="h-4 w-4 mt-0.5 shrink-0" /> {h.label}
              </li>
            ))}
            <li>
              <a href={`tel:${SITE_CONFIG.phone}`} className="flex items-start gap-2">
                <Phone className="h-4 w-4 mt-0.5 shrink-0" /> {SITE_CONFIG.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={whatsappLink("Bonjour Al Kareem")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 hover:opacity-100"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp Business
              </a>
            </li>
            <li>
              <a
                href="https://instagram.com/khadisidibehassan"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2"
              >
                <Instagram className="h-4 w-4 shrink-0" />{" "}
                <span className="break-all">@khadisidibehassan</span>
              </a>
            </li>
          </ul>
        </div>
        <div className="[grid-area:info]">
          <div className="font-semibold mb-4 text-sm uppercase tracking-wider opacity-80">
            Informations
          </div>
          <ul className="space-y-2 text-sm opacity-90">
            <li>
              <Link to="/a-propos">À propos</Link>
            </li>
            <li>
              <Link to="/contact">Contact</Link>
            </li>
            <li>
              <Link to="/mentions-legales">Mentions légales</Link>
            </li>
            <li>
              <Link to="/confidentialite">Confidentialité</Link>
            </li>
            <li>
              <Link to="/cgv">CGV</Link>
            </li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="px-2.5 py-1 rounded-md bg-white/10 text-[11px] font-medium">
              MTN MoMo
            </span>
            <span className="px-2.5 py-1 rounded-md bg-white/10 text-[11px] font-medium">
              Moov Money
            </span>
            <span className="px-2.5 py-1 rounded-md bg-white/10 text-[11px] font-medium">
              À la livraison
            </span>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs opacity-70">
        © {new Date().getFullYear()} Al Kareem Parfumerie — Tous droits réservés. Réalisé par
        NetWave Studio.
      </div>
    </footer>
  );
}
