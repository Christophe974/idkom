import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import CTASection from '@/components/CTASection';
import ProjetCard from '@/components/ProjetCard';
import DonneesStructurees from '@/components/DonneesStructurees';
import { getHomepageData, getProjetBySlug, type Projet } from '@/lib/api';
import { filAriane } from '@/lib/seo';
import { insecable } from '@/lib/typo';

// Page « assemblée générale » (25 déc. 2026), avant la saison des AG de caisses (mars à mai).
// Les chiffres viennent des deux AG publiées dans les réalisations. Dans le texte, on ne nomme
// ni caisse ni lieu (consigne de Christophe pour les propositions) : les cartes du bas suffisent.
// Le quiz ne passe jamais en premier : une caisse sait en faire un seule. Aucun prix affiché
// tant que Christophe ne les a pas validés.

const CHEMIN = '/animation-assemblee-generale';
const PAGE_URL = `https://www.idkom.fr${CHEMIN}`;
const IMAGES = '/images/assemblee-generale';
const ALT_ENTETE = 'Illustration : pendant une assemblée générale, trois sociétaires apparaissent sur le grand écran';
const TITRE = "Animation d'assemblée générale : film, quiz et cocktail";
const DESCRIPTION =
  "Vos sociétaires filmés à l'arrivée, un quiz joué par votre équipe, un souvenir au cocktail : iDkom anime votre assemblée générale, partout en France.";

export const metadata: Metadata = {
  title: TITRE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL, languages: { fr: PAGE_URL } },
  openGraph: {
    title: TITRE,
    description: DESCRIPTION,
    url: PAGE_URL,
    siteName: 'iDkom',
    locale: 'fr_FR',
    type: 'website',
    images: [{ url: `https://www.idkom.fr${IMAGES}/la-salle-se-reconnait.webp`, width: 1600, height: 1067, alt: ALT_ENTETE }],
  },
};

export const revalidate = 3600;

const PROJETS = [
  'ag-credit-mutuel-belfort-centre-kinepolis-saynetes-quiz-bar-a-goodies',
  'ag-credit-mutuel-audincourt-quiz-antifraude-live',
];

const moments = [
  {
    titre: 'Ils se voient à l’écran avant même de s’asseoir',
    textes: [
      'Sur le parking, une caméra, un micro et une question un peu décalée, jamais sur la banque. Les gens rient, hésitent, répondent. On garde les meilleures réponses.',
      'Une demi-heure plus tard, la salle s’installe et le film démarre. Chacun cherche son voisin à l’image, et le directeur peut leur répondre depuis la scène.',
    ],
    image: 'accueil-parking',
    alt: 'Illustration : un couple de sociétaires interviewé sur le parking avant l’assemblée générale',
  },
  {
    titre: 'La bonne réponse, c’est votre équipe qui la joue',
    textes: [
      'La question s’affiche, la salle répond sur son téléphone. Puis la réponse arrive en film : une saynète d’une minute, jouée par les conseillers que tout le monde connaît derrière le comptoir.',
      'Un faux appel, un client qui hésite, le bon réflexe. La salle rit, et retient. On écrit les scènes avec vous et on les tourne avant le jour J.',
    ],
    image: 'quiz-saynete',
    alt: 'Illustration : la salle répond sur téléphone pendant que deux conseillers jouent la réponse à l’écran',
  },
  {
    titre: 'Le film de ceux que vous soutenez',
    textes: [
      'Le président du club de foot sur son banc, la bénévole qui ouvre le local à sept heures. Deux minutes d’images disent mieux qu’une ligne du rapport où va l’argent de la caisse.',
      'Le même film sert ensuite en agence et sur vos réseaux. Il peut aussi raconter un anniversaire : trente, cinquante ou soixante ans de vie locale.',
    ],
    image: 'film-de-la-caisse',
    alt: 'Illustration : le président d’un club de foot filmé au bord du terrain',
  },
  {
    titre: 'Un souvenir à leur nom, fait pendant le cocktail',
    textes: [
      'Au bar à goodies, on pose pour la photo, on choisit son objet, et le badge ou le magnet sort dans la minute. À l’atelier gravure, c’est le prénom qui apparaît dans le bois.',
      'Pendant ce temps, on parle à son conseiller, un verre à la main. Et l’objet finit sur le frigo ou au trousseau.',
    ],
    image: 'atelier-cocktail',
    alt: 'Illustration : un prénom gravé sur un porte-clé en bois pendant le cocktail',
  },
];

