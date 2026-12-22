/**
 * Effets des fêtes (voir src/lib/festive.ts) : neige sur l'accueil, étoiles dans le bandeau violet,
 * reflet doré sur les cartes parfum. Décoratifs uniquement : aria-hidden, aucun clic intercepté.
 */
import { useEffect, useState, type CSSProperties } from "react";
import { isFestiveSeason, useFestive } from "@/lib/festive";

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
    const start = () => {
      // Écran étroit : moitié moins de flocons, pour la même densité et moins de travail.
      const total = window.innerWidth < 1024 ? Math.ceil(count / 2) : count;
      setFlakes(
        Array.from({ length: total }, () => {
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
    };
    // La neige attend que la page soit chargée : elle ne ralentit ni l'affichage ni les boutons.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      timer = setTimeout(start, 1000);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      clearTimeout(timer);
    };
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

/**
 * Petit bonnet de Noël posé sur une lettre du logo, pendant les fêtes seulement.
 * Image fixe : on l'affiche même si le visiteur a demandé moins d'animations.
 */
export function SantaHat({ className = "" }: { className?: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(isFestiveSeason()), []);
  if (!on) return null;
  return (
    <svg aria-hidden viewBox="0 0 64 52" className={`pointer-events-none absolute ${className}`}>
      {/* corps du bonnet */}
      <path
        d="M8 40 C14 22 26 8 44 6 C52 5 58 10 60 18 C56 14 50 13 46 16 C40 21 40 32 42 40 Z"
        fill="#C8102E"
      />
      <path d="M44 6 C52 5 58 10 60 18 C56 14 50 13 46 16 C45 13 44 9 44 6 Z" fill="#9E0B23" />
      {/* pompon */}
      <circle cx="59" cy="19" r="5.5" fill="#FFFFFF" />
      {/* bord en fourrure */}
      <rect x="4" y="36" width="42" height="11" rx="5.5" fill="#FFFFFF" />
      <rect
        x="4"
        y="36"
        width="42"
        height="11"
        rx="5.5"
        fill="none"
        stroke="#E9E4DA"
        strokeWidth="1"
      />
    </svg>
  );
}
