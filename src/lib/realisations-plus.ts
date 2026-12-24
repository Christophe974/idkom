/**
 * Ce que le CMS ne sait pas ranger pour une réalisation : le fil de la journée,
 * une vidéo, un rapport en ligne, une vente aux enchères, des photos en plus.
 * Une entrée par adresse de page ; une réalisation sans entrée garde la page commune.
 */
export type Visuel =
  | { type: 'photo'; src: string; alt: string; position?: string }
  /** Des points : `total` personnes, dont `allumes` au téléphone. `finale` : ils s'éteignent un à un. */
  | { type: 'foule'; total: number; allumes: number; finale?: boolean };

export interface Moment {
  heure: string;
  /** Heure affichée par l'horloge, en minutes depuis minuit. */
  minutes: number;
  titre: string;
  texte: string;
  visuel: Visuel;
}

export interface RealisationPlus {
  infos?: { label: string; valeur: string }[];
  journee?: { titre: string; remplace?: string; moments: Moment[] };
  or?: { titre: string; texte: string; photo: string; alt: string; lots: { nom: string; pepites: number }[] };
  clip?: { titre: string; texte: string; youtube: string; affiche: string; extrait?: string };
  rapport?: { titre: string; texte: string; url: string; image: string; bouton: string };
  photos?: { url: string; alt: string; width: number; height: number }[];
}

const EIF = '/realisations/eiffage';

