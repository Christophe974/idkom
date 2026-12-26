// Les idées de la page /cahier. « folie » va de 1 à 5 (les cinq cases du cahier).
// « vrai » : l'idée existe pour de bon sur le site, on y emmène.
export interface Idee {
  texte: string;
  folie: 1 | 2 | 3 | 4 | 5;
  vrai?: { href: string; texte: string };
}

export const IDEES: Idee[] = [
  {
    texte: "Remplacer l'ordre du jour par un blind test. Celui qui trouve le titre a la parole.",
    folie: 3,
    vrai: { href: '/animations/le-blind-test', texte: 'Le blind test, lui, existe vraiment' },
  },
  { texte: "Organiser un pot de départ pour l'imprimante du deuxième étage. Avec discours.", folie: 3 },
  {
    texte: "Faire entrer la direction sur une musique de boxe à l'assemblée générale.",
    folie: 4,
    vrai: { href: '/animation-assemblee-generale', texte: 'Des assemblées générales réveillées, ça existe' },
  },
  { texte: 'Interdire le mot « synergie » pendant toute une journée. Un gage par rechute.', folie: 2 },
  {
    texte: 'Couper la lumière en pleine réunion budget et envoyer un show à la place.',
    folie: 4,
    vrai: { href: '/animations/show-lumiere-pix-tube', texte: 'Le show, on peut. Le budget, non' },
  },
  { texte: 'Remettre une coupe au mail le plus long de l’année. Il sera lu en entier, debout.', folie: 3 },
  {
    texte: 'Offrir à chacun un objet avec sa photo de badge. Oui, celle où il a les yeux fermés.',
    folie: 3,
    vrai: { href: '/animations/le-bar-goodies', texte: 'Les objets avec photo, on les fait sur place' },
  },
  { texte: "Rejouer la photo d'équipe de 1998. Mêmes poses, mêmes cravates.", folie: 3 },
  {
    texte: 'Construire un stand si accueillant que les voisins viennent y manger leur sandwich.',
    folie: 2,
    vrai: { href: '/bematrix', texte: 'Le stand, oui. Le sandwich, à voir' },
  },
  { texte: 'Caler la réunion la plus pénible de l’année le vendredi 13 août.', folie: 4 },
  {
    texte: 'Confier une énigme au service compta et voir qui sort de la salle en premier.',
    folie: 3,
    vrai: { href: '/team-building', texte: 'Des équipes qui jouent ensemble, ça existe' },
  },
  { texte: 'Répondre « on en reparle en janvier » dès le mois de mars.', folie: 2 },
  { texte: 'Applaudir chaque personne qui retrouve la bonne salle de réunion.', folie: 1 },
  { texte: "Finir une réunion à l'heure. Pardon, là on va trop loin.", folie: 5 },
];

export type Verdict = 'oui' | 'non' | 'bof';

export const VERDICTS: { cle: Verdict; bouton: string; reponse: string }[] = [
  { cle: 'oui', bouton: 'oui', reponse: 'Vite, une signature avant la relecture.' },
  { cle: 'non', bouton: 'non', reponse: 'Un non du lundi, ça se retente le jeudi.' },
  { cle: 'bof', bouton: 'on en reparle', reponse: 'Traduction : c’est non, mais avec le sourire.' },
];
