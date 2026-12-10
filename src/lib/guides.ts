/**
 * Rubrique « Conseils parfum » : articles qui répondent aux recherches Google réelles
 * autour du parfum à Cotonou et au Bénin (voir docs/plan-mots-cles.md).
 * Chaque article vise un groupe de mots clés et renvoie vers les pages boutique qui vendent.
 * Liens internes : chemins du site (« /boutique/... »), rendus en <a>.
 */

export type GuideBlock =
  { type: "h2"; text: string } | { type: "p"; text: string } | { type: "ul"; items: string[] };

export interface GuideLink {
  label: string;
  href: string;
}

export interface Guide {
  slug: string;
  /** Balise <title> : mot clé principal en tête, moins de 65 caractères avec la marque. */
  title: string;
  /** Titre visible (H1). */
  h1: string;
  description: string;
  /** Mots clés visés, pour mémoire (non affichés). */
  keywords: string[];
  updated: string;
  intro: string;
  body: GuideBlock[];
  links: GuideLink[];
  faq: { q: string; a: string }[];
}

export const GUIDES: Guide[] = [
  {
    slug: "acheter-parfum-original-cotonou",
    title: "Où acheter un parfum original à Cotonou ?",
    h1: "Où acheter un parfum original à Cotonou (et éviter les contrefaçons)",
    description:
      "Parfum original ou copie ? Nos conseils pour acheter un parfum authentique à Cotonou et au Bénin : flacon, code de lot, prix, et où commander en confiance.",
    keywords: [
      "acheter parfum cotonou",
      "parfum original cotonou",
      "parfum authentique bénin",
      "boutique parfum cotonou",
      "parfumerie cotonou",
    ],
    updated: "2026-10-20",
    intro:
      "À Cotonou, on trouve des parfums partout : au marché, sur Instagram, dans les boutiques de quartier. Le problème, c'est qu'un flacon qui ressemble à l'original ne sent pas toujours comme l'original, et ne tient pas aussi longtemps. Voici comment faire la différence avant de payer.",
    body: [
      { type: "h2", text: "Les 5 vérifications avant d'acheter un parfum" },
      {
        type: "ul",
        items: [
          "Le code de lot : il est gravé ou imprimé sous le flacon et doit être identique à celui de la boîte.",
          "La boîte : cellophane bien tendu, impression nette, sans faute d'orthographe sur le nom de la maison.",
          "Le flacon : verre épais et régulier, bouchon lourd qui s'emboîte sans jeu, vaporisateur qui diffuse un brouillard fin.",
          "Le jus : sa couleur doit correspondre à l'original, sans dépôt ni trouble.",
          "Le prix : un parfum vendu très en dessous de son prix habituel est presque toujours une copie.",
        ],
      },
      { type: "h2", text: "Pourquoi un parfum authentique tient mieux sous la chaleur" },
      {
        type: "p",
        text: "Avec la chaleur et l'humidité de Cotonou, un parfum s'évapore plus vite. Les copies utilisent souvent plus d'alcool et moins de concentré : elles sentent fort pendant une heure, puis disparaissent. Un parfum original, et en particulier une eau de parfum ou un extrait, garde son sillage plusieurs heures.",
      },
      { type: "h2", text: "Commander chez Al Kareem Parfumerie" },
      {
        type: "p",
        text: "Al Kareem Parfumerie est une parfumerie de Cotonou qui vend uniquement des flacons authentiques, vérifiés avant la vente. Vous composez votre panier sur le site, la commande part sur WhatsApp, et vous payez à la réception : en espèces, MTN MoMo ou Moov Money. Vous voyez donc le flacon avant de payer. Nous livrons à Cotonou, partout au Bénin et dans la sous-région.",
      },
    ],
    links: [
      { label: "Voir tous nos parfums à Cotonou", href: "/boutique" },
      { label: "Parfums femme", href: "/boutique/genre/femme" },
      { label: "Parfums homme", href: "/boutique/genre/homme" },
    ],
    faq: [
      {
        q: "Comment savoir si un parfum est original ?",
        a: "Vérifiez que le code de lot sous le flacon correspond à celui de la boîte, que l'emballage est net, et méfiez-vous d'un prix très bas. Chez Al Kareem, vous payez à la livraison, après avoir vu le flacon.",
      },
      {
        q: "Où acheter un parfum authentique à Cotonou ?",
        a: "Al Kareem Parfumerie vend des parfums 100 % authentiques à Cotonou, avec commande sur WhatsApp et paiement à la réception.",
      },
    ],
  },
  {
    slug: "parfums-orientaux-oud-musc",
    title: "Parfums orientaux, oud et musc : le guide",
    h1: "Parfums orientaux, oud et musc : bien choisir à Cotonou",
    description:
      "Oud, musc, ambre, parfums arabes de Dubaï (Lattafa, Fragrance World…) : comprendre les parfums orientaux et choisir le vôtre, disponibles à Cotonou.",
    keywords: [
      "parfum oriental cotonou",
      "parfum arabe cotonou",
      "oud cotonou",
      "musc cotonou",
      "parfum dubai cotonou",
      "lattafa cotonou",
    ],
    updated: "2026-10-20",
    intro:
      "Les parfums orientaux sont les plus demandés au Bénin : ils sont chaleureux, généreux et tiennent longtemps. Mais entre oud, musc, ambre et encens, il n'est pas toujours facile de s'y retrouver.",
    body: [
      { type: "h2", text: "Les grandes familles orientales" },
      {
        type: "ul",
        items: [
          "Oud (bois d'agar) : boisé, profond, un peu fumé. La note signature des parfums arabes.",
          "Musc : doux, propre, « peau ». Idéal au quotidien et au bureau.",
          "Ambre et vanille : chaud et sucré, parfait pour le soir et les cérémonies.",
          "Encens et épices (safran, cardamome) : intense, élégant, très remarqué.",
        ],
      },
      { type: "h2", text: "Les maisons de Dubaï à connaître" },
      {
        type: "p",
        text: "Lattafa (Khamrah, Hayaati, Fakhar, Qaed al Fursan…), Fragrance World, Paris Corner, Maison Asrar ou French Avenue proposent des parfums orientaux puissants à des prix accessibles. Ce sont aujourd'hui les marques les plus recherchées à Cotonou.",
      },
      { type: "h2", text: "Eau de parfum ou huile ?" },
      {
        type: "p",
        text: "Les huiles concentrées (sans alcool) se posent directement sur la peau et durent toute la journée ; l'eau de parfum diffuse un sillage plus large. Beaucoup de nos clients combinent les deux : une huile musc en base, un vaporisateur oud par-dessus.",
      },
    ],
    links: [
      { label: "Parfums Lattafa à Cotonou", href: "/marques/lattafa" },
      { label: "Parfums Fragrance World", href: "/marques/fragrance-world" },
      { label: "Huiles concentrées", href: "/boutique/huiles-concentrees" },
      { label: "Senteurs unisexe", href: "/boutique/senteurs-unisexe" },
    ],
    faq: [
      {
        q: "Quel parfum oriental choisir pour commencer ?",
        a: "Un musc ou un ambre vanillé est facile à porter. Si vous aimez les parfums intenses, essayez un oud : demandez-nous conseil sur WhatsApp.",
      },
      {
        q: "Où trouver des parfums Lattafa à Cotonou ?",
        a: "Al Kareem Parfumerie propose des parfums Lattafa authentiques à Cotonou, livrés au Bénin et dans la sous-région, payés à la réception.",
      },
    ],
  },
  {
    slug: "faire-tenir-son-parfum-chaleur",
    title: "Faire tenir son parfum toute la journée sous la chaleur",
    h1: "Comment faire tenir son parfum toute la journée, même sous la chaleur",
    description:
      "Chaleur et humidité font s'évaporer le parfum. 7 gestes simples pour une meilleure tenue du parfum à Cotonou, et les parfums qui tiennent le plus longtemps.",
    keywords: [
      "tenue parfum",
      "parfum qui tient longtemps",
      "faire tenir son parfum",
      "parfum chaleur",
      "parfum longue tenue bénin",
    ],
    updated: "2026-10-20",
    intro:
      "Vous vous parfumez le matin et à midi, plus rien ? Avec la chaleur de Cotonou, c'est normal : la chaleur accélère l'évaporation. La bonne nouvelle, c'est que quelques gestes changent tout.",
    body: [
      { type: "h2", text: "7 gestes pour une meilleure tenue" },
      {
        type: "ul",
        items: [
          "Appliquez le parfum sur une peau propre et hydratée : une crème neutre retient les notes plus longtemps.",
          "Visez les points chauds : poignets, cou, derrière les oreilles, creux des coudes.",
          "Ne frottez pas les poignets : cela casse les notes de tête.",
          "Vaporisez aussi sur les vêtements et les cheveux, qui gardent l'odeur plus longtemps que la peau.",
          "Superposez : une huile parfumée ou une brume corporelle en base, puis l'eau de parfum.",
          "Gardez vos flacons à l'abri du soleil et de la chaleur, jamais dans la voiture.",
          "Choisissez la bonne concentration : un extrait ou une eau de parfum tient bien plus qu'une eau de toilette.",
        ],
      },
      { type: "h2", text: "Les parfums qui tiennent le plus longtemps" },
      {
        type: "p",
        text: "Les notes de fond lourdes (oud, ambre, vanille, musc, bois) tiennent le mieux. C'est pour cela que les parfums orientaux sont si appréciés au Bénin. Les parfums frais et agrumes sont agréables mais s'évaporent plus vite : pensez à garder un petit flacon dans votre sac.",
      },
    ],
    links: [
      { label: "Huiles concentrées longue tenue", href: "/boutique/huiles-concentrees" },
      { label: "Brumes et sprays corporels", href: "/boutique/brumes-sprays-corporels" },
      { label: "Guide des parfums orientaux", href: "/conseils/parfums-orientaux-oud-musc" },
    ],
    faq: [
      {
        q: "Pourquoi mon parfum ne tient pas ?",
        a: "La chaleur, une peau sèche et une faible concentration (eau de toilette) réduisent la tenue. Hydratez la peau et choisissez une eau de parfum ou une huile.",
      },
      {
        q: "Quel type de parfum tient le plus longtemps ?",
        a: "Les huiles concentrées et les eaux de parfum aux notes orientales (oud, ambre, musc, vanille).",
      },
    ],
  },
  {
    slug: "idees-cadeaux-parfum",
    title: "Idées cadeaux parfum et coffrets à Cotonou",
    h1: "Offrir un parfum : idées cadeaux et coffrets à Cotonou",
    description:
      "Anniversaire, mariage, fête des mères, Tabaski, Noël : comment choisir un parfum à offrir, et nos coffrets cadeaux livrés à Cotonou et au Bénin.",
    keywords: [
      "coffret parfum cotonou",
      "cadeau parfum cotonou",
      "idée cadeau femme bénin",
      "idée cadeau homme bénin",
      "coffret cadeau bénin",
    ],
    updated: "2026-10-20",
    intro:
      "Un parfum est l'un des cadeaux les plus appréciés, à condition de bien le choisir. Voici comment viser juste, même sans connaître les goûts de la personne.",
    body: [
      { type: "h2", text: "Choisir selon la personne" },
      {
        type: "ul",
        items: [
          "Elle aime ce qui est doux : un parfum floral, musqué ou vanillé.",
          "Il aime ce qui se remarque : un oud, un boisé épicé ou un ambré.",
          "Vous hésitez : un parfum unisexe ou un coffret qui permet de varier.",
          "Petit budget : une brume corporelle ou une huile concentrée, très appréciées.",
        ],
      },
      { type: "h2", text: "Les occasions" },
      {
        type: "p",
        text: "Anniversaire, mariage, fête des mères et des pères, Saint-Valentin, Tabaski, Noël, remerciements… Les coffrets sont prêts à offrir. Commandez sur WhatsApp, nous livrons à Cotonou et dans tout le Bénin, et vous payez à la réception.",
      },
    ],
    links: [
      { label: "Coffrets cadeaux", href: "/boutique/coffrets-cadeaux" },
      { label: "Parfums femme", href: "/boutique/genre/femme" },
      { label: "Parfums homme", href: "/boutique/genre/homme" },
      { label: "Parfums unisexe", href: "/boutique/genre/unisexe" },
    ],
    faq: [
      {
        q: "Quel parfum offrir à une femme ?",
        a: "Un floral ou un musc vanillé plaît à la plupart des femmes. En cas de doute, un coffret permet de varier les senteurs.",
      },
      {
        q: "Livrez-vous les cadeaux à Cotonou ?",
        a: "Oui, à Cotonou, dans tout le Bénin et dans la sous-région, avec paiement à la réception.",
      },
    ],
  },
  {
    slug: "cadeau-parfum-noel-fetes",
    title: "Cadeau parfum pour Noël et les fêtes à Cotonou",
    h1: "Quel parfum offrir pour Noël et les fêtes de fin d'année ?",
    description:
      "Idées de parfums à offrir pour Noël et le Nouvel An à Cotonou : pour elle, pour lui, coffrets prêts à offrir. Parfums authentiques, livrés au Bénin, payés à la réception.",
    keywords: [
      "cadeau noel cotonou",
      "parfum cadeau noel",
      "idée cadeau fin d'année bénin",
      "cadeau nouvel an parfum",
      "coffret parfum noel cotonou",
    ],
    updated: "2026-12-10",
    intro:
      "Pendant les fêtes, un parfum reste le cadeau qui fait le plus plaisir : il se porte tous les jours et rappelle celui qui l'a offert. Voici comment bien choisir, pour elle comme pour lui, et recevoir votre cadeau à temps.",
    body: [
      { type: "h2", text: "Pour elle" },
      {
        type: "ul",
        items: [
          "Elle aime la douceur : un parfum vanillé, musqué ou floral, idéal pour les soirées de fête.",
          "Elle aime se faire remarquer : un oriental gourmand ou un oud adouci de rose.",
          "Vous hésitez : un coffret ou une brume corporelle, à porter tous les jours.",
        ],
      },
      { type: "h2", text: "Pour lui" },
      {
        type: "ul",
        items: [
          "Les classiques qui plaisent : boisés épicés, ambrés, oud (par exemple Khamrah ou Qaed al Fursan de Lattafa).",
          "Pour un homme discret : un parfum frais ou aromatique, facile à porter sous la chaleur.",
          "Pour le couple : un parfum unisexe que l'on partage.",
        ],
      },
      { type: "h2", text: "Recevoir son cadeau à temps" },
      {
        type: "p",
        text: "Commandez sur le site ou sur WhatsApp quelques jours avant la fête : nous confirmons la disponibilité, livrons à Cotonou, dans tout le Bénin et dans la sous-région, et vous payez à la réception. Un parfum n'est pas dans la liste ? Demandez-le, nous le faisons venir.",
      },
      { type: "h2", text: "Pourquoi offrir un parfum authentique" },
      {
        type: "p",
        text: "Un parfum original tient plus longtemps et ne pique pas la peau. Tous nos flacons sont authentiques et vérifiés en boutique : votre cadeau fera l'effet attendu.",
      },
    ],
    links: [
      { label: "Coffrets cadeaux", href: "/boutique/coffrets-cadeaux" },
      { label: "Parfums femme", href: "/boutique/genre/femme" },
      { label: "Parfums homme", href: "/boutique/genre/homme" },
      { label: "Parfums Lattafa", href: "/marques/lattafa" },
    ],
    faq: [
      {
        q: "Quel parfum offrir pour Noël à Cotonou ?",
        a: "Pour une femme, un vanillé ou un musc doux ; pour un homme, un boisé épicé ou un oud. En cas de doute, un coffret ou un parfum unisexe. Nous conseillons gratuitement sur WhatsApp.",
      },
      {
        q: "Pouvez-vous livrer un cadeau avant le 25 décembre ou le 31 décembre ?",
        a: "Oui, commandez quelques jours avant : nous livrons à Cotonou, dans tout le Bénin et dans la sous-région, avec paiement à la réception.",
      },
      {
        q: "Les parfums sont-ils originaux ?",
        a: "Oui, tous nos parfums sont authentiques et vérifiés en boutique, à Cotonou.",
      },
    ],
  },
  {
    slug: "offrir-parfum-benin-depuis-etranger",
    title: "Offrir un parfum au Bénin depuis l'étranger",
    h1: "Offrir un parfum à un proche au Bénin quand on vit à l'étranger",
    description:
      "Vous vivez en France, au Canada, aux États-Unis ou ailleurs ? Offrez un parfum authentique à un proche au Bénin : commande sur WhatsApp, livraison à Cotonou et dans tout le Bénin, sans frais d'envoi international ni douane.",
    keywords: [
      "envoyer parfum bénin depuis la france",
      "offrir cadeau bénin depuis l'étranger",
      "cadeau diaspora bénin",
      "livraison cadeau cotonou",
      "parfum cotonou diaspora",
    ],
    updated: "2026-12-10",
    intro:
      "Envoyer un parfum depuis l'Europe ou l'Amérique coûte cher, prend du temps, et beaucoup de transporteurs refusent les parfums (ils contiennent de l'alcool). La solution la plus simple : commander directement à Cotonou, et nous livrons votre proche.",
    body: [
      { type: "h2", text: "Comment ça marche" },
      {
        type: "ul",
        items: [
          "Choisissez le parfum sur le site, ou demandez-nous conseil sur WhatsApp (+229 01 61 88 89 87).",
          "Donnez-nous le nom, le numéro et le quartier de la personne à qui vous l'offrez.",
          "Nous convenons ensemble du paiement sur WhatsApp, puis nous livrons à Cotonou, Abomey-Calavi, Porto-Novo ou ailleurs au Bénin.",
          "Vous recevez la confirmation de la livraison.",
        ],
      },
      { type: "h2", text: "Pourquoi c'est plus sûr qu'un envoi international" },
      {
        type: "ul",
        items: [
          "Pas de frais d'envoi depuis l'étranger ni de frais de douane à la réception.",
          "Pas de risque de colis bloqué : le parfum part de Cotonou.",
          "Des parfums 100 % authentiques, vérifiés en boutique avant la livraison.",
          "Un mot personnel peut accompagner le cadeau : dites-le-nous sur WhatsApp.",
        ],
      },
      { type: "h2", text: "Pour quelles occasions" },
      {
        type: "p",
        text: "Fêtes de fin d'année, anniversaire d'une mère ou d'une sœur, mariage, Tabaski, fête des mères, remerciements… Les coffrets cadeaux sont prêts à offrir.",
      },
    ],
    links: [
      { label: "Coffrets cadeaux", href: "/boutique/coffrets-cadeaux" },
      { label: "Parfums femme", href: "/boutique/genre/femme" },
      { label: "Parfums homme", href: "/boutique/genre/homme" },
      { label: "Nous contacter", href: "/contact" },
    ],
    faq: [
      {
        q: "Je vis en France : puis-je offrir un parfum à ma mère à Cotonou ?",
        a: "Oui. Vous commandez sur le site ou sur WhatsApp, nous convenons du paiement avec vous, et nous livrons votre mère à Cotonou ou ailleurs au Bénin.",
      },
      {
        q: "Faut-il payer des frais de douane ?",
        a: "Non : le parfum est livré depuis notre boutique de Cotonou, il n'y a ni envoi international ni douane.",
      },
      {
        q: "Peut-on ajouter un petit mot au cadeau ?",
        a: "Oui, envoyez-nous votre message sur WhatsApp, nous le joignons au colis.",
      },
    ],
  },
  {
    slug: "livraison-parfum-afrique-de-l-ouest",
    title: "Parfums livrés au Togo, Nigeria, Côte d'Ivoire…",
    h1: "Livraison de parfums authentiques en Afrique de l'Ouest",
    description:
      "Al Kareem Parfumerie livre ses parfums authentiques depuis Cotonou au Bénin, au Togo, au Nigeria, au Niger, au Burkina Faso, en Côte d'Ivoire et au Ghana. Commande sur WhatsApp.",
    keywords: [
      "parfum original lomé",
      "parfum authentique togo",
      "parfum lattafa abidjan",
      "parfumerie afrique de l'ouest",
      "livraison parfum niamey ouagadougou",
    ],
    updated: "2026-12-10",
    intro:
      "Trouver un parfum original en Afrique de l'Ouest n'est pas toujours simple : sur les sites de petites annonces, beaucoup de flacons sont des copies. Depuis Cotonou, nous livrons des parfums authentiques dans toute la sous-région.",
    body: [
      { type: "h2", text: "Les pays où nous livrons" },
      {
        type: "ul",
        items: [
          "Bénin : Cotonou, Abomey-Calavi, Porto-Novo, Parakou et toutes les villes.",
          "Togo (Lomé), Nigeria (Lagos), Niger (Niamey), Burkina Faso (Ouagadougou).",
          "Côte d'Ivoire (Abidjan) et Ghana (Accra).",
        ],
      },
      { type: "h2", text: "Comment commander depuis un autre pays" },
      {
        type: "p",
        text: "Écrivez-nous sur WhatsApp (+229 01 61 88 89 87) avec le parfum souhaité et votre ville. Nous confirmons la disponibilité, le délai et les frais de livraison pour votre ville avant que vous validiez.",
      },
      { type: "h2", text: "Comment reconnaître un parfum original" },
      {
        type: "ul",
        items: [
          "Un prix anormalement bas est le premier signe d'une copie.",
          "Le flacon, le bouchon et l'étui doivent être nets, sans fautes ni bavures.",
          "Achetez chez un vendeur identifié, qui accepte le paiement à la réception.",
        ],
      },
    ],
    links: [
      { label: "Toute la boutique", href: "/boutique" },
      { label: "Parfums Lattafa", href: "/marques/lattafa" },
      {
        label: "Reconnaître un parfum original",
        href: "/conseils/acheter-parfum-original-cotonou",
      },
      { label: "Nous contacter", href: "/contact" },
    ],
    faq: [
      {
        q: "Livrez-vous les parfums à Lomé ou Abidjan ?",
        a: "Oui, nous livrons au Togo, en Côte d'Ivoire et dans toute la sous-région. Le délai et les frais sont confirmés sur WhatsApp selon votre ville.",
      },
      {
        q: "Vos parfums Lattafa sont-ils originaux ?",
        a: "Oui, tous nos parfums sont authentiques et vérifiés en boutique à Cotonou avant l'envoi.",
      },
    ],
  },
  {
    slug: "huile-parfumee-ou-eau-de-parfum",
    title: "Huile parfumée ou eau de parfum : que choisir ?",
    h1: "Huile parfumée ou eau de parfum : que choisir ?",
    description:
      "Huile concentrée, eau de parfum, eau de toilette, brume : les différences de concentration, de tenue et de prix pour bien choisir son parfum au Bénin.",
    keywords: [
      "huile parfumée cotonou",
      "huile concentrée parfum",
      "eau de parfum bénin",
      "différence eau de parfum eau de toilette",
      "brume corporelle cotonou",
    ],
    updated: "2026-10-20",
    intro:
      "Même senteur, résultat très différent : tout dépend de la concentration. Voici ce qui distingue les formats que l'on trouve en parfumerie.",
    body: [
      { type: "h2", text: "Les concentrations, du plus léger au plus intense" },
      {
        type: "ul",
        items: [
          "Brume ou spray corporel : léger et rafraîchissant, à renouveler dans la journée.",
          "Eau de toilette : fraîche, idéale le matin ou au sport.",
          "Eau de parfum : le meilleur équilibre entre sillage et tenue, le format le plus vendu.",
          "Extrait et huile concentrée : très concentrés, sans alcool pour les huiles, ils tiennent toute la journée.",
        ],
      },
      { type: "h2", text: "Notre conseil" },
      {
        type: "p",
        text: "Pour la chaleur de Cotonou, l'eau de parfum et l'huile concentrée sont les plus efficaces. L'huile convient aussi aux peaux sensibles à l'alcool. Pour un sillage maximal, appliquez l'huile puis vaporisez l'eau de parfum.",
      },
    ],
    links: [
      { label: "Huiles concentrées", href: "/boutique/huiles-concentrees" },
      { label: "Tous les parfums", href: "/boutique/parfums" },
      { label: "Brumes et sprays corporels", href: "/boutique/brumes-sprays-corporels" },
    ],
    faq: [
      {
        q: "Quelle est la différence entre eau de parfum et eau de toilette ?",
        a: "L'eau de parfum est plus concentrée : elle tient plus longtemps et laisse un sillage plus marqué que l'eau de toilette.",
      },
      {
        q: "L'huile parfumée tient-elle plus longtemps ?",
        a: "Oui, une huile concentrée sans alcool tient généralement toute la journée, même sous la chaleur.",
      },
    ],
  },
];

