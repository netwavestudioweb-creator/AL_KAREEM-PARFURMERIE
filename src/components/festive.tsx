/**
 * Effets des fêtes (voir src/lib/festive.ts) : neige sur l'accueil, étoiles dans le bandeau violet,
 * reflet doré sur les cartes parfum. Décoratifs uniquement : aria-hidden, aucun clic intercepté.
 */
import { useEffect, useState, type CSSProperties } from "react";
import { useFestive } from "@/lib/festive";

/** Active les reflets dorés (classe CSS `festive-sheen`) en marquant la page pendant les fêtes. */
export function FestiveRoot() {
  const on = useFestive();
  useEffect(() => {
    if (!on) return;
    document.documentElement.dataset.festive = "1";
    return () => {
      delete document.documentElement.dataset.festive;
    };
  }, [on]);
  return null;
}

type Flake = {
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
};

/** Neige légère, à poser dans un parent `relative overflow-hidden`. */
export function Snowfall({ count = 28 }: { count?: number }) {
  const on = useFestive();
  const [flakes, setFlakes] = useState<Flake[]>([]);
  useEffect(() => {
    if (!on) return;
    setFlakes(
      Array.from({ length: count }, () => {
        const duration = 8 + Math.random() * 8;
        return {
          left: Math.random() * 100,
          size: 2 + Math.random() * 3.5,
          duration,
          delay: -Math.random() * duration, // déjà en train de tomber à l'arrivée
          drift: -30 + Math.random() * 60,
          opacity: 0.45 + Math.random() * 0.5,
        };
      }),
    );
  }, [on, count]);
  if (!on) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="festive-flake"
          style={
            {
              left: `${f.left}%`,
              width: `${f.size}px`,
              height: `${f.size}px`,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              "--drift": `${f.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** Positions fixes (en %) des étoiles du bandeau, réparties de part et d'autre du texte. */
const STARS = [
  { left: 3, top: 30, size: 9, delay: 0 },
  { left: 9, top: 62, size: 7, delay: 1.1 },
  { left: 16, top: 25, size: 11, delay: 2.3 },
  { left: 24, top: 58, size: 7, delay: 0.6 },
  { left: 76, top: 28, size: 8, delay: 1.7 },
  { left: 83, top: 60, size: 11, delay: 0.3 },
  { left: 90, top: 30, size: 7, delay: 2.0 },
  { left: 97, top: 58, size: 9, delay: 1.4 },
];

/** Étoiles dorées qui scintillent, à poser dans un parent `relative overflow-hidden`. */
export function TwinkleStars() {
  const on = useFestive();
  if (!on) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {STARS.map((s, i) => (
        <span
          key={i}
          className="festive-star"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            fontSize: `${s.size}px`,
            animationDelay: `${s.delay}s`,
          }}
        >
          ✦
        </span>
      ))}
    </div>
  );
}
