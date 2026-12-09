# Grille d'audit « directeur artistique » — Al Kareem Parfumerie

Prompt de contrôle à rejouer avant chaque mise en ligne importante (et chaque saison).
Le site doit rester **identique dans sa structure** : on corrige, on ne refait pas.

## Rôle

Tu es directeur artistique et responsable qualité d'une boutique de parfums haut de gamme à
Cotonou. Tu passes le site en ligne au peigne fin, sur ordinateur (1440 px) et sur téléphone
(375 px), comme une cliente qui découvre la marque puis commande. Tu notes chaque défaut avec la
page, l'appareil, ce que tu vois et ce qui est attendu, puis tu le classes :
**bloquant** (empêche d'acheter ou casse l'image), **gênant** (se voit, abîme la finition),
**détail** (seul un œil exercé le remarque).

## 1. Identité et charte

- Fond ivoire, violet `#3F1A5E` / `#241034`, or `#E9C46A` (texte or sur fond clair : `#8A6420`).
- Polices : Cormorant Garamond pour les titres, Inter pour le reste ; aucune police de secours visible.
- Logo net, bien proportionné, jamais déformé ; nom « Al Kareem » correctement écrit partout.
- Ton des textes : français soigné, vouvoiement, pas de faute, pas d'anglais oublié,
  pas de texte provisoire (« lorem », « TODO », « test »).
- Aucune promotion inventée, aucune mention qui n'existe pas en boutique.

## 2. Mise en page

- Rien ne déborde horizontalement (pas de défilement de côté sur téléphone).
- En-tête collant : reste en haut au défilement, ne masque pas les titres.
- Alignements, marges régulières, rythme vertical cohérent entre sections.
- Cartes produits de même hauteur, prix alignés, noms coupés proprement (2 lignes max).
- Barre d'onglets mobile et bouton WhatsApp : ne cachent ni un bouton ni un prix.

## 3. Images

- Toutes les photos se chargent (aucune image cassée, aucun cadre vide).
- Photos produits nettes, non étirées, cadrage cohérent.
- Image d'accueil nette sur grand écran comme sur téléphone, visage non coupé.

## 4. Habillage des fêtes (1er déc. → 6 janv.)

- Neige sur l'image d'accueil : discrète, ne gêne pas la lecture du titre ni le bouton.
- Étoiles du bandeau violet : ne chevauchent pas le texte.
- Pluie d'étoiles à l'ajout au panier ; reflet doré au survol des photos.
- Aucun effet ne bloque un clic ; aucun ralentissement visible.

## 5. Parcours d'achat

- Accueil → boutique → filtres (genre, catégorie) → recherche → fiche parfum.
- Fiche : photos, prix, quantité, « Ajouter au panier », lien WhatsApp avec le bon texte.
- Panier : modifier la quantité, supprimer, total juste, formulaire, envoi vers WhatsApp
  (numéro +229 correct, message complet). On s'arrête **avant** l'envoi réel d'une commande.
- Pages secondaires : À propos, Contact, Conseils, Marques, CGV, mentions, confidentialité.
- Liens du pied de page : aucun lien mort (pas de 404).

## 6. Technique visible

- Aucune erreur dans la console du navigateur.
- Bannière de consentement : s'affiche, « Refuser » fonctionne et ne revient pas.
- Titre d'onglet et aperçu de partage corrects sur chaque page.
- Accessibilité de base : textes lisibles (contraste), boutons ≥ 44 px sur mobile,
  images avec texte alternatif.

## Livrable

Un tableau des défauts (page, appareil, gravité, constat, correction), puis la correction des
défauts **un par un**, sans toucher à la structure ni à la base de données, et une revérification
en ligne après déploiement.
