# SEO lot 3 bis : démarrage et réactivité sur mobile (22/12/2026)

## 1. Lot 3 mesuré en ligne

LCP, Lighthouse mobile, médiane (accueil : 6 passages après, 3 avant).

| Page              | Avant le lot 3     | Après le lot 3     |
| ----------------- | ------------------ | ------------------ |
| Accueil           | 2,05 s (1,8 – 3,4) | 2,63 s (1,7 – 2,9) |
| Catégorie Parfums | 4,93 s             | 2,16 s             |
| Fiche MAYAR       | 2,27 s             | 1,80 s             |
| Article           | 2,34 s             | 1,80 s             |

Sur l'accueil, les étendues se recouvrent : ni gain ni perte démontrés.
Réponse du serveur sans cache : accueil 1,21 → 0,79 s, catégorie 1,23 → 0,60 s, fiche 1,23 → 0,64 s.

## 2. Causes trouvées

- Un formateur de prix était recréé pour chaque prix : environ 280 ms au démarrage de l'accueil (processeur ÷ 4).
- Chaque ajout au panier redessinait toutes les cartes parfum de la page.
- Ouvrir le menu ou les filtres recalculait le style de presque toute la page (561 et 716 éléments).
- Le bouton touché restait figé pendant tout ce calcul.

## 3. Corrections

1. Prix : séparateur de milliers écrit à la main, identique au précédent (testé).
2. Panier : les cartes ne se redessinent plus à chaque changement.
3. Cartes, pied de page et bas de l'accueil hors écran : recalculés à l'approche seulement (380 et 402 éléments).
4. Menu, filtres, animation d'ajout : le bouton réagit d'abord, le travail lourd suit.

## 4. Avant / après

« Avant » = version en ligne (lot 3).

Réactivité (INP), gestes réels, processeur ralenti 4 fois, 3 passages. Objectif : 200 ms.

| Page                      | Avant (médiane, étendue) | Après (médiane, étendue) |
| ------------------------- | ------------------------ | ------------------------ |
| Accueil (menu)            | 488 ms (336 – 624)       | **176 ms** (88 – 184)    |
| Catégorie (filtres, menu) | 496 ms (360 – 624)       | **184 ms** (88 – 400)    |
| Fiche (ajout au panier)   | 448 ms (360 – 600)       | **96 ms** (64 – 120)     |

Lighthouse mobile, en local, médiane (accueil : 5 passages, autres : 3).

| Page              | Note    | LCP           | TBT              | Poids        |
| ----------------- | ------- | ------------- | ---------------- | ------------ |
| Accueil           | 72 → 76 | 1,95 → 1,89 s | 1 448 → 1 159 ms | 689 → 643 Ko |
| Catégorie Parfums | 72 → 76 | 1,62 → 1,61 s | 1 583 → 1 203 ms | 697 → 582 Ko |
| Fiche MAYAR       | 77 → 77 | 1,30 → 1,40 s | 866 → 741 ms     | 496 → 496 Ko |

## 5. Limites

- Le menu et les filtres ne s'ouvrent pas plus vite (0,15 à 0,4 s au ralenti) : c'est la réaction du bouton qui est
  maintenant immédiate.
- Un passage sur trois dépasse encore 200 ms sur la catégorie (400 ms).
- Le LCP ne change pas de façon nette. L'accueil est à remesurer en ligne après la fusion.
