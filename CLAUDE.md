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
| **1er (Principal)**    | **Supabase Principal** (`dnakohzxqxpnqfopxtni`) | **Base primaire de production**              | Compte personnel de la marque. Source de vérité contenant les 96 produits, 7 catégories, avis clients, preuves d'authenticité et comptes admin. Requêtée en priorité absolue par Vercel. |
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
- Aucune modification de base sans accord explicite.
- Dossier de travail : le clone principal est sur `feat/refonte-2027-prototypes` avec des fichiers non commités
  (prototypes 2027, migration `least_privilege_grants`) : ne pas y toucher. Les PR des fêtes partent d'un
  worktree séparé `../alkareem-fetes` (créé depuis `origin/main`, serveur local « fetes » sur le port 3002).
- Vérifier un changement visible : Playwright en Python (déjà installé) sur `localhost:3002` puis sur le site
  en ligne, à 320/360/375/390/412/1280 px.
- Toujours répondre au client en français simple.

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
  ≥ 85 on publie, 70–84 on corrige, < 70 on refait ; veto : anglais, réplique inventée, faux flacon, main
  déformée, faux témoignage, info fausse. Notes dans `TAFF 11-12-26/notes-jury/`.
- **Pas de faux témoignage** : aucune personne générée par IA ne dit « j'ai acheté » ; vidéos IA marquées « Mise en
  scène » / contenu IA. Éviter les marques « inspirées de » (Fragrance World, ex. Ophylia) quand le message parle de
  contrefaçon ; ne jamais mettre une citation dans la bouche de Khadidja sans qu'elle l'ait dite.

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
    (14 plans, ≈ 46 s, Sèna et Koffi), en attente de la validation du client.