export const REALISATIONS_PLUS: Record<string, RealisationPlus> = {
  // Photos, clip, gramme d'or, rapport et DAUDEY Organisation : demandés par Christophe le 24 déc. 2026. L’or se jouait en finale, pas à la vente ; dans le rapport, pseudos seulement.
  'la-ruee-vers-l-or-eiffage-domaine-les-12-ponts': {
    infos: [{ label: 'Animation casino de jeux', valeur: 'DAUDEY Organisation' }],
    journee: {
      titre: 'La journée, heure par heure',
      remplace: 'La scène',
      moments: [
        {
          heure: '8 h',
          minutes: 480,
          titre: 'Un badge, un SMS, une bourse vide',
          texte:
            'Vendredi 18 décembre, au Domaine les 12 Ponts, les premiers arrivent. Un QR code à l’accueil, et dans la minute un SMS : le lien pour jouer. À 10 h, 154 personnes sont dans la salle, chacune avec sa bourse dans la poche. Elle est vide.',
          visuel: { type: 'foule', total: 154, allumes: 154 },
        },
        {
          heure: '12 h 47',
          minutes: 767,
          titre: 'Le premier défi part',
          texte:
            'Un collègue en provoque un autre au chrono, cent pépites sur la table. Il y en aura 442 en deux heures. Le téléphone sonne ? Il attendra.',
          visuel: { type: 'photo', src: `${EIF}/defier-un-ami.webp`, alt: 'Une joueuse tient son téléphone, le bouton « Défier un ami » à l’écran', position: '40% 35%' },
        },
        {
          heure: 'Pendant ce temps',
          minutes: 785,
          titre: 'Au Saloon, faites vos jeux',
          texte:
            'La table de casino et ses croupiers, c’est DAUDEY Organisation. Gilet doré, tapis vert, lampes basses : on pose son jeton, on retient son souffle, et les gains filent sur le téléphone.',
          visuel: { type: 'photo', src: `${EIF}/table-de-casino-croupier.webp`, alt: 'Un croupier en gilet doré sert les joueurs autour de la table de casino', position: '60% 60%' },
        },
        {
          heure: 'Et à côté',
          minutes: 800,
          titre: 'Chaque atelier paie en pépites',
          texte:
            'On tente les Dés de la Dernière Chance, on vide les étagères de l’Éboulement, on vise le trou au cornhole. Un animateur en chapeau crédite les pépites depuis son téléphone. Quatre ateliers, 221 passages.',
          visuel: { type: 'photo', src: `${EIF}/animateur-chapeau.webp`, alt: 'Un animateur en chapeau de cow-boy crédite des pépites sur le téléphone d’un joueur', position: '50% 25%' },
        },
        {
          heure: '13 h 32',
          minutes: 812,
          titre: 'Le Juke-box du Saloon',
          texte: 'Entre deux plats, les téléphones ressortent. Dix extraits à reconnaître, 132 joueurs, et personne ne quitte la table.',
          visuel: { type: 'foule', total: 154, allumes: 132 },
        },
        {
          heure: '14 h',
          minutes: 840,
          titre: 'La Sono de la Mine',
          texte: 'Dix titres de plus pour le deuxième blind test. Cette fois, ils sont 141 à répondre.',
          visuel: { type: 'foule', total: 154, allumes: 141 },
        },
        {
          heure: '15 h 12',
          minutes: 912,
          titre: 'Cinq lots mystère aux enchères',
          texte:
            'Personne ne sait ce qu’il y a dedans. Dix minutes, 56 mises, et « La Caisse de la Mine » part à 96 267 pépites.',
          visuel: {
            type: 'photo',
            src: 'https://olmcbqiojczhupspzedo.supabase.co/storage/v1/object/public/vitrine-assets/projets/ruee-eiffage-lots.webp',
            alt: 'Les cinq lots mystère de la vente : coffre, malle, sac, caisse et trésor',
            position: '0% 50%',
          },
        },
        {
          heure: 'Pour finir',
          minutes: 945,
          titre: 'Ils sont dix, puis neuf, puis huit…',
          texte: 'Les dix premiers du classement montent en finale, et c’est un gramme d’or qui se joue. À chaque morceau, le plus lent sort.',
          visuel: { type: 'foule', total: 10, allumes: 10, finale: true },
        },
      ],
    },
    or: {
      titre: 'Un gramme d’or. Un vrai.',
      texte:
        'On ne pouvait pas parler d’or toute la journée et garder les coffres vides. Au bout de la finale, il y avait un gramme d’or fin. Pas une pépite de téléphone : de l’or qu’on tient dans la main.',
      photo: `${EIF}/gramme-d-or.webp`,
      alt: 'Le lingotin d’un gramme d’or fin 999,9 joué en finale',
      lots: [
        { nom: 'Le Coffre du Prospecteur', pepites: 41428 },
        { nom: 'Le Trésor du Filon', pepites: 41878 },
        { nom: 'La Malle du Saloon', pepites: 41328 },
        { nom: 'Le Sac de l’Orpailleur', pepites: 40828 },
        { nom: 'La Caisse de la Mine', pepites: 96267 },
      ],
    },
    clip: {
      titre: 'Ils ont même leur chanson',
      texte: '« Ça monte ! », le clip de la journée, avec leurs chiffres et leurs noms de l’Ouest dedans. Montez le son.',
      youtube: 'xzQ7SeZ6YMk',
      affiche: `${EIF}/clip-affiche.webp`,
      extrait: `${EIF}/clip-extrait.mp4`,
    },
    rapport: {
      titre: 'Et le lendemain, le journal',
      texte:
        'Chacun sous son nom de l’Ouest : qui a mené, combien de fois la première place a changé de mains, quel morceau a piégé la salle : toute la journée tient dans un journal en ligne, à lire sur le téléphone.',
      url: 'https://play.idkom.fr/z/ru1t6',
      image: `${EIF}/journal.webp`,
      bouton: 'Ouvrir le journal',
    },
    photos: [
      { url: `${EIF}/table-de-casino-croupier.webp`, alt: 'La table de casino de DAUDEY Organisation', width: 1086, height: 1448 },
      { url: `${EIF}/animateur-chapeau.webp`, alt: 'Un animateur crédite des pépites à un joueur', width: 1086, height: 1448 },
      { url: `${EIF}/gramme-d-or.webp`, alt: 'Le gramme d’or de la finale', width: 1086, height: 1448 },
      { url: `${EIF}/defier-un-ami.webp`, alt: 'Le jeu sur le téléphone d’une joueuse', width: 1086, height: 960 },
    ],
  },
};
