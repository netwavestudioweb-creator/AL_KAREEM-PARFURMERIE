# SEO lot 4 : visibilité locale (22/12/2026)

Objectif : « parfumerie Cotonou », « parfum Cotonou », « parfumerie Bénin ». Ce lot met le site au propre. Pour
apparaître **sur la carte Google**, il faut en plus une fiche Google Business Profile, que seule la boutique peut créer (§ 5).

## 1. Avant / après

Même mesure sur 138 pages : site en ligne avant, version construite en local après.

| Mesure                                                          | Avant     | Après     |
| --------------------------------------------------------------- | --------- | --------- |
| Pages indexables hors fiches avec fil d'Ariane Google           | 14 / 28   | 27 / 28   |
| Toutes pages indexables avec fil d'Ariane Google                | 120 / 134 | 133 / 134 |
| Pages déclarant un type de commerce inexistant (`PerfumeStore`) | 138       | 0         |
| Accueil : fiches de boutique déclarées en double                | 2         | 1         |
| Pages publiant des horaires non confirmés                       | 2         | 0         |
| H1 avec « Cotonou » (28 pages hors fiches)                      | 11        | 23        |
| Titres Google avec « Cotonou » (28 pages hors fiches)           | 20        | 22        |
| Titres Google avec « Cotonou » ou « Bénin »                     | 22        | 24        |
| Titres de plus de 60 caractères (28 pages hors fiches)          | 0         | 0         |
| Numéros de téléphone différents sur le site                     | 1         | 1         |
| Erreurs de vocabulaire schema.org (383 blocs avant, 395 après)  | 139       | 0         |

La page sans fil d'Ariane est l'accueil : c'est normal, Google demande au moins deux niveaux. Les pages légales et
le panier n'en ont pas non plus : ils sont hors index.

## 2. Ce qui a changé

- **Une seule fiche de boutique pour Google** (`src/lib/local-seo.ts`), identique sur toutes les pages : nom, téléphone,
  logo, Cotonou, Bénin, Instagram et WhatsApp déjà publiés, paiements (espèces, MTN MoMo, Moov Money, carte), zones
  livrées (Cotonou, Abomey-Calavi, Porto-Novo, Bénin et 6 pays voisins). La gamme de prix « FCFA » est retirée : ce
  n'est pas une gamme de prix.
- **Fil d'Ariane** ajouté à la boutique, aux rayons, aux pages femme / homme / unisexe, À propos, Contact et Conseils.
- **Titres visibles** : « Parfums femme à Cotonou », « Coffrets Cadeaux à Cotonou », « Boutique de parfums à Cotonou »…
- **Page Contact** : titre « Votre parfumerie à Cotonou », liens vers la boutique et 3 guides. L'accueil pointe vers elle.
- **Pied de page** : le numéro est cliquable sur toutes les pages ; il ne l'était pas.

### Adresse, horaires et carte : confirmés le 22/12/2026

Jonquet, Cotonou ; lundi – samedi 9h – 21h, dimanche sur rendez-vous uniquement ; carte possible en prévenant d'abord sur
WhatsApp. Publiés sur le site ; à recopier à l'identique sur les fiches. Restent à fournir : repère précis, visites sur
place, Instagram officiel, photos.

### Horaires : ce qui avait été retiré

