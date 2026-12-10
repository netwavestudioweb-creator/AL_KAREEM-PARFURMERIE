/**
 * Habillage des fêtes : neige, étoiles et reflets dorés, actifs du 1er décembre au 6 janvier
 * inclus, puis coupés automatiquement. Rien n'est rendu côté serveur (pas d'écart d'hydratation)
 * et rien ne s'anime si le visiteur a demandé moins d'animations à son téléphone.
 */
import { useEffect, useState } from "react";

/** Vrai du 1er décembre au 6 janvier inclus (heure locale du visiteur). */
export function isFestiveSeason(date: Date = new Date()): boolean {
  const month = date.getMonth(); // 0 = janvier, 11 = décembre
  return month === 11 || (month === 0 && date.getDate() <= 6);
}

/** Vœux du bandeau : fêtes de fin d'année en décembre, bonne année du 1er au 6 janvier. */
export function festiveGreeting(date: Date = new Date()): string | null {
  if (!isFestiveSeason(date)) return null;
  return date.getMonth() === 11
    ? "Al Kareem Parfumerie vous souhaite de très belles fêtes"
    : `Al Kareem Parfumerie vous souhaite une bonne année ${date.getFullYear()}`;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Les effets sont-ils à afficher ici et maintenant ? Toujours faux au premier rendu (SSR). */
export function useFestive(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(isFestiveSeason() && !prefersReducedMotion());
  }, []);
  return on;
}

const BURST_COLORS = ["#E9C46A", "#F4D98B", "#FFFFFF"];

/** Petite pluie d'étoiles dorées qui jaillit d'un bouton (ajout au panier). */
export function burstStars(origin: Element | null): void {
  if (!origin || typeof document === "undefined") return;
  if (!isFestiveSeason() || prefersReducedMotion()) return;
  const rect = origin.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const count = 12;
  for (let i = 0; i < count; i++) {
    const star = document.createElement("span");
    star.textContent = "✦";
    star.setAttribute("aria-hidden", "true");
    const size = 10 + Math.random() * 10;
    Object.assign(star.style, {
      position: "fixed",
      left: `${cx}px`,
      top: `${cy}px`,
      fontSize: `${size}px`,
      lineHeight: "1",
      color: BURST_COLORS[i % BURST_COLORS.length],
      textShadow: "0 0 6px rgba(233,196,106,0.9)",
      pointerEvents: "none",
      zIndex: "9999",
      willChange: "transform, opacity",
    });
    document.body.appendChild(star);
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const dist = 40 + Math.random() * 45;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - 25;
    const anim = star.animate(
      [
        { transform: "translate(-50%, -50%) scale(0.4) rotate(0deg)", opacity: 1 },
        {
          transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(90deg)`,
          opacity: 1,
          offset: 0.6,
        },
        {
          transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + 30}px)) scale(0.6) rotate(140deg)`,
          opacity: 0,
        },
      ],
      { duration: 900 + Math.random() * 300, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
    );
    anim.onfinish = () => star.remove();
  }
}
