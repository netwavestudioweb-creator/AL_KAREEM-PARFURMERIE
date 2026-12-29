# Al Kareem Parfumerie — mémo du projet

Boutique en ligne d'une parfumerie de Cotonou (Bénin). Les clients composent leur panier sur le site
puis la commande part sur WhatsApp ; l'équipe la traite depuis le panneau `/admin`.
Livraison au Bénin et dans la sous-région. Paiement : carte bancaire, MTN MoMo, Moov Money,
espèces à la livraison (pas de paiement en ligne sur le site lui-même).

- Site : https://www.al-kareemparfurmerie.com (orthographe « parfurmerie » volontaire, c'est le domaine)
- Dépôt : `netwavestudioweb-creator/AL_KAREEM-PARFURMERIE` (public), branche `main`
- Hébergement : Vercel (déploiement automatique à chaque merge sur `main`)

## Stack et commandes

TanStack Start (React 19, SSR) + TanStack Router (routes par fichiers) + React Query, Tailwind v4,
Supabase (Postgres, Auth, Storage), Vitest.

```bash
npm run dev        # http://localhost:3001
npm run build      # régénère aussi src/routeTree.gen.ts
npm run typecheck && npm run lint && npm test   # ce que vérifie la CI
npm run keepalive  # ping manuel des bases Supabase
```

## Organisation du code

- `src/routes/` : une route par fichier. `boutique.index.tsx` (et non `boutique.tsx`) sinon les pages
  catégorie/genre s'imbriquent sans `<Outlet>` et affichent tout le catalogue.
  `src/routeTree.gen.ts` est généré : ne pas l'éditer à la main, le régénérer avec `vite build`.
- `src/routes/admin/` : panneau admin (produits, catégories, commandes, messages, vitrine).
  `/admin/avis` redirige vers `/admin/vitrine#avis`.