Le site affichait « Lun–Sam 9h–20h, dimanche sur rendez-vous » (Contact, données Google de l'accueil, `/llms.txt`), alors
que les horaires ne sont pas confirmés. Ils sont **retirés** : la page Contact dit d'écrire sur WhatsApp avant de passer.
S'ils sont exacts, ils se remettent partout en remplissant un seul champ.

### Où remplir les informations manquantes

`src/lib/site-config.ts`, bloc `LOCAL_INFO` : adresse, horaires, position GPS, lien Google Maps. Un champ vide n'est
publié nulle part ; un champ rempli apparaît dans les données Google. Adresse et horaires s'affichent aussi sur la page
Contact et dans `/llms.txt`.

## 3. Faut-il une page locale dédiée ?

**Non, pas maintenant.** L'accueil vise déjà « parfumerie Cotonou » et Contact porte les informations pratiques. Sans
adresse, horaires ni photos réelles, une page de plus répéterait ces textes et leur ferait concurrence. Pas de page par
quartier ou par ville non plus. Quand ces éléments existeront, ils iront sur `/contact`.

## 4. Informations à demander à la patronne

1. Quartier confirmé : Jonquet. Manquent la rue et un repère connu. Position sur Google Maps.
2. Les clients peuvent-ils venir ? Y a-t-il une **enseigne permanente** au nom d'Al Kareem Parfumerie ?
3. ~~Horaires~~ : confirmés. Reste à préciser les jours fériés.
4. ~~Carte bancaire~~ : confirmé, le client prévient d'abord sur WhatsApp.
5. `@khadisidibehassan` est-il le compte de la boutique, ou y en a-t-il un autre (Instagram, TikTok, Facebook) ?
6. Le compte Google qui sera propriétaire de la fiche. Il doit appartenir à la boutique.
7. Existe-t-il déjà une fiche Google Maps au nom de la boutique ? Une seule fiche est permise.
8. Année d'ouverture et documents officiels (RCCM, IFU), utiles pour Apple.

## 5. Créer la fiche Google (le plus important)

À faire sur le téléphone de la boutique, environ 20 minutes, puis jusqu'à 5 jours ouvrés de contrôle, parfois plus.
Le Bénin fait partie des pays acceptés.

1. Chercher « Al Kareem Parfumerie » dans Google Maps. Si une fiche existe, la revendiquer au lieu d'en créer une autre.
2. Sinon, aller sur [business.google.com](https://business.google.com) avec le compte Google de la boutique.
3. Choisir la situation :
   - **les clients viennent et il y a une enseigne permanente** : mettre l'adresse, puis ajouter les zones livrées ;
   - **pas de visite, ou pas d'enseigne permanente** : ne pas afficher l'adresse, indiquer seulement les zones livrées.
4. Coller les textes ci-dessous.
5. Valider la fiche avec la méthode proposée : vidéo, téléphone, SMS ou courrier selon les cas.
6. Ajouter les photos, puis copier le lien de la fiche et le lien d'avis.

### Textes à coller

- **Nom** : `Al Kareem Parfumerie` (rien d'autre : ajouter « Cotonou » ou « parfums originaux » peut faire suspendre la fiche)
- **Catégorie principale** : `Parfumerie`, à choisir dans la liste proposée. Google conseille le moins de catégories possible :
  n'en ajouter une que si elle décrit vraiment l'activité, par exemple « Boutique de cadeaux ».
- **Téléphone** : `+229 01 61 88 89 87`
- **Site** : `https://www.al-kareemparfurmerie.com`
- **Zones desservies** : `Cotonou`, `Abomey-Calavi`, `Porto-Novo`. Google accepte 20 zones, à environ 2 heures de route au
  plus : ne pas mettre le Togo, le Niger ou la Côte d'Ivoire ici, même si la boutique y livre.
- **Horaires** : seulement les vrais.
- **Description** (612 caractères, maximum 750 ; ni lien, ni prix, ni promotion) :

> Al Kareem Parfumerie est une parfumerie de Cotonou, au Bénin, fondée et tenue par Khadidja SIDIBE HASSANE. Nous proposons des parfums authentiques pour femme, pour homme et unisexes, des parfums orientaux (oud, musc, ambre), des huiles parfumées concentrées, des brumes, des déodorants et des coffrets cadeaux. Chaque flacon est vérifié avant la vente. Vous hésitez ? Nous vous conseillons sur WhatsApp selon vos goûts et l'occasion. Commandez sur notre site ou sur WhatsApp et payez à la réception, en espèces, par MTN MoMo ou Moov Money. Nous livrons à Cotonou, Abomey-Calavi, Porto-Novo et dans tout le Bénin.

### Vidéo de validation, si Google la demande

Une seule prise, sans montage, d'au moins 30 secondes, filmée et envoyée depuis le téléphone dans la fiche Google :

1. la rue, un panneau ou un repère proche ;
2. l'enseigne au nom de la boutique, puis les rayons et les parfums ;
3. une preuve que vous gérez la boutique : ouvrir la caisse, la réserve ou la porte avec la clé.

Ne montrer ni visage de client, ni pièce d'identité, ni document bancaire ou fiscal. Sans local ouvert au public, filmer
les repères autour de l'adresse et le stock.

### Photos à préparer

JPG ou PNG, 10 Ko à 5 Mo, 720 × 720 pixels conseillés, nettes, sans gros filtre. Uniquement de **vraies photos** : pas
d'affiche ni d'image créée par IA, y compris l'illustration de boutique du site.

- [ ] logo carré (`public/icon-512.png` convient) et une grande photo de couverture
- [ ] façade et enseigne, de jour ; la rue avec un repère
- [ ] intérieur : 2 ou 3 vues des rayons
- [ ] 4 ou 5 photos de parfums réellement en vente
- [ ] un coffret emballé et le sac de la boutique (sans le porte-clés aux comptes personnels)
- [ ] Khadidja dans la boutique, si elle est d'accord

## 6. Bing Places

Après la validation Google : c'est plus rapide.

1. Ouvrir [bing.com/forbusiness](https://www.bing.com/forbusiness) (nouvelle adresse de Bing Places) avec un compte Microsoft
   de la boutique.
2. Choisir l'importation depuis Google Business Profile : nom, horaires et coordonnées sont repris.
3. Relire la fiche, puis la valider si Bing le demande.

Non vérifié : Microsoft ne publie, sur les pages lisibles, ni la limite de la description, ni la règle des photos, ni la
disponibilité au Bénin. Si un champ refuse le texte long, utiliser la version courte (216 caractères) :

> Parfumerie à Cotonou, au Bénin : parfums authentiques femme, homme et unisexes, huiles concentrées, brumes et coffrets cadeaux. Conseil et commande sur WhatsApp, paiement à la réception, livraison dans tout le Bénin.

## 7. Apple Plans (Apple Business)

Apple Business Connect s'appelle maintenant **Apple Business**. Apple cite le Bénin parmi les pays disponibles.

1. Ouvrir [business.apple.com](https://business.apple.com) avec un compte Apple de la boutique.
2. Faire vérifier l'entreprise. Apple accepte notamment un document officiel ou un enregistrement ajouté au nom de
   domaine (NetWave Studio peut s'en charger). Vérification : jusqu'à 5 jours ouvrés, à terminer sous 60 jours.
3. Marques → Lieux → Ajouter un lieu : mêmes nom, téléphone, site et horaires que sur Google. Une adresse avec un point
   sur la carte est demandée : attendre l'adresse confirmée.
4. Une catégorie principale (parfumerie ou la plus proche), la version courte du texte, puis les photos (100 au plus,
   contrôle jusqu'à 3 jours ouvrés).

Apple n'indique pas de limite pour le texte ni de règle pour une boutique sans local, sur les pages consultées.

## 8. Demander des avis Google

Lien : sur un ordinateur, ouvrir la fiche → Lire les avis → Obtenir plus d'avis → Copier. Un QR code est aussi proposé.

Message WhatsApp à envoyer après la livraison :

> Bonjour [prénom], merci pour votre commande chez Al Kareem Parfumerie. Votre avis nous aide à nous améliorer et aide d'autres clients à choisir. Si vous avez une minute, vous pouvez le laisser sur Google, en toute franchise : [lien d'avis]. Merci beaucoup ! Khadidja

Règles de Google :

- rien en échange : ni remise, ni cadeau, ni échantillon ;
- demander à **tous** les clients, pas seulement aux contents ;
- ne pas dicter le contenu, par exemple « citez votre parfum » ;
- ne pas fixer à l'équipe un nombre d'avis à obtenir ;
- jamais de faux avis, ni d'avis de l'équipe. Répondre à chacun, même aux critiques.

`docs/plan-mots-cles.md` conseillait de viser 20 avis et de faire citer le parfum : ce conseil, contraire à ces règles, est
corrigé.

## 9. Ensuite

1. Envoyer à NetWave Studio l'adresse, les horaires et le lien Maps : `LOCAL_INFO` sera rempli à l'identique.
2. Garder partout le même nom, le même numéro et le même site.
3. Mesurer chaque mois « parfumerie Cotonou », « parfum Cotonou » et « parfumerie Bénin » dans la Search Console et sur
   Google Maps. Aucun classement n'est garanti : la distance, la notoriété et les avis comptent aussi.

## 10. Vérifications et sources

Types, lint (0 erreur), 57 tests et build réussis. Les 395 blocs de données de 138 pages sont valides et comparés au
vocabulaire officiel schema.org 29.0. L'outil Google de test des résultats enrichis reste à passer après la mise en ligne.

Consulté le 22/12/2026 : Google —
[règles des fiches](https://support.google.com/business/answer/3038177),
[description](https://support.google.com/business/answer/3039617),
[zones](https://support.google.com/business/answer/9157481),
[photos](https://support.google.com/business/answer/6103862),
[validation](https://support.google.com/business/answer/7107242),
[vidéo](https://support.google.com/business/answer/14271705),
[pays](https://support.google.com/business/answer/6270107),
[lien d'avis](https://support.google.com/business/answer/16816815),
[règles des avis](https://support.google.com/contributionpolicy/answer/7400114),
[fil d'Ariane](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb),
[commerce local](https://developers.google.com/search/docs/appearance/structured-data/local-business).
Microsoft — [nouveau Bing Places](https://blogs.bing.com/search/October-2025/Introducing-the-New-Bing-Places-for-Business-Built-for-Business-Owners,-Powered-by-Research).
Apple — [pays](https://support.apple.com/126603),
[ajouter un lieu](https://support.apple.com/guide/business/add-a-single-location-abcb98816a34/web),
[vérification](https://support.apple.com/guide/business/sign-up-and-verify-your-organization-axm402206497/web),
[photos](https://support.apple.com/guide/business/photo-and-text-standards-and-guidelines-abcbbe8862ec/web).