export function findGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

/** Questions fréquentes de l'accueil (affichées et balisées en FAQPage). */
export const HOME_FAQ: { q: string; a: string }[] = [
  {
    q: "Où acheter un parfum original à Cotonou ?",
    a: "Chez Al Kareem Parfumerie, parfumerie de Cotonou : tous nos parfums sont authentiques et vérifiés avant la vente. Vous commandez sur le site ou sur WhatsApp et vous payez à la réception.",
  },
  {
    q: "Livrez-vous partout au Bénin ?",
    a: "Oui. Nous livrons à Cotonou, à Abomey-Calavi, à Porto-Novo et dans tout le Bénin, ainsi que dans la sous-région (Togo, Nigeria, Niger, Burkina Faso, Côte d'Ivoire, Ghana).",
  },
  {
    q: "Comment payer ma commande de parfum ?",
    a: "À la réception : en espèces, par MTN MoMo ou Moov Money. Le paiement par carte bancaire est aussi possible.",
  },
  {
    q: "Je vis à l'étranger : puis-je offrir un parfum à un proche au Bénin ?",
    a: "Oui. Commandez sur le site ou sur WhatsApp depuis la France, le Canada ou ailleurs : nous convenons du paiement avec vous et livrons votre proche à Cotonou ou partout au Bénin, sans frais d'envoi international ni douane.",
  },
  {
    q: "Quelles marques de parfum vendez-vous ?",
    a: "Des parfums femme, homme et unisexe, des huiles concentrées, des brumes et des coffrets, notamment des maisons Lattafa, Fragrance World, Paris Corner, Maison Asrar, French Avenue et Zara.",
  },
];