const deroule = [
  { heure: '18 h', titre: 'Sur le parking', texte: 'Les premiers arrivent, la caméra tourne.' },
  { heure: '18 h 30', titre: 'Dans le hall', texte: 'Émargement, photo, premier badge.' },
  { heure: '19 h', titre: 'La salle s’installe', texte: 'Le film d’accueil passe à l’écran.' },
  { heure: '19 h 10', titre: 'Votre assemblée', texte: 'Rapports, comptes, votes. On tient le son, les micros et les images.' },
  { heure: '19 h 50', titre: 'Le quiz', texte: 'Cinq questions, cinq saynètes, un quart d’heure.' },
  { heure: '20 h 10', titre: 'Le cocktail', texte: 'Bar à goodies, gravure, et les conversations qui durent.' },
];

const pratique = [
  { nom: 'Combien de personnes', valeur: 'De 50 à plusieurs centaines' },
  { nom: 'Durée du quiz', valeur: '10 à 15 minutes pour quatre ou cinq questions' },
  { nom: 'Sur les téléphones', valeur: 'Un QR code à scanner, rien à installer' },
  { nom: 'Ce qu’on apporte', valeur: 'Son, micros sans fil, écran, lumière, caméra et technicien' },
  { nom: 'Ce qu’il nous faut', valeur: 'Une prise électrique et la salle deux heures avant' },
  { nom: 'Quand nous appeler', valeur: 'Trois à six semaines avant, plus tôt s’il y a des saynètes à tourner' },
  { nom: 'Où', valeur: 'Montbéliard, Belfort, Besançon, Mulhouse et partout en France' },
];

const faqs = [
  {
    question: 'Comment animer une assemblée générale sans rallonger la soirée ?',
    answer:
      "En occupant les moments qui existent déjà : l'arrivée, l'installation dans la salle et le cocktail. Pendant la séance, seul le quiz prend du temps, dix à quinze minutes. Votre ordre du jour ne bouge pas.",
  },
  {
    question: 'Le quiz remplace-t-il le vote des résolutions ?',
    answer:
      "Non. Le quiz est un jeu, placé entre deux points de l'ordre du jour. Le vote des résolutions reste celui que prévoient vos statuts, et on ne mélange jamais les deux.",
  },
  {
    question: 'Et les sociétaires qui n’ont pas de smartphone ?',
    answer:
      "Ils jouent avec leur voisin, ou répondent à voix haute. En mars 2026, dans une caisse bancaire de Franche-Comté, 113 personnes sur 130 ont répondu depuis leur téléphone, soit 87 % de la salle.",
  },
  {
    question: 'Nos conseillers doivent-ils savoir jouer la comédie ?',
    answer:
      "Non. Ce sont des scènes courtes, écrites avec eux, tirées de ce qu'ils vivent à l'agence. Au printemps 2026, douze conseillers sont passés devant la caméra par petits groupes, en deux matinées. Deux prises, quelques rires, et c'était dans la boîte.",
  },
  {
    question: 'De quoi peut parler le quiz ?',
    answer:
      "De ce que vous voulez faire passer : la fraude bancaire, la sécurité des données, les projets financés dans la commune, l'histoire de la caisse. On écrit les questions avec vous, et vous les validez avant le jour J.",
  },
  {
    question: 'Combien coûte l’animation d’une assemblée générale ?',
    answer:
      "Chaque moment a son prix : vous prenez le film d'accueil seul, le quiz seul ou la soirée entière. Un appel de dix minutes suffit pour vous envoyer un déroulé et un chiffre.",
  },
  {
    question: 'Travaillez-vous seulement pour les banques ?',
    answer:
      "Les caisses bancaires sont celles que nous connaissons le mieux. Une mutuelle, une coopérative ou une association a le même besoin : réunir ses membres une fois l'an, et leur donner envie de revenir.",
  },
];

const PRESENTS = 130;
const JOUEURS = 113;
const TEINTES = ['#ff7a59', '#f2a900', '#fff1dc', '#8fd3b6'];

