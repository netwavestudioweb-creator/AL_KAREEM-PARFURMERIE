import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { analyticsConfigured, loadAnalytics, readConsent, saveConsent } from "@/lib/consent";

/** Bandeau de consentement aux mesures d'audience (jamais affiché dans l'admin ni sur la page d'avis). */
export function ConsentBanner() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!analyticsConfigured) return;
    const choice = readConsent();
    if (choice === "granted") loadAnalytics();
    else if (choice === null) setOpen(true);
  }, []);

  if (!open || pathname.startsWith("/admin") || pathname.startsWith("/avis")) return null;

  const decide = (choice: "granted" | "denied") => {
    saveConsent(choice);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Mesure d'audience"
      className="fixed inset-x-3 bottom-[calc(76px+env(safe-area-inset-bottom,0px))] z-50 mx-auto flex max-w-xl flex-col gap-2.5 rounded-2xl border border-border bg-card p-3.5 shadow-elegant lg:bottom-6 lg:left-6 lg:right-auto lg:mx-0 lg:gap-3 lg:p-4"
    >
      {/* Mobile : version courte, pour ne pas cacher la page. */}
      <p className="text-[13px] leading-snug text-foreground/85 lg:hidden">
        Acceptez-vous nos cookies de statistiques (Google Analytics, Microsoft Clarity) ? Aucune
        publicité.{" "}
        <Link to="/confidentialite" className="font-semibold text-primary-deep underline">
          En savoir plus
        </Link>
      </p>
      <div className="hidden flex-col gap-1 lg:flex">
        <p className="font-serif text-[19px] font-medium leading-tight text-primary-deep">
          Aidez-nous à améliorer votre visite
        </p>
        <p className="text-[13.5px] leading-relaxed text-foreground/85">
          Avec votre accord, nous utilisons des cookies de statistiques (Google Analytics, Microsoft
          Clarity) pour comprendre comment le site est utilisé.
        </p>
        <p className="text-[13.5px] leading-relaxed text-foreground/85">
          Aucun cookie publicitaire, et vos données ne sont jamais vendues.{" "}
          <Link to="/confidentialite" className="font-semibold text-primary-deep underline">
            En savoir plus
          </Link>
        </p>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => decide("denied")}
          className="h-11 flex-1 rounded-full border border-input text-sm font-semibold"
        >
          Non merci
        </button>
        <button
          type="button"
          onClick={() => decide("granted")}
          className="h-11 flex-1 rounded-full bg-primary-deep text-sm font-semibold text-primary-foreground"
        >
          J'accepte
        </button>
      </div>
    </div>
  );
}