- `src/lib/` : logique métier (`catalog`, `cart`, `reviews`, `vitrine`, `json-ld`, `phone`, `consent`, `site-config`,
  `brands` (marques reconnues dans le nom/description), `guides` (articles Conseils + FAQ de l'accueil), `festive`).
- `src/components/festive.tsx` + `src/lib/festive.ts` : habillage des fêtes (voir « Saison des fêtes »).
- `docs/` : `plan-mots-cles.md` (stratégie SEO), `audit-direction-artistique.md` (grille d'audit visuel), `audit-securite.md`.
- `src/integrations/supabase/` : client paresseux `getSupabase()` (`lazy.ts`) et types (`types.ts`, complétés à la main).
- `src/server.ts` : en-têtes de sécurité (CSP complète) et cache CDN
  (`s-maxage=60, stale-while-revalidate=600`, sauf `/admin`, `/reset-password`, `/avis`, `/_serverFn`, `/api`).
- `src/router.tsx` : `setupRouterSsrQueryIntegration` (données SSR hydratées, pas de double requête).
  `@tanstack/react-query` est figé en `~5.103.3` avec un `override` de `@tanstack/query-core` dans `package.json`.
- `supabase/migrations/` : historique SQL (les fichiers à UUID viennent de Lovable).

Charte : fond ivoire, violet `#3F1A5E` / `#241034`, or `#E9C46A` (texte or : `#8A6420`),
polices Inter + Cormorant Garamond (hébergées localement). `overflow-x: clip` (pas `hidden`) sur html/body,
sinon l'en-tête collant casse.

## Bases de données & Redondance (important)

Le projet utilise une architecture résiliente avec une hiérarchie stricte à 3 niveaux :

| Priorité               | Plateforme / Projet                             | Rôle                                         | Description                                                                                                                                                                              |
| ---------------------- | ----------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1er (Principal)**    | **Supabase Principal** (`dnakohzxqxpnqfopxtni`) | **Base primaire de production**              | Compte personnel de la marque. Source de vérité contenant le catalogue (106 produits au 24/12/2026), 7 catégories, avis clients, preuves d'authenticité et comptes admin. Requêtée en priorité absolue par Vercel. |
| **2ème (Secours N°1)** | **Neon** (`neon.tech`)                          | **1ère base de secours & Miroir PostgreSQL** | Base PostgreSQL indépendante hors de l'écosystème Supabase. Miroir complet du catalogue synchronisé automatiquement (chaque nuit et sur demande).                                        |
| **3ème (Secours N°2)** | **Supabase Lovable** (`zoagwbhgpaslyjjsdnnv`)   | **Secours d'urgence (Failover)**             | Deuxième base de secours de réserve en cas de rupture des deux premières. Le client (`client.ts`) peut basculer dessus de façon transparente.                                            |

- RLS partout ; rôle admin via `private.has_role(auth.uid(), 'admin'::public.app_role)`.
  Inscriptions publiques désactivées. Le bucket `product-images` est public/signé.
- Ne jamais coller de clé `service_role` ni de mot de passe dans le chat ou le code : seulement dans `.env`.
  Les clés `sb_publishable_…` sont publiques par nature.
- Le client Supabase (`src/integrations/supabase/client.ts`) intègre un mécanisme de failover résilient : en cas de timeout ou d'erreur réseau sur la base principale, la requête est rejouée de façon transparente sur la base de secours.

### Anti-pause (plan gratuit, pause après 7 jours d'inactivité)

`.github/workflows/supabase-keepalive.yml` lance `scripts/keep-supabase-alive.mjs` le lundi et le jeudi
à 08:00 UTC (et à la demande depuis l'onglet Actions). Il interroge les deux bases Supabase et échoue s'il n'obtient
pas HTTP 200 (GitHub envoie alors un e-mail). Secrets GitHub : `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`,
`SUPABASE_URL_2`, `SUPABASE_PUBLISHABLE_KEY_2`. Il réactive aussi le workflow à chaque passage
(GitHub coupe les tâches planifiées d'un dépôt public après 60 jours sans activité).

### Synchronisation continue des bases (Mises à jour des données)

Au fur et à mesure que la base principale évolue (nouveaux parfums, changement de prix, ajustement des stocks) :

1. **Option 1 (Automatisée via GitHub Actions — Recommandée)** :
   - Un workflow planifié (ex. quotidien à 02:00 UTC ou déclenché manuellement depuis l'onglet Actions) interroge l'API de la base principale `dnakohzxqxpnqfopxtni`.
   - Il compare et applique les `INSERT` / `UPDATE` sur la base de secours Supabase (`zoagwbhgpaslyjjsdnnv`) et sur la base Neon via `scripts/push-to-neon.mjs`.
   - Secret GitHub requis : `NEON_DATABASE_URL` (chaîne de connexion `postgresql://...`).

2. **Option 2 (Double écriture dans le panneau `/admin`)** :
   - Dans le formulaire produit (`src/components/admin/product-form.tsx`), la validation d'un enregistrement écrit d'abord sur la base principale puis réplique la mutation sur la base de secours.
   - Avantage : synchronisation instantanée dès qu'un administrateur sauvegarde un produit sur le site.

3. **Option 3 (Supabase Database Webhooks)** :
   - Déclencheur webhook natif Supabase sur les tables `products`, `categories` qui notifie une fonction serverless Vercel ou Edge Function répercutant l'événement sur Neon.

4. **Synchronisation ponctuelle / manuelle vers Neon** :
   - Script Node.js prêt à l'emploi :
     ```bash
     node scripts/push-to-neon.mjs "postgresql://neondb_owner:xxxx@ep-xyz.neon.tech/neondb?sslmode=require"
     ```
   - Ou via les lots SQL découpés dans le dossier `neon/` (exécutables directement dans le SQL Editor Neon sans risque de dépassement de limite de texte).

## Fonctionnalités notables

- **Panier → WhatsApp** : prix revérifié en direct avant l'envoi ; numéros normalisés par `src/lib/phone.ts`
  (`whatsappNumberFromOrderPhone` ajoute 229 sauf si le numéro commence par `+`).
- **Avis clients** (migration `20261014120000_avis_clients.sql`) : sur une commande livrée, l'admin clique
  « Demander un avis » → lien personnel `/avis/<token>` envoyé par WhatsApp → formulaire (étoiles, 3 questions
  Oui/Moyen/Non, message, consentement) → modération dans `/admin/vitrine` : publier (crée un témoignage
  « Achat vérifié »), garder en interne ou archiver. RPC publiques : `get_review_request`, `submit_review`,
  `verified_testimonial_ids`. `/avis/` est en noindex et exclu de robots.txt.
- **SEO** : JSON-LD Organization/Store/WebSite avec les variantes du nom (homonymes), pages `/marques/$marque`,
  `sitemap.xml`, image de partage `/og-alkareem-2026.jpg` (changer le nom du fichier pour forcer
  Facebook/WhatsApp à rafraîchir). Vérifications Google/Bing facultatives : `VITE_GOOGLE_SITE_VERIFICATION`,
  `VITE_BING_SITE_VERIFICATION`.
  Stratégie et mots clés : `docs/plan-mots-cles.md`. Les articles `/conseils/<slug>` viennent de `GUIDES`
  (`src/lib/guides.ts`) et alimentent seuls le sitemap, `/llms.txt` (référencement dans les IA) et la page
  Conseils. Données produit : la marque déclarée est celle du fabricant (`brandOf`, `src/lib/brands.ts`),
  jamais le nom de la boutique. Le sitemap lit `VITE_SUPABASE_URL` en priorité (sinon il lisait une autre base).
  Fondatrice : **Khadidja SIDIBE HASSANE** (nom de famille en majuscules, sans accent), `SITE_CONFIG.founder`
  (`src/lib/site-config.ts`) → section `/a-propos#fondatrice` (photo `public/fondatrice-khadidja.webp`), `Person`
  `founder` dans le JSON-LD Organization (`sameAs` Instagram `@khadisidibehassan`) et ligne dans `/llms.txt`.
  Icônes **carrées** obligatoires (Google/Bing n'affichent pas une icône 302×401) : `favicon.ico` 16/32/48,
  `favicon-96.png`, `icon-192.png`, `icon-512.png` (= logo JSON-LD), `apple-touch-icon.png`.
- **Saison des fêtes** (`isFestiveSeason()` : du 1er décembre au 6 janvier inclus, tout s'active et se retire
  seul) : neige sur l'accueil, étoiles dans le bandeau, bonnet de Noël sur le « A » du logo, reflet doré sur les
  photos, pluie d'étoiles à l'ajout au panier, affiche d'accueil `src/assets/festive-hero-*.webp`, vœux dans le
  bandeau (`festiveGreeting()` : fêtes en décembre, bonne année du 1er au 6 janvier, version courte sur mobile).
  Effets animés coupés si « réduire les animations » ; rendus après montage (pas d'écart d'hydratation), sauf
  l'affiche et les vœux, choisis au rendu serveur pour que l'image LCP soit la bonne.
- **Mesure d'audience** : bannière de consentement (`alk_consent_v1`), rien n'est chargé avant acceptation ;
  Vercel Web Analytics ajouté le 18/10/2026.
- **Admin** : verrouillage après plusieurs échecs de connexion, déconnexion après 1 h d'inactivité.

## Façon de travailler

- Branche de fonctionnalité → PR → CI verte → merge (`gh pr merge --merge`) → Vercel déploie.
  Le propriétaire a autorisé Claude à fusionner lui-même.
- Vérifier un déploiement via les statuts GitHub deployments ou Vercel (les URL de preview renvoient 302 : SSO).
- Messages de commit en anglais, conventionnels (`feat:`, `fix:`…). Interface et textes du site en français.
- Aucune modification de base sans accord explicite. Avant toute requête SQL, vérifier que c'est la bonne base :
  référence du projet + `select count(*) from products`.
- Textes des fiches produits : certains viennent peut-être de la patronne → demander avant de les changer.
- Les secrets GitHub sont ajoutés par le client lui-même (Claude Code bloque leur écriture).
- Previews Vercel : clé Supabase refusée (constaté le 22/12) → tester en local les pages qui lisent la base.
- Dépôt **public** : ne jamais écrire ici de montants de prestation, de mots de passe ni de clés.
- Dossier de travail : tout a été rangé sur le disque D le 26/12 (index : `D:\PROJETS_PC\00_INDEX.md`). Clone principal :
  `D:\PROJETS_PC\01_CLIENTS\Al_Kareem\alkareem-scents-connect-main`, sur `feat/refonte-2027-prototypes` avec des fichiers
  non commités (prototypes 2027, migration `least_privilege_grants`) : ne pas y toucher. Travailler dans un worktree
  séparé créé depuis `origin/main`. Existants : `../alkareem-seo` (SEO), `.claude/worktrees/seo-lot-4-ddaefb` (lot 4),
  `alkareem-fetes/` (fêtes, port 3002 ; git le croit « prunable » : ne pas lancer `git worktree prune`).
  Vidéos : `../AlKareem-videos-voix-2026-12-22`. Recherches : `D:\PROJETS_PC\02_NETWAVE\Motion-Benin`.
  Les anciens chemins dans `Downloads` sont des raccourcis vers D : **ne pas les supprimer**.
- **Google Drive du client** : les livrables y sont rangés, en privé, dans le dossier `al-kareem` (un sous-dossier daté
  par travail, avec son propre `CLAUDE.md`). Le lire avant de reprendre une affiche ou une vidéo : une partie du travail
  est faite dans d'autres conversations, sans trace dans ce dépôt.
- Vérifier un changement visible : Playwright en Python (déjà installé) sur `localhost:3002` puis sur le site
  en ligne, à 320/360/375/390/412/1280 px.
- Toujours répondre au client en français simple.
- **Ton des textes et vidéos** (consigne de Khadidja, 22/12) : vouvoyer les clients et parler en équipe (« nous »).
  Elle peut se présenter (« je suis Khadidja »), puis passe au « nous ».
- `src/assets/boutique.jpg` est générée par IA : ne pas la présenter comme la vraie boutique.

### Visuels et IA (marketing)

- Outils du client dans son Chrome : ChatGPT (offre gratuite, image indisponible au-delà du quota), Gemini
  (Nano Banana 3), Arena (image « Max » ; vidéo : 2 par 24 h, modèle tiré au sort, droits non documentés →
  exploration seulement), Google Flow (images gratuites ; **50 crédits/jour** non cumulables ; depuis le 5/12 seuls
  **Veo 3.1 Lite** (10 crédits / 8 s en 720p, pas d'Extend) et **Omni Flash 1.2** (8 crédits en 360p, 24 en 720p,
  voix `@Voice` avec ingrédients) ; génération souvent bloquée 15 h – 18 h à Cotonou ; refuse parfois les
  personnes ; bloque l'automatisation trop rapide → espacer les lancements). ElevenLabs : **l'offre gratuite
  interdit l'usage commercial**. Demander l'accord avant tout téléchargement et avant d'accepter une offre de crédits.
- Téléchargements depuis le navigateur intégré (Flow) : le fichier n'arrive dans Téléchargements qu'après la
  confirmation « Enregistrer » du client ; sinon lui demander de télécharger lui-même.
- Règles qui marchent : format et cadrage en premier, un seul sujet décrit précisément, lumière + objectif,
  liste d'interdits (texte, logo, prix, mains déformées), flacons sans marque. **Ne pas forcer le violet de la
  charte** dans les images : le client trouve ça artificiel, préférer des couleurs naturelles et chaudes.
- **Jamais de texte écrit par l'IA** sur une affiche : générer le fond sans texte, puis poser titre, logo, site
  et WhatsApp en HTML (polices `public/fonts/`) rendu avec Playwright. Pas de promotion ni de prix.
- Vidéo (recherche des 5 experts, `marketing-fetes-2026/guide-video-ia-accolade.md`) : Veo n'est garanti qu'en
  anglais → « Both characters speak only in French. French only, the characters say ONLY this exact line » ;
  **un seul personnage parle par plan**, une réplique de 12 mots max, puis une action muette jusqu'à la fin
  (sinon l'IA invente des phrases) ; pas de « Hmm… » ni de points de suspension en début de réplique ; marque
  écrite « Al Karim » dans les répliques ; personnages et lumière en blocs collés **mot pour mot** dans chaque
  plan, fiches personnages sur fond gris en ingrédients ; un geste lent + une expression par plan ; champ /
  contrechamp plutôt que deux personnes face caméra ; pas de dialogue pendant une accolade ; sous-titres,
  musique, écrans et logos posés au montage. Vérifier chaque plan par transcription (faster-whisper installé ;
  décoder l'audio avec ffmpeg en PCM 16 kHz, `av.open` plante). Plan B : ElevenLabs (Voice Changer ou synthèse) +
  recalage des lèvres.
- **Test du français validé le 15/12** : Veo 3.1 Lite en texte → vidéo, 9:16, avec la règle ci-dessus → réplique
  exacte « On l'a trouvé chez Al Karim. » (langue fr à 99 %). Flow est connecté au compte Google du client dans le
  navigateur intégré ; Flow empêche de lire le son par script (CORS) : télécharger en « 720p Taille d'origine »,
  le client confirme « Enregistrer », puis transcrire. Plans Flow rangés dans `TAFF 11-12-26/flow-plans/`.
- **Montage : HyperFrames** (plugin Claude Code 0.10.45, Node ≥ 22.19 requis → Node LTS installé). Lancer la CLI
  avec `node ~/.claude/plugins/cache/hyperframes/hyperframes/0.10.45/hyperframes/scripts/plugin-cli.mjs <cmd>`
  (`check`, `snapshot --at …`, `render --output …`), jamais `npx hyperframes` dans le projet. Le navigateur intégré
  n'a pas de réseau (GSAP en CDN absent) : juger les images avec `snapshot`. Zone sûre 9:16 : texte entre x 120 et
  888, y 288 et 1248. **Voix gratuite** : Kokoro (licence Apache, `ff_siwis`, eSpeak NG installé) prononce mal
  « Al Kareem » et « authentique » → réservé au secours ; voix réelle de Khadidja en priorité. Aussi installés :
  MotionClone (`C:\Users\HP\MotionClone`, besoin de `codex login`, quota ChatGPT gratuit), Codex CLI.
- **Rôles des IA et jury** (`TAFF 11-12-26/jury-et-roles-ia.md`) : Gemini = personnages et images de départ ;
  Flow = animation ; ChatGPT = textes et légendes ; Arena = comparaison à l'aveugle ; HyperFrames = montage.
  Chaque vidéo est notée sur **100** (accroche 15, clarté 15, crédibilité 15, français/voix 10, image 10, rythme 10,
  marque 10, appel à l'action 10, lisibilité 5) par un agent Claude qui ne l'a pas faite (+ Gemini, ChatGPT, Arena) :
  **seuil fixé par le client le 22/12 : publication au-dessus de 70/100, et seulement avec son accord explicite**
  (l'ancienne règle « ≥ 85 » est remplacée) ; un juré Claude seul note trop haut, il faut un jury externe ; veto : anglais, réplique inventée, faux flacon, main
  déformée, faux témoignage, info fausse. Notes dans `TAFF 11-12-26/notes-jury/`.
- **Pas de faux témoignage** : aucune personne générée par IA ne dit « j'ai acheté » ; vidéos IA marquées « Mise en
  scène » / contenu IA. Éviter les marques « inspirées de » (Fragrance World, ex. Ophylia) quand le message parle de
  contrefaçon ; ne jamais mettre une citation dans la bouche de Khadidja sans qu'elle l'ait dite.
- **Formules écartées faute de preuve** : « 100 % authentique », « Stock limité », « Livraison garantie avant Noël »,
  « Livraison 24 h », « Code lot vérifié ».
- **Goûts du client pour les vidéos** : vraie mise en scène de réalisateur, histoire qui avance, fête visible dès le
  début, pas de personnages tous habillés aux couleurs de la marque. Repères : accroche en 3 s, marque dans les
  5 premières secondes, message au son et à l'écrit, 15–30 s pour une pub payante.

### Vidéos en motion design par code (méthode actuelle, depuis le 24/12/2026)

- **Point de départ : le skill `pub-motion-3d`** (`~/.claude/skills/pub-motion-3d/`, sur le PC du client, hors dépôt) :
  modèle, exemples, recettes, pièges, voix et son, études TikTok et mondiales. Tout est calculé image par image
  (`window.seek(t)`, Chrome sans fenêtre, puis ffmpeg), 1080×1920 à 30 images/s ; musique et bruitages par script.
- **Choix du client (25/12) : la 3D reste la meilleure ; les dix styles 2D ne lui ont pas plu.** Ne plus les proposer.
- Pour mémoire, deux familles : la **3D** (three.js), jugée « sublime », et **dix styles 2D** (canvas), bien plus
  légers (22 à 71 s de calcul pour 10 s de vidéo). Le 25/12, le client a demandé d'arrêter la 3D après « 5 Lattafa » et
  « 12 h 46 » et de tester un autre style.
- **Les dix styles 2D** (`exemples/styles-2d/` du skill) : 1 affiche, 2 papier découpé, 3 mots qui bougent, 4 un seul
  trait, 5 collage photo, 6 lumière, 7 particules, 8 ville miniature, 9 zoom infini, 10 dessin animé.
- **Voix** : féminine, « Cleo » (Google AI Studio), jamais mélangée avec celle de Khadidja. Claude ne peut pas écouter :
  vérifier par transcription, puis faire écouter les noms des parfums au client.
  Les films du 27 et du 28/12 sont sans voix ; le client ne veut pas d'ElevenLabs.
- **Style voulu (26–28/12)** : rendu de vrai studio de montage. Pas de personnage, de main ni de corps en 3D ; objets
  réalistes en 3D acceptés. **Pas de violet** dans le décor (affiche violette refusée le 26/12). Quand il envoie une pub
  modèle, suivre vraiment son déroulé, avec seulement Al Kareem et ses éléments, sans rien prendre à l'autre marque.
- **Modèles retenus** : pub Harmony Candles (@tonytuyisenge) et film d'essai « Amazon » de @alianimator6 (qui n'est pas
  d'Amazon). Principe commun : un seul objet suivi, une forme qui devient la suivante sans coupure, textes de 2 à 6 mots,
  musique d'abord, images fixes de toutes les scènes avant d'animer. Études dans `references/` du skill.
- **Méthode de tri du client** : 10 idées, puis 5, puis 3, puis un jugement final (scénarios : 10, 5, 4, 2, 1 juge).
- **Demandes du client** : pas de sous-titres ni d'ondes audio à l'écran ; vrais écrans et vrais boutons du site, jamais
  un bouton inventé ; vrais produits, prix et stock revérifiés sur le site ; il veut voir la vidéo **entière** avant de
  valider un scénario ; pas de personnages figés.
- S'inspirer d'autres vidéos (rythme, idée, transition) sans copier leurs images, leur son ni leur texte.
- **Le PC a 8 Go de mémoire** : un seul calcul lourd à la fois, aucun test pendant un rendu. Blender écarté sur ce PC
  (trop lourd) ; les films des 27 et 28/12 ont été calculés ailleurs avec `bpy` (Blender en Python),
  1 h 10 à 1 h 20 chacun. Cavalry (gratuit) reste à essayer.
- Livraison : viser −14 LUFS et des crêtes sous −1 dBFS, contrôler une planche d'images, garder une copie légère pour
  WhatsApp (`legeres/`).

## Historique

1. **Octobre 2026** : Audit, puis refonte complète validée sur maquettes (boutique d'abord, inspiration e-commerce US) :
   en-tête, barre d'onglets mobile, listing avec filtres, fiche produit, panier en une étape, admin.
2. Sécurité et vitesse : CSP, JSON-LD échappé, consentement, cache CDN, Supabase chargé à la demande.
   Bugs corrigés : filtres catégorie, en-tête collant, double chargement, prix WhatsApp périmé, liens produits,
   inscription admin publique, numéro WhatsApp admin sans 229.
3. Pages À propos, Contact, CGV et légales refaites ; livraison sous-région.
4. Plan SEO « premier sur le nom de la marque » exécuté ; nouvel aperçu de partage.
5. Système d'avis clients après livraison, puis déplacé dans la page Vitrine.
6. Keepalive Supabase fiabilisé (PR #8) et étendu à la seconde base.
7. Marketing (hors dépôt) : affiche unique 4:5, storyboard + déroulé de la pub V9,
   vidéo `AlKareem_Pub_V9_40s_sans-musique.mp4` (40 s, 9:16, dans Téléchargements, sans son).
8. **Novembre 2026** : Migration complète vers la base Supabase personnelle `dnakohzxqxpnqfopxtni` (96 produits, 7 catégories, preuves, témoignages). Architecture résiliente avec failover automatique vers Lovable (`zoagwbhgpaslyjjsdnnv`) et loaders SSR protégés contre les erreurs 500. Création d'un miroir PostgreSQL externe sur Neon (`neon.tech`) avec script d'export et d'injection automatique `scripts/push-to-neon.mjs`. Variables Vercel de production mises à jour et validées.
9. **03/11/2026** : images rapatriées de Lovable vers la base principale (`scripts/migrate-images-from-lovable.mjs`) et vignettes WebP précalculées dans `thumbs/` (`scripts/generate-thumbnails.mjs`) : l'offre gratuite n'a pas de redimensionnement d'images. Les 10 commandes, 1 message et 7 avis d'avant le 01/11, oubliés par la migration, ont été réimportés (`scripts/export-lovable-orders.mjs`).

10. **Décembre 2026 (fêtes)** : effets de fêtes (PR #23), audit direction artistique (#24 : photos preuves,
    onglet vide, volumes « 100 ml », placeholders), sitemap 106 produits (#25), rayon Unisexe reconnu (#26),
    pied de page en 2 colonnes sur mobile (#27), bonnet de Noël (#28), affiche d'accueil des fêtes (#29),
    vœux + titre mobile adaptatif + marque fabricant + article Noël (#30), articles diaspora et Afrique de
    l'Ouest et FAQ diaspora (#31), CLAUDE.md (#32). Marketing hors dépôt dans `marketing-fetes-2026/` (exclu via
    `.git/info/exclude`) : prompts, affiches réseaux 4:5 et 9:16, affiches d'accueil, pub « L'accolade »
    (plans Flow, aperçus, guide des 5 experts, dossier de réalisation), liste de retrait `retrait-fetes-2027.md`.
11. **11/12/2026** : premier essai de la pub « L'accolade » jugé raté par le client (anglais, répliques inventées,
    visages changeants, plans répétitifs). Recherche par 5 experts IA (personnages, réalisation, lumière, voix,
    outils) → guide `guide-video-ia-accolade.md` et dossier de réalisation `scenario-realisateur-accolade.md`
    (réécrit depuis : **version 4 « On vous sent »**, 45 s + versions 30 s et 15 s, Sèna, Koffi et Afi ; versions 1 à 3
    refusées, v4 sans réponse). Plans B à F générés dans Flow (50 crédits) jugés mauvais. Pub remplacée depuis par
    « Le cadeau qui se remarque ».
12. **12–15/12/2026** : 4 affiches des fêtes finalisées sans nouvelle IA (`TAFF 11-12-26/finales/`, sources HTML
    dans `sources/`) : coffrets passés du violet au bordeaux, vrais produits (9PM Elixir, Cream Velvet, Ophylia,
    Fakhar) à la place des flacons inventés, un vœu unique « Joyeuses fêtes ! », « Commandez sur WhatsApp »,
    zones sûres de la story ; rapport de critique (`rapport-critique-affiches.md`). Section « La fondatrice »
    (#34), nom en majuscules + texte + bannière cookies refaite + image retirée de « Notre engagement » (#35),
    phrase de Khadidja « aider chaque client(e) à trouver son goût olfactif » (#36), Instagram de la fondatrice
    dans le JSON-LD (#37), icônes carrées (#38). Dossiers vidéo : `film-cadeau-qui-se-remarque-FINAL.md`
    (30 s, 7 plans Flow, 70 crédits + 30 de réserve), `videos-ugc-FINAL.md` (6 UGC : 3 vraies personnes,
    3 IA sans faux témoignage), `plan-video-aujourdhui.md`. Vidéo « Khadidja » 30 s montée dans HyperFrames
    (`TAFF 11-12-26/video-khadidja/`, rendus `AlKareem_Khadidja_30s_v1…v4.mp4`) : v1 à v3 notées 64 → 77 → 82/100 par
    le juré Claude, sans veto ; v4 = image finale **sans son**, jamais notée.
13. **16–17/12/2026** : la boutique a envoyé 6 vraies vidéos (9:16, 720×1280), copiées dans
    `TAFF 11-12-26/rushes-boutique/rush-0…5.mp4` (planche `planches/toutes.jpg`) : rush-0 (32 s) coffret cadeau
    Ameerat Al Arab + brume emballé avec ruban (**chanson en fond : couper le son**) ; rush-1 (17 s) sac Al Kareem
    avec numéros + porte-clés logo ; rush-2 (15 s) déballage Teriaq (Lattafa) avec film plastique retiré, mur rouge ;
    rush-3 (25 s) flacon Teriaq sorti de sa boîte ; rush-4 (9 s) sac secoué, flou ; rush-5 (12 s) cliente qui
    déballe chez elle, visage à la fin (**accord écrit nécessaire**, son à couper). Rush-0, 2, 3 = preuve « entre ses
    mains » demandée par le jury. Teriaq n'est pas sur le site (ne pas le légender comme produit du catalogue sans
    vérifier). Le sac affiche aussi un 2e numéro (01 69 94 84 61).
14. **17/12/2026** : décision du client : **il ne fournira plus que le vocal de ~20 s** ; tout le reste, Claude
    le vérifie ou le trouve lui-même. Vérifié en ligne : Cream Velvet = Khadlaj (2025), Teriaq = Lattafa (2024,
    unisexe). 3 vidéos courtes montées avec les rushes (son coupé, habillage texte, carte WhatsApp) dans
    `TAFF 11-12-26/ugc-coffret`, `ugc-teriaq`, `ugc-sac` → `AlKareem_ugc-*.mp4` (18 s, 28,5 s, 21 s), générées
    par un script `gen_ugc.py`, resté dans un dossier temporaire
    (`%LOCALAPPDATA%\Temp\claude\s\185366970083\scratchpad\`, peut disparaître). Fiches Google Maps / Bing reportées à la
    semaine du 21/12 ; affiches « Bonne année » déjà prêtes côté client.
    Après 4 tours de jury : 2 vidéos notées 85/100 par le seul juré Claude (**dépassé, voir le point 17**) :
    `AlKareem_ugc-coffret_v5.mp4` (15,6 s, coffret + sac) et `AlKareem_ugc-teriaq_v4.mp4` (17,4 s). La vidéo du sac
    seule est abandonnée (porte-clés avec comptes personnels TikTok/Snapchat et 3e numéro). Accroche Teriaq :
    « Un parfum neuf, sous film d'origine » (vérifiable à l'image). Sans voix, ces vidéos plafonnent vers 85–87.
15. **22/12/2026 (SEO lot 4)** : fiche boutique JSON-LD unique (`src/lib/local-seo.ts`), fil d'Ariane sur toutes les
    pages indexables sauf l'accueil. Adresse (Jonquet) et horaires (lun–sam 9h–21h, dimanche sur rendez-vous) confirmés le 22/12 ; GPS et lien Maps à remplir dans `LOCAL_INFO`
    (`src/lib/site-config.ts`), sinon rien n'est publié. Guide des fiches Google/Bing/Apple : `seo/05-visibilite-locale.md`.
    PR #49, puis #50 (adresse, horaires, règle du paiement par carte).
16. **22/12/2026 (SEO lots 1 à 3 et cookies)**, rapports dans `seo/` : textes alternatifs, images, sitemap, aperçu de
    partage (#44) ; vitesse mobile (#45) et réactivité (#46 : accueil 168/176 ms, fiche 104/72, catégorie 160/336 sur
    téléphone lent simulé, objectif 200) ; titres (≤ 60) et descriptions (≤ 155) Google générés par
    `src/lib/product-seo.ts` (#47, titres trop longs : 90 → 0) ; bannière cookies mobile 27 % → 16 % de l'écran (#48).
    9 descriptions corrigées en base via `/admin`, avec accord. **Décisions du client** : pas de frais de livraison sur
    le site (réglés sur WhatsApp) ; fiches Asad élixir et Ophylia (100 ml) laissées telles quelles.
17. **22/12/2026 (vidéos avec voix)** : vocaux de Khadidja reçus et montés, dossier
    `C:\Users\HP\Downloads\AlKareem-videos-voix-2026-12-22` (montages dans `projets/`). Versions actuelles :
    `AlKareem_ugc-coffret_v8.mp4` (12,8 s), `AlKareem_ugc-teriaq_v7.mp4` (11,5 s), `AlKareem_Khadidja_25s_v5.mp4`.
    Jury externe (Gemini avec le son + 2 IA d'Arena sur images) : coffret 42 → **63**, Teriaq 45 → **60**, Khadidja
    **55** → aucune n'atteint 70, rien n'a été publié. Reproches : pas de prix, authenticité dite mais pas montrée, fins
    trop longues. Musique composée par script (« Vive le vent », domaine public ; rythme original). Selon le client,
    Khadidja accepte l'envoi de sa vidéo à Gemini et Arena (où elle peut devenir publique).
18. **24/12/2026** : ce mémo mis à jour à partir de toutes les conversations du projet (PR #51, fusionnée).
19. **24–25/12/2026 (motion design)** : vidéos sans tournage dans `AlKareem-videos-voix-2026-12-22` (même dossier qu'au
    point 17) : essai Khamrah v1, « Un parfum pour ma femme » v2, « Notre boutique a deux portes » v4,
    `AlKareem_motion-5-lattafa_v2.mp4` (28 s), `AlKareem_motion-12h46_v2.mp4` (39 s). Les deux dernières finissent par
    « Al Kareem vous souhaite de très bonnes fêtes ». Aucune n'est notée par le jury ni publiée.
    « 5 Lattafa à 13 000 F ou moins » : prix et stock relevés sur le site le 25/12 (Qaed Al Fursan Unlimited 11 000 F ;
    Hayaati, Hayaati Florence et Hayaati Gold Elixir 12 000 F ; Asad Zanzibar 13 000 F).
    « 12 h 46 » : flacon vide, recherche Google, vrai site, WhatsApp, livraison le lendemain, rendez-vous le samedi.
    Essais UGC animés « introuvable » (v1 à v6) et « famille » (v1, v2) dans le même dossier.
20. **25/12/2026 (recherches et exemples)** : cours YouTube, TikTok et tour du monde du motion design ; rapports dans
    `C:\Users\HP\Downloads\Motion-Benin` (`CE-QUE-J-AI-APPRIS.md`, `MOTION-DESIGN-DANS-LE-MONDE.md`) et dans le skill.
    Dix exemples de 10 s, un par style 2D, avec Asad Zanzibar : `styles-10s/01-affiche.mp4` à `10-dessin-anime.mp4`
    (musique et bruitages, sans voix, non notés).
21. **25–26/12/2026 (études TikTok)** : 6 comptes épluchés, 1 422 publications listées avec leurs vues (la liste de
    @yass.views refusée par TikTok), 38 vidéos regardées en images. Rapports : `APRES-LA-3D.md` et
    `SCENARIOS-NOUVEL-AN-2027.md` dans `Motion-Benin`, études dans `references/` du skill. Scénarios Nouvel An, notes de
    Claude et d'un juge Claude (pas de jury externe) : « Le vœu copié-collé » (Ameerat Al Arab) 85, « Combien de bras ? »
    (Hayaati) 76,5, « Quatre caractères » (coffret Asad) 73, « Le géant de Jonquet » (Khamrah) 72.
22. **26/12/2026 (affiches coffret Asad)** : affiche violette refusée, puis 3 pistes sans violet (« Qu'y a-t-il dedans ? »,
    « Quatre couleurs », « Asad, ça veut dire lion ») dans le Drive (`3-pistes-coffret-asad-26-12`) ; aucun choix noté.
    Fiche du site : 20 000 F, 4 flacons de 25 ml (Asad, Bourbon, Zanzibar, Elixir) ; le « 100 ml » est le total.
    Référencement relevé ce jour-là : 2e sur « parfumerie cotonou », 3e sur « parfum cotonou », toujours absent de la carte.
23. **27–28/12/2026 (trois films 3D, sans voix, non notés, non publiés d'après leurs mémos)**, copies dans `Downloads` et dans le Drive :
    `pub-coffret-asad-al-kareem.mp4` (20 s, « Dans ce coffret, 4 lions. », sans date à l'écran, donc utilisable après le
    Nouvel An) ; `film-essai-al-kareem.mp4` (23,75 s, du téléphone au colis, Rouge Tobacco 10 000 F), jugé trop loin de la
    pub modèle ; `film-essai-2-al-kareem.mp4` (28,75 s, 2e version, plus proche du modèle ; version légère :
    `film-al-kareem-2-facile-a-ouvrir.mp4`). Les deux derniers portent la mention « FILM D'ESSAI ».

## Reste à faire / idées

**En cours (état au 29/12/2026)**

1. **Pub coffret Asad (la plus utile maintenant)** : avant de publier, la boutique confirme stock, prix et délai ; une
   personne écoute le son (seulement mesuré) ; le client dit oui et choisit les comptes. Photos d'origine à demander
   (celles du site font 506 à 775 px de large). Affiche du coffret : le client choisit une des 3 pistes.
   **Film d'essai 2** : avis du client et de la boutique attendu ; le colis ivoire, son sceau et la porte sont inventés →
   montrer le vrai emballage ; ne retirer « FILM D'ESSAI » qu'après leur accord.
   « 5 Lattafa » et « 12 h 46 » : non notées, non publiées ; leurs vœux de fêtes les limitent au 6 janvier.
   Autres idées déjà proposées : « Il est entré, tout le monde s'est retourné », « La lumière fait le parfum »,
   « Ça sent quoi ? », « Lequel est pour vous ? », « Avant d'arriver chez vous », « Le parfum du moment ».
   Pour toute vidéo : jury externe (Gemini, Arena, où elle peut devenir publique : accord à demander), note > 70/100,
   accord explicite, prix et stock revérifiés le jour même.
   Skills de Charlie Hills (`reference-to-motion`, `motion-brief-writer`, `reel-export`) : accord du client pour le 29/12,
   marche à suivre dans le Drive ; pas encore installés le 29/12 au matin.
2. **Vidéos avec les rushes et Khadidja** : ne publier aucune version actuelle (toutes sous 70/100). Pour les améliorer, attendu du client : prix
   et contenu exact du coffret (parfum 100 ml, 2 sprays, 1 porte-clés ?) et 10 s filmées à la lumière du jour
   (vérification du flacon, puis un spray). Khadidja v5 : à refaire.
3. **Teriaq (Lattafa)** : pas de publication avant sa mise en vente sur le site (prix, stock et photo attendus).
4. **Fiches Google / Bing / Apple** (voir « Visibilité ») ; attendu de la boutique : repère précis à Jonquet, visites
   possibles ou non, Instagram officiel, photos de la devanture ; puis GPS et lien Maps dans `LOCAL_INFO`.
5. **Le 7/01/2027** : retrait des visuels de fêtes (`retrait-fetes-2027.md`). Affiches « Bonne année » : prêtes
   côté client.
6. **Vitesse** : remesurer l'affichage principal de l'accueil (1,8 à 6,7 s selon l'essai, objectif 2,5 s) ; vérifier en
   ligne la bannière cookies sur la fiche produit et sur ordinateur.

**Règles pour la suite**

- En dehors des éléments attendus ci-dessus, ne pas attendre de confirmations du client : vérifier en ligne ou s'en tenir à ce qui est
  **déjà publié sur le site** (flacons vérifiés avant la vente, paiement à la réception, livraison) et à ce qui se
  voit à l'image ; ne rien inventer. Ne pas nommer un produit qui n'est pas au catalogue sans le vérifier.
- Rush-5 (cliente) non utilisable sans son accord écrit ; porte-clés de rush-1 à ne pas montrer (comptes
  personnels, 3e numéro).

**Plus tard (vidéo)**

- Film « Le cadeau qui se remarque » : test du français réussi (P8) ; suite = P6, P7, P3 (30 crédits, **accord du
  client à demander**), puis P4, P1, P5 ; image de Sèna tirée de P8 comme référence pour garder le visage.
- Coffret filmé (rush-0) : marque ASDAAF « Ameerat Al Arab », alors que la fiche du site dit Lattafa → vérifier avant
  de nommer le produit.
- Affiche « femme au cadeau » (`TAFF 11-12-26/finales/`) : montre Ophylia (Fragrance World), à éviter avec un message
  sur la contrefaçon.
- Transcription (faster-whisper) : modèles `base` et `small` incomplets sur le PC au 26/12, à retélécharger avant usage.
- Drive « Sauvegarde Claude » : 3 scripts UGC (personne filmée + accord écrit) et 3 motion (sans tournage) ; à passer
  au « vous » et à nettoyer de « 100 % authentiques ». Les vidéos du 22/12 n'y sont pas (trop lourdes).

**Visibilité (priorité n°1)**

- Recherche du 15/12 : le site sort 1er résultat web Google (« parfums cotonou ») et ~6e sur Bing, mais **absent de
  l'aperçu IA de Google et des cartes** : il cite les boutiques qui ont une fiche Maps avec avis et un Instagram
  actif. → **semaine du 21/12** : Khadidja crée/valide **Google Business Profile**, **Bing Places**, Apple Business Connect (code envoyé
  à la boutique), puis demande des avis Google ; publier les vidéos partout avec « Al Kareem Parfumerie » dans le
  titre ; tester chaque mois les mêmes questions dans ChatGPT, Gemini et Google.
- Vérifié le 25/12 (« acheter parfum cotonou ») : site 1er résultat **web**, mais la carte Google avec trois autres
  parfumeries s'affiche au-dessus → la fiche Google de la boutique reste la priorité.
- Vérifier dans quelques semaines que le logo carré s'affiche dans Google et Bing.

**Autres**

- Synchronisation quotidienne des bases : **en place** (`.github/workflows/db-sync.yml`, `scripts/sync-databases.mjs`,
  secret `NEON_DATABASE_URL` présent ; exécutions réussies vérifiées du 15 au 23/12).
- Idées de l'audit du 12/11 (à revérifier avant d'agir) : catégorie Coffrets presque vide, page « Offres » vide,
  fiches pauvres (notes olfactives, tenue), genre deviné par mots-clés (`catalog.ts`), avis absents des fiches,
  visuels de catégories générés par IA. Maquettes « Nuit dorée » (Noël, options cadeau) : proposées, non réalisées.
- Pub V9 : ajouter musique/voix off (celle de la V8 ne colle plus au montage) ; remplacer la scène « avis » par un vrai avis publié ; offre du moment,
  compte Instagram de la marque ; versions 15 s, 6 s et 4:5.
- Annuaires (GoAfrica…), lien du site dans toutes les bios, Search Console ; acheter `alkareemparfumerie.com`
  (orthographe correcte) en redirection.
- Pub « L'accolade » (45 s, 12 plans, ~240 crédits) : remplacée pour les fêtes par le film 30 s « Le cadeau qui se
  remarque » ; à reprendre plus tard si le client le souhaite.
- À confirmer avec la cliente : moyen de paiement pour la diaspora (la page dit « à convenir sur WhatsApp ») ;
  données légales (RCCM, IFU, responsable) et textes cookies/politiques proposés dans
  `marketing-fetes-2026/propositions-site.md` ; ajouter « pour homme et femme » à 9 descriptions (base, non tranché) :
  Khamrah/Qahwa/Dukhan, Khamrah Waha, Badee Al Oud, Oud Mood, Musamam White, Prive Saffron, Qaed Al Fursan,
  Ameerat Al Oud, Musc Al Tahara.
- Corrections de données en base (avec accord) : coquille « profuits » dans une légende de preuve
  (`authenticity_proofs`, accord donné, pas encore corrigée), noms en
  minuscules (« Intense man by fragrance world », « Eternal vanille »).
- Projet séparé d'Al Kareem : vidéos motion design pour 10 sociétés du Bénin, liste et idées dans
  `Downloads/Motion-Benin` (hors dépôt, ne pas nommer ces sociétés ici). Mention « Concept non officiel », faits publiés
  seulement, aucun contact ni publication sans l'accord du client.
- Dépôt GitHub : le client envisage de le passer en privé (travail sensible) ; non fait, à décider par lui.
- PR #22 (page `/fetes`) toujours ouverte au 29/12 ; fermeture conseillée, à décider par le client.
- Règle de limitation de débit dans le pare-feu Vercel ; déconnecter GitHub dans Lovable.