12. **12–15/12/2026** : 4 affiches des fêtes finalisées sans nouvelle IA (`TAFF 11-12-26/finales/`, sources HTML
    dans `sources/`) : coffrets passés du violet au bordeaux, vrais produits (9PM Elixir, Cream Velvet, Ophylia,
    Fakhar) à la place des flacons inventés, un vœu unique « Joyeuses fêtes ! », « Commandez sur WhatsApp »,
    zones sûres de la story ; rapport de critique (`rapport-critique-affiches.md`). Section « La fondatrice »
    (#34), nom en majuscules + texte + bannière cookies refaite + image retirée de « Notre engagement » (#35),
    phrase de Khadidja « aider chaque client(e) à trouver son goût olfactif » (#36), Instagram de la fondatrice
    dans le JSON-LD (#37), icônes carrées (#38). Dossiers vidéo : `film-cadeau-qui-se-remarque-FINAL.md`
    (30 s, 7 plans Flow, 70 crédits + 30 de réserve), `videos-ugc-FINAL.md` (6 UGC : 3 vraies personnes,
    3 IA sans faux témoignage), `plan-video-aujourdhui.md`. Vidéo « Khadidja » 30 s montée dans HyperFrames
    (`TAFF 11-12-26/video-khadidja/`, rendus `AlKareem_Khadidja_30s_v1…v4.mp4`) : notée 64 → 77 → 82/100 par le
    juré Claude, sans veto ; v4 = image finale, **sans son**.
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
    par un script réutilisable (voir le projet `ugc-*/index.html`). Fiches Google Maps / Bing reportées à la
    semaine du 21/12 ; affiches « Bonne année » déjà prêtes côté client.
    Après 4 tours de jury : **2 vidéos finales publiables (85/100 chacune, sans veto)** :
    `AlKareem_ugc-coffret_v5.mp4` (15,6 s, coffret + sac) et `AlKareem_ugc-teriaq_v4.mp4` (17,4 s). La vidéo du sac
    seule est abandonnée (porte-clés avec comptes personnels TikTok/Snapchat et 3e numéro). Accroche Teriaq :
    « Un parfum neuf, sous film d'origine » (vérifiable à l'image). Sans voix, ces vidéos plafonnent vers 85–87.
15. **22/12/2026 (SEO lot 4)** : fiche boutique JSON-LD unique (`src/lib/local-seo.ts`), fil d'Ariane sur toutes les
    pages indexables sauf l'accueil. Adresse (Jonquet) et horaires (lun–sam 9h–21h, dimanche sur rendez-vous) confirmés le 22/12 ; GPS et lien Maps à remplir dans `LOCAL_INFO`
    (`src/lib/site-config.ts`), sinon rien n'est publié. Guide des fiches Google/Bing/Apple : `seo/05-visibilite-locale.md`.

## Reste à faire / idées

**En cours (état au 17/12/2026)**

1. **Attendu du client : le vocal de ~20 s de Khadidja** (seule chose qu'il fournira ; texte dans
   `plan-video-aujourdhui.md`, vocal WhatsApp). Dès réception : vidéo « Khadidja » 30 s en v5 → nettoyer la voix,
   la caler pour qu'elle réponde à la question dès 3,3 s, sous-titres mot à mot dans la bande du bas
   (~1400–1650 px), 2–3 s des rushes (coffret, Teriaq) son coupé, musique libre de droits ; jury ≥ 85 ; version
   15 s. La même voix peut ensuite être posée sur les 2 vidéos courtes (gain de points « Français et voix »).
2. **À publier par le client** : `AlKareem_ugc-coffret_v5.mp4` et `AlKareem_ugc-teriaq_v4.mp4` (85/100) sur TikTok,
   Reels, Shorts, Facebook et statut WhatsApp, avec une musique de la bibliothèque de l'appli et « Al Kareem
   Parfumerie » dans le titre/la légende. Facultatif : faire noter par Gemini, ChatGPT et Arena (jury complet).
3. **Semaine du 21/12** : fiches Google Maps / Bing / Apple (voir « Visibilité »).
4. **Le 7/01/2027** : retrait des visuels de fêtes (`retrait-fetes-2027.md`). Affiches « Bonne année » : prêtes
   côté client.

**Règles pour la suite**

- Ne plus attendre d'autres éléments ni confirmations du client : vérifier en ligne ou s'en tenir à ce qui est
  **déjà publié sur le site** (flacons vérifiés avant la vente, paiement à la réception, livraison) et à ce qui se
  voit à l'image ; ne rien inventer. Ne pas nommer un produit qui n'est pas au catalogue sans le vérifier.
- Rush-5 (cliente) non utilisable sans son accord écrit ; porte-clés de rush-1 à ne pas montrer (comptes
  personnels, 3e numéro).

**Plus tard (vidéo)**

- Film « Le cadeau qui se remarque » : test du français réussi (P8) ; suite = P6, P7, P3 (30 crédits, **accord du
  client à demander**), puis P4, P1, P5 ; image de Sèna tirée de P8 comme référence pour garder le visage.
- Ajouter le Teriaq (Lattafa) au catalogue du site (la vidéo dit « Disponible sur WhatsApp »).

**Visibilité (priorité n°1)**

- Recherche du 15/12 : le site sort 1er résultat web Google (« parfums cotonou ») et ~6e sur Bing, mais **absent de
  l'aperçu IA de Google et des cartes** : il cite les boutiques qui ont une fiche Maps avec avis et un Instagram
  actif. → **semaine du 21/12** : Khadidja crée/valide **Google Business Profile**, **Bing Places**, Apple Business Connect (code envoyé
  à la boutique), puis demande des avis Google ; publier les vidéos partout avec « Al Kareem Parfumerie » dans le
  titre ; tester chaque mois les mêmes questions dans ChatGPT, Gemini et Google.
- Vérifier dans quelques semaines que le logo carré s'affiche dans Google et Bing.

**Autres**

- Automatisation continue : mettre en place un workflow GitHub Actions de synchronisation quotidienne vers Neon et Lovable (nécessite le secret `NEON_DATABASE_URL`).
- Pub V9 : ajouter musique/voix off ; remplacer la scène « avis » par un vrai avis publié ; offre du moment,
  compte Instagram de la marque ; versions 15 s, 6 s et 4:5.
- Annuaires (GoAfrica…), lien du site dans toutes les bios, Search Console ; acheter `alkareemparfumerie.com`
  (orthographe correcte) en redirection.
- Pub « L'accolade » (45 s, 12 plans, ~240 crédits) : remplacée pour les fêtes par le film 30 s « Le cadeau qui se
  remarque » ; à reprendre plus tard si le client le souhaite.
- À confirmer avec la cliente : moyen de paiement pour la diaspora (la page dit « à convenir sur WhatsApp ») ;
  données légales (RCCM, IFU, responsable) et textes cookies/politiques proposés dans
  `marketing-fetes-2026/propositions-site.md` ; ajouter « pour homme et femme » à 9 descriptions (base).
- Corrections de données en base (avec accord) : coquille « profuits » dans une légende de preuve, noms en
  minuscules (« Intense man by fragrance world », « Eternal vanille »).
- PR #22 (page `/fetes`) toujours ouverte.
- Règle de limitation de débit dans le pare-feu Vercel ; déconnecter GitHub dans Lovable.