/** La vraie salle de mars 2026 : un point par personne, allumé s'il a joué. */
function Salle() {
  return (
    <div role="img" aria-label={`${JOUEURS} points allumés sur ${PRESENTS}`} className="grid gap-1.5 md:gap-2" style={{ gridTemplateColumns: 'repeat(13, 1fr)' }}>
      {Array.from({ length: PRESENTS }, (_, i) => (
        <span
          key={i}
          className="aspect-square rounded-full"
          // Ceux qui n'ont pas joué sont semés dans la salle, pas alignés à la fin.
          style={(i * 67) % PRESENTS < JOUEURS ? { background: TEINTES[(i * 3 + Math.floor(i / 13)) % 4] } : { border: '2px solid rgba(255,241,220,.35)' }}
        />
      ))}
    </div>
  );
}

export default async function AssembleeGeneralePage() {
  const [data, trouves] = await Promise.all([
    getHomepageData(),
    Promise.all(PROJETS.map((slug) => getProjetBySlug(slug).catch(() => null))),
  ]);
  const projets = trouves.filter((p): p is Projet => p !== null);

  return (
    <>
      <NavbarServer />

      <main className="relative z-10">
        <section className="s-nuit px-6 pt-32 pb-20 md:pb-28">
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
            <div>
              <h1 className="text-4xl font-bold leading-[1.04] text-encre md:text-5xl xl:text-6xl">
                Animation d&apos;assemblée générale&nbsp;: <span className="titre-couleur">ce soir, la salle se reconnaît</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed md:text-xl">
                Vous ne réunissez pas des actionnaires, mais des voisins&nbsp;: la boulangère, l&apos;agriculteur, le président du club.
                On les filme à leur arrivée, on les fait jouer avec votre équipe, et chacun repart avec un souvenir à son nom.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link prefetch={false} href="/contact" className="bouton inline-flex items-center rounded-full px-8 py-4 font-medium">
                  Parler de mon assemblée
                </Link>
                <Link prefetch={false} href="#deroule" className="bouton-2 inline-flex items-center rounded-full px-8 py-4 font-medium">
                  Voir le déroulé
                </Link>
              </div>
            </div>
            <div className="piece relative aspect-[3/2] rotate-2 overflow-hidden rounded-3xl">
              <Image src={`${IMAGES}/la-salle-se-reconnait.webp`} alt={ALT_ENTETE} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            </div>
          </div>
        </section>

        <section className="s-creme px-6 py-20 md:py-28">
          <div className="mx-auto max-w-7xl">
            <h2 className="max-w-3xl text-4xl font-bold leading-[1.06] text-encre md:text-5xl">Quatre moments, à prendre ensemble ou séparément</h2>
            <div className="mt-14 space-y-16 md:space-y-24">
              {moments.map((m, i) => (
                <div key={m.image} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
                  <div className={`piece relative aspect-[3/2] overflow-hidden rounded-3xl ${i % 2 ? 'lg:order-2' : ''}`}>
                    <Image src={`${IMAGES}/${m.image}.webp`} alt={m.alt} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold leading-tight text-encre md:text-4xl">{insecable(m.titre)}</h3>
                    {m.textes.map((t) => (
                      <p key={t} className="mt-5 max-w-xl text-lg leading-relaxed">{t}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="s-nuit px-6 py-20 md:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <h2 className="text-4xl font-bold leading-[1.06] text-encre md:text-5xl">113 sociétaires sur 130 ont joué</h2>
              <p className="mt-6 max-w-xl text-lg leading-relaxed">
                Mars 2026, l&apos;assemblée d&apos;une caisse bancaire en Franche-Comté. Quatre questions sur la fraude, trente secondes pour répondre.
                Chaque point est une personne dans la salle&nbsp;: 87&nbsp;% ont sorti leur téléphone.
              </p>
              <p className="mt-5 max-w-xl text-lg leading-relaxed">
                Un mois plus tard, dans une autre caisse, douze conseillers jouaient les réponses à l&apos;écran, et 250 badges partaient dans les poches.
              </p>
            </div>
            <Salle />
          </div>
        </section>

        <section id="deroule" className="s-blanc scroll-mt-16 px-6 py-20 md:py-28">
          <div className="mx-auto max-w-7xl">
            <h2 className="text-4xl font-bold leading-[1.06] text-encre md:text-5xl">Une soirée d&apos;assemblée, heure par heure</h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed">Un exemple avec les quatre moments. Le vôtre suit votre ordre du jour.</p>
            <ol className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {deroule.map((d) => (
                <li key={d.heure} className="border-t-[3px] border-tomate pt-5">
                  <p className="titre text-3xl font-bold text-encre">{insecable(d.heure)}</p>
                  <h3 className="mt-3 text-xl font-bold text-encre">{d.titre}</h3>
                  <p className="mt-2 leading-relaxed">{d.texte}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="s-vert px-6 py-20 md:py-28">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <h2 className="text-4xl font-bold leading-[1.06] text-encre md:text-5xl">En pratique</h2>
            <dl>
              {pratique.map((p) => (
                <div key={p.nom} className="grid gap-1 border-b border-trait py-5 sm:grid-cols-[14rem_1fr] sm:gap-6">
                  <dt>{p.nom}</dt>
                  <dd className="text-lg font-semibold leading-snug text-encre">{insecable(p.valeur)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {projets.length > 0 && (
          <section className="s-creme px-6 py-20 md:py-28">
            <div className="mx-auto max-w-7xl">
              <h2 className="text-4xl font-bold leading-[1.06] text-encre md:text-5xl">Deux assemblées à lire en entier</h2>
              <div className="mt-12 grid gap-6 md:grid-cols-2">
                {projets.map((projet, index) => (
                  <ProjetCard key={projet.slug} projet={projet} index={index} />
                ))}
              </div>
              <p className="mt-12 max-w-3xl text-lg leading-relaxed">
                Une convention ou une soirée le même jour&nbsp;? Voyez l&apos;
                <Link prefetch={false} href="/seminaire-soiree-entreprise" className="font-semibold text-encre underline decoration-tomate decoration-2 underline-offset-4">animation de séminaire et de soirée d&apos;entreprise</Link>
                , le <Link prefetch={false} href="/animations/le-bar-goodies" className="font-semibold text-encre underline decoration-tomate decoration-2 underline-offset-4">bar à goodies</Link>
                {' '}ou <Link prefetch={false} href="/animations/pulse" className="font-semibold text-encre underline decoration-tomate decoration-2 underline-offset-4">PULSE</Link>, le jeu qui fait répondre la salle.
              </p>
            </div>
          </section>
        )}

        <section className="s-blanc px-6 py-20 md:py-28">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <h2 className="text-4xl font-bold leading-[1.06] text-encre md:text-5xl">Vos questions avant l&apos;assemblée</h2>
            <div className="space-y-3">
              {faqs.map((f, i) => (
                <details key={f.question} open={i === 0} className="group carte rounded-3xl">
                  <summary className="titre flex cursor-pointer list-none items-center justify-between gap-5 px-6 py-5 text-xl font-bold leading-snug text-encre [&::-webkit-details-marker]:hidden">
                    {insecable(f.question)}
                    <span aria-hidden="true" className="text-3xl leading-none transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="px-6 pb-6 leading-relaxed">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <CTASection phone={data.site.phone} />
      </main>

      <DonneesStructurees
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            filAriane([{ nom: "Animation d'assemblée générale", path: CHEMIN }]),
            {
              '@type': 'Service',
              name: "Animation d'assemblée générale",
              serviceType: "Animation d'assemblée générale",
              description: DESCRIPTION,
              url: PAGE_URL,
              provider: { '@id': 'https://www.idkom.fr/#localbusiness' },
              audience: { '@type': 'Audience', audienceType: 'Caisses bancaires, mutuelles, coopératives et associations' },
              areaServed: [
                { '@type': 'Country', name: 'France' },
                ...['Montbéliard', 'Belfort', 'Besançon', 'Mulhouse'].map((name) => ({ '@type': 'City', name })),
              ],
            },
            {
              '@type': 'FAQPage',
              mainEntity: faqs.map((f) => ({
                '@type': 'Question',
                name: f.question,
                acceptedAnswer: { '@type': 'Answer', text: f.answer },
              })),
            },
          ],
        }}
      />

      <FooterServer site={data.site} social={data.social} />
    </>
  );
}
