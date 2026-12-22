# SEO lot 3 : vitesse mobile (22/12/2026)

## 1. Site en ligne, avant correction

Lighthouse 13.9 mobile, médiane de 3 passages, depuis Cotonou.

| Page              | Note | LCP    | TBT      | CLS   | Poids    |
| ----------------- | ---- | ------ | -------- | ----- | -------- |
| Accueil           | 68   | 2,05 s | 1 893 ms | 0     | 1 017 Ko |
| Catégorie Parfums | 57   | 4,93 s | 1 370 ms | 0,001 | 975 Ko   |
| Fiche MAYAR       | 78   | 2,27 s | 894 ms   | 0     | 642 Ko   |
| Article Conseils  | 70   | 2,34 s | 926 ms   | 0,003 | 369 Ko   |

## 2. LCP de l'accueil en 4 morceaux (site en ligne)

Temps observés sur ce PC ; médiane et étendue des 3 passages.

| Morceau                                 | Médiane    | Étendue     |
| --------------------------------------- | ---------- | ----------- |
| Réponse du serveur (connexion comprise) | 552 ms     | 485 – 1 484 |
| Délai avant le chargement de l'image    | 209 ms     | 182 – 863   |
| Chargement de l'image (30 Ko)           | **880 ms** | 183 – 5 645 |
| Délai de rendu                          | 450 ms     | 425 – 640   |

Le chargement de l'image pèse le plus, mais il varie surtout avec la connexion : l'image était déjà en WebP,
servie par le site et préchargée. Côté serveur, 0,5 s quand la page est en cache, mais **1,1 à 1,6 s** quand elle
ne l'est pas (accueil, 4 essais) : au-dessus du seuil de 600 ms, donc traité en premier.

Causes trouvées :

- pages calculées aux États-Unis (iad1) alors que la base est en Irlande (eu-west-1) ;
- cache réutilisable 10 minutes seulement : sur un site peu visité, beaucoup de visiteurs attendaient le calcul ;
- photos des parfums servies par un autre domaine (Supabase), dont une partie en JPEG ;
- sur la catégorie, l'élément principal mesuré était le texte de la bannière cookies, affiché tard ;
- 0,4 Mo de JavaScript commun, dont zod (56 Ko) pour lire 4 paramètres d'adresse ;
- neige animée lancée pendant le chargement, et sections hors écran mises en page dès l'arrivée.

## 3. Corrections

1. Serveur : pages calculées à Dublin (dub1), à côté de la base.
2. Cache : une page déjà vue est resservie tout de suite jusqu'à 24 h (10 min avant), puis rafraîchie en arrière-plan.
3. Photos : route `/photos/…`, servies par le site en WebP. 408 photos vérifiées, 0 erreur, 15 470 → 11 059 Ko (−29 %).
4. JavaScript principal : 417 → 370 Ko (zod retiré des pages publiques, remplacé par une fonction testée).
5. Neige : démarre 1 s après le chargement, moitié moins de flocons sur mobile.
6. Accueil : sections sous l'écran mises en page à l'approche du défilement.
7. Bannière cookies : même texte, en deux paragraphes, pour ne plus être l'élément principal.

## 4. Avant / après

Les deux versions tournent sur le même PC, en alternance, derrière un cache qui imite celui de Vercel.
**Le serveur de Dublin et le cache de 24 h ne sont donc pas dans ces chiffres** : ils se mesurent après la fusion.

| Page (mobile, médiane de 3) | Note        | LCP               | TBT            | CLS   | Poids          |
| --------------------------- | ----------- | ----------------- | -------------- | ----- | -------------- |
| Accueil                     | 77 → **81** | 1,90 → 1,90 s     | 998 → 702 ms   | 0 → 0 | 1 019 → 689 Ko |
| Catégorie Parfums           | 56 → **81** | **5,39 → 1,60 s** | 1 205 → 755 ms | 0 → 0 | 971 → 697 Ko   |
| Fiche MAYAR                 | 75 → **85** | **3,38 → 1,29 s** | 649 → 592 ms   | 0 → 0 | 638 → 496 Ko   |
| Article Conseils            | 84 → **85** | 0,91 → 0,99 s     | 637 → 601 ms   | 0 → 0 | 364 → 351 Ko   |

Réactivité (INP), gestes réels, étendue sur les passages :

| Page                      | Avant (3 passages, processeur ÷ 4) | Après (3 passages, processeur ÷ 4) | Après, sans ralentir (1 passage) |
| ------------------------- | ---------------------------------- | ---------------------------------- | -------------------------------- |
| Accueil (menu)            | 416 – 448 ms                       | 408 – 440 ms                       | 104 ms                           |
| Catégorie (filtres, menu) | 496 – 640 ms                       | 424 – 608 ms                       | 96 ms                            |
| Fiche (ajout au panier)   | 288 – 424 ms                       | 296 – 408 ms                       | 96 ms                            |

## 5. Objectifs

| Objectif     | Résultat                                                                                                      |
| ------------ | ------------------------------------------------------------------------------------------------------------- |
| LCP ≤ 2,5 s  | Atteint sur les 4 pages en local ; à confirmer en ligne                                                       |
| CLS ≤ 0,1    | Atteint (0)                                                                                                   |
| INP ≤ 200 ms | **Non atteint sur un téléphone très lent** (≈ 300 à 600 ms), sans vrai progrès ; ≈ 100 ms sans ralentissement |

## 6. Limites

- La première visite d'une photo reste plus lente (fiche : 2,9 s au premier passage), le temps de la convertir ;
  ensuite elle est en cache.
- Une page peu visitée peut montrer un ancien prix à la première visite, le temps que le navigateur relise la base.
  Le prix est toujours revérifié avant l'envoi sur WhatsApp.
- Pas de données de vrais visiteurs : Lighthouse est une simulation.
- Prochaine piste pour l'INP : alléger l'ouverture du menu et des filtres.
