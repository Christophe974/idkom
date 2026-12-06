import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import AmbientBackground from '@/components/AmbientBackground';
import ProjetCard from '@/components/ProjetCard';
import { getHomepageData, getProjetBySlug, type Projet } from '@/lib/api';

// Réalisation « Opération 103 » pour le Crédit Mutuel Belfort Sud (vendredi 4 décembre 2026).
// Page statique : elle passe devant /realisations/[slug] ; la ligne cms_projets du même slug ne sert
// qu'à la liste /realisations, aux cartes ProjetCard et au sitemap.
// Cibles : « team building Belfort », « cohésion d'équipe », « séminaire entreprise », « escape game
// entreprise sur mesure ». Aucun prénom de collaborateur, visages floutés. Les mots secrets du parcours
// (rejouable à Belfort pour d'autres entreprises) ne sont pas donnés : seul le code final, propre au
// client, est cité.

const SLUG = 'operation-103-escape-game-credit-mutuel-belfort-sud';
const PAGE_URL = `https://www.idkom.fr/realisations/${SLUG}`;
const A = 'https://olmcbqiojczhupspzedo.supabase.co/storage/v1/object/public/vitrine-assets/projets/operation-103-credit-mutuel';
const HERO = `${A}/hero.webp`;
const OG = `${A}/og.jpg`;

const TITLE = 'Team building escape game à Belfort pour le Crédit Mutuel';
const DESCRIPTION =
  "18 collaborateurs du Crédit Mutuel Belfort Sud, 4 équipes, 9 épreuves dans le centre de Belfort : un escape game d'entreprise écrit sur mesure, du teaser à la cérémonie, avec le rapport de mission le jour même.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'team building Belfort',
    "cohésion d'équipe",
    'escape game entreprise Belfort',
    'séminaire entreprise Belfort',
    'escape game sur mesure entreprise',
    'animation team building banque',
    'escape game urbain entreprise',
  ],
  alternates: { canonical: PAGE_URL, languages: { fr: PAGE_URL } },
  openGraph: {
    title: 'Opération 103 · le team building du Crédit Mutuel Belfort Sud | iDkom',
    description: "Un pirate, un coffre, 18 agents et un escape game écrit rien que pour eux, dans les rues de Belfort.",
    url: PAGE_URL,
    siteName: 'iDkom',
    locale: 'fr_FR',
    type: 'article',
    images: [{ url: OG, width: 1200, height: 630, alt: 'Opération 103 : le Lion de Belfort et la citadelle en néon ambre' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Opération 103 · le team building du Crédit Mutuel Belfort Sud | iDkom',
    description: "Un pirate, un coffre, 18 agents et un escape game écrit rien que pour eux, dans les rues de Belfort.",
  },
};

export const revalidate = 3600;

// Le concept, le même jeu à Montbéliard, et une autre journée pour le Crédit Mutuel à Belfort.
const PROJECT_SLUGS = [
  'operation-code-wurtemberg-escape-game-montbeliard',
  'ag-credit-mutuel-belfort-centre-kinepolis-saynetes-quiz-bar-a-goodies',
  'revival-90-seminaire-orange-domaine-les-12-ponts',
];

const stats = [
  { value: '18', label: 'collaborateurs' },
  { value: '4', label: 'équipes' },
  { value: '9', label: 'épreuves en ville' },
  { value: '1 h 35', label: 'de jeu en moyenne' },
  { value: '24', label: 'mauvaises réponses' },
  { value: '3', label: 'indices demandés' },
  { value: '15', label: "points d'écart au final" },
  { value: '0', label: 'appli à installer' },
];

const surMesure = [
  {
    big: '1962',
    title: 'Le code du coffre',
    text: "L'année d'ouverture d'une des agences de la caisse. Un chiffre que seuls les anciens avaient en tête, et que les plus jeunes ont découvert ce matin-là.",
  },
  {
    big: 'MC',
    title: 'La plaque du véhicule suspect',
    text: "Une immatriculation corrompue à reconstituer, qui se termine par MC : CM dans un miroir. Personne ne l'a vu venir.",
  },
  {
    big: 'Quiz',
    title: 'Le pare-feu mutualiste',
    text: "Quatre questions sur leur propre banque : produits, chiffres, numéro d'enregistrement. Tout juste du premier coup, sinon on recommence.",
  },
  {
    big: '5',
    title: 'Le leurre',
    text: "Au briefing, un faux hypnotiseur fait « oublier » un chiffre à l'assemblée. Le 5 récolté en route ne sert à rien : il fallait l'écarter.",
  },
  {
    big: 'Vitrine',
    title: 'La dernière épreuve',
    text: "Les réponses s'affichent dans la vitrine d'une agence du réseau. Ils passent devant tous les jours, sans jamais l'avoir lue.",
  },
  {
    big: 'Idées',
    title: 'La boîte à idées du QG',
    text: "Au QG, chaque équipe glisse une idée pour l'agence en 2027, ou une question au directeur. Le mot de passe est à ce prix.",
  },
];

const epreuves = [
  { img: 'epreuve-gardien', title: 'Le gardien du code', text: "Une clé perdue dans l'herbe d'un square, une boîte à cadenas, un mot secret." },
  { img: 'epreuve-plaque', title: 'Cible mobile', text: "Une plaque à moitié effacée, un utilitaire noir à retrouver sur un parking." },
  { img: 'epreuve-passage-secret', title: 'Le passage secret', text: "Une vieille enseigne de 1880, une zone GPS de 5 mètres et un message en Morse, à l'oreille." },
  { img: 'epreuve-qg', title: 'Point zéro', text: "Un QG caché dans un commerce du centre-ville, à retrouver grâce à deux devinettes." },
];

// Frise réelle de la matinée (minutes après 9 h 15) : [épreuve, début, fin, mauvaises réponses]
const course: { team: string; score: number; players: number; color: string; steps: [number, number, number, number][] }[] = [
  { team: 'Les Résistants', score: 900, players: 5, color: '#c58bff', steps: [[3, 1.4, 30.3, 1], [4, 30.3, 33.6, 0], [5, 33.6, 49.4, 0], [6, 49.4, 57.1, 0], [7, 57.1, 74.2, 0], [8, 74.2, 82.3, 0], [9, 82.3, 89.9, 5], [1, 89.9, 94.3, 0], [2, 94.3, 95.1, 0]] },
  { team: 'Team Fatigue', score: 885, players: 4, color: '#5fd8ff', steps: [[7, 3.4, 57.0, 1], [8, 57.0, 60.1, 0], [9, 60.1, 67.2, 2], [1, 67.2, 72.2, 1], [2, 72.2, 73.2, 0], [3, 73.2, 78.0, 0], [4, 78.0, 82.1, 1], [5, 82.1, 96.2, 0], [6, 96.2, 100.5, 0]] },
  { team: 'Les Apprenties Aventurières', score: 895, players: 4, color: '#ffb000', steps: [[5, 20.7, 41.5, 0], [6, 41.5, 44.5, 0], [7, 44.5, 77.1, 0], [8, 77.1, 81.8, 0], [9, 81.8, 87.9, 0], [1, 87.9, 91.5, 0], [2, 91.5, 92.4, 0], [3, 92.4, 111.7, 1], [4, 111.7, 113.6, 0]] },
  { team: 'Les Lions', score: 900, players: 5, color: '#b6f35a', steps: [[1, 24.0, 31.2, 0], [2, 31.2, 32.6, 0], [3, 32.6, 42.3, 0], [4, 42.3, 48.1, 1], [5, 48.1, 68.6, 0], [6, 68.6, 76.7, 0], [7, 76.7, 112.2, 7], [8, 112.2, 115.2, 0], [9, 115.2, 123.2, 4]] },
];
const COURSE_MAX = 125;
const ticks = [
  { m: 15, label: '9 h 30' },
  { m: 45, label: '10 h' },
  { m: 75, label: '10 h 30' },
  { m: 105, label: '11 h' },
];

const selfies = [
  { img: 'selfie-apprenties', team: 'Les Apprenties Aventurières', win: true },
  { img: 'selfie-lions', team: 'Les Lions' },
  { img: 'selfie-resistants', team: 'Les Résistants' },
  { img: 'selfie-fatigue', team: 'Team Fatigue' },
];

const croustillant = [
  { value: '53 min', text: "passées par une équipe sur une seule énigme, la toute première de son parcours." },
  { value: '7', text: "mauvaises réponses d'affilée sur le message en Morse, pour une équipe qui a pourtant fini à égalité en tête." },
  { value: '47 s', text: "pour boucler le quiz photo de la ville : le record de la matinée." },
  { value: '2 sur 4', text: "équipes ont bouclé le parcours sans demander le moindre indice." },
];

const faqs = [
  {
    question: "Un escape game, est-ce vraiment un bon team building pour la cohésion d'équipe ?",
    answer:
      "Oui, à condition que tout le monde joue. Ici, chaque épreuve demande des profils différents : celui qui connaît la ville, celle qui retient les chiffres de la banque, celui qui ose demander à un passant de prendre la photo. Les équipes mélangent les services et les anciennetés, et l'on en reparle à la machine à café pendant des semaines.",
  },
  {
    question: "Combien de temps faut-il pour organiser une animation de ce type ?",
    answer:
      "Comptez six à huit semaines : un rendez-vous pour écrire l'histoire avec vous, le repérage à pied du parcours, la fabrication des accessoires et les tests sur le terrain la semaine d'avant.",
  },
  {
    question: 'Les énigmes peuvent-elles parler de notre entreprise ?',
    answer:
      "C'est tout l'intérêt. Pour le Crédit Mutuel Belfort Sud, le code du coffre, la plaque du véhicule, le quiz et la dernière épreuve parlaient de la caisse. On récupère avec vous les dates, les chiffres et les private jokes qui feront mouche.",
  },
  {
    question: "Pour combien de personnes, et sur quelle durée ?",
    answer:
      "Une matinée pour 18 personnes ici, en quatre équipes de quatre ou cinq. On peut ajouter des équipes et décaler les départs pour un groupe plus grand. La cérémonie et le repas peuvent suivre sur place.",
  },
  {
    question: 'Faut-il installer une application ?',
    answer:
      "Non. Le jeu s'ouvre dans le navigateur du téléphone, en scannant un QR code. Au QG, on suit chaque équipe en direct : énigme en cours, essais ratés, position.",
  },
  {
    question: 'Et ailleurs qu’à Belfort ?',
    answer:
      "Le même principe tourne à Montbéliard depuis 2024 pour la Mairie. On vient repérer le parcours dans votre ville, en Franche-Comté ou ailleurs en France, et on réécrit l'histoire pour elle.",
  },
];

async function getProjects(): Promise<Projet[]> {
  const results = await Promise.all(PROJECT_SLUGS.map((slug) => getProjetBySlug(slug).catch(() => null)));
  return results.filter((p): p is Projet => p !== null);
}

export default async function Operation103CreditMutuelPage() {
  const [data, projets] = await Promise.all([getHomepageData(), getProjects()]);

  return (
    <>
      <AmbientBackground />
      <NavbarServer />

      <main className="relative z-10 min-h-screen">
        {/* Hero */}
        <section className="pt-32 pb-16 px-6">
          <div className="max-w-7xl mx-auto">
            <nav className="flex flex-wrap items-center gap-2 text-sm text-zinc-500 mb-8">
              <Link prefetch={false} href="/" className="hover:text-white transition-colors">Accueil</Link>
              <Icon icon="solar:arrow-right-linear" width={14} />
              <Link prefetch={false} href="/realisations" className="hover:text-white transition-colors">Réalisations</Link>
              <Icon icon="solar:arrow-right-linear" width={14} />
              <span className="text-zinc-300">Opération 103 · Crédit Mutuel Belfort Sud</span>
            </nav>

            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="animate-fade-in-up">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#ffb000]/10 border border-[#ffb000]/25 text-sm text-[#ffb000] mb-6">
                  <Icon icon="solar:shield-keyhole-linear" width={18} />
                  Réalisation · Belfort · décembre 2026
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                  On a piraté une banque.
                  <span className="block gradient-text">Avec son accord.</span>
                  <span className="block mt-4 text-xl md:text-2xl font-semibold text-zinc-300">
                    Opération 103, l&apos;escape game de cohésion d&apos;équipe du Crédit Mutuel Belfort Sud
                  </span>
                </h1>
                <p className="text-lg text-zinc-400 mb-4 max-w-xl leading-relaxed">
                  Un vendredi matin de décembre, 18 collaborateurs de la caisse ont appris qu&apos;un pirate avait
                  verrouillé le coffre de l&apos;agence. Le code qui l&apos;annule était caché en morceaux dans le
                  centre de Belfort. Quatre équipes, neuf épreuves, une cérémonie devant le coffre.
                </p>
                <p className="text-zinc-500 mb-8 max-w-xl leading-relaxed">
                  Rien de ce jeu n&apos;existait avant eux : l&apos;histoire, les énigmes, les accessoires et le
                  rapport de mission ont été écrits et fabriqués pour cette équipe. Voici comment, de A à Z.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Link
                    prefetch={false}
                    href="/contact"
                    className="group px-8 py-4 rounded-full gradient-bg font-medium text-white hover:shadow-lg hover:shadow-[#7928ca]/25 transition-all duration-300 inline-flex items-center"
                  >
                    Organiser le vôtre
                    <Icon icon="solar:arrow-right-linear" className="ml-2 group-hover:translate-x-1 transition-transform" width={20} />
                  </Link>
                  <Link
                    prefetch={false}
                    href="/animations/operation-103"
                    className="px-8 py-4 rounded-full bg-white/5 border border-white/10 font-medium text-white hover:bg-white/10 transition-all duration-300 inline-flex items-center"
                  >
                    <Icon icon="solar:play-circle-linear" className="mr-2" width={20} />
                    Le concept et le teaser
                  </Link>
                </div>
              </div>

              <div className="relative animate-fade-in-up delay-200">
                <div className="aspect-[16/9] rounded-3xl border border-[#ffb000]/30 overflow-hidden relative shadow-2xl shadow-[#ffb000]/10">
                  <Image
                    src={HERO}
                    alt="Opération 103 : le Lion de Belfort et la citadelle en néon ambre, écran d'intrusion du pirate"
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </div>
                <div className="absolute -bottom-6 left-4 sm:-left-6 p-4 rounded-2xl bg-zinc-900/90 backdrop-blur-sm border border-white/10 shadow-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center">
                      <Icon icon="solar:safe-square-linear" className="text-white" width={24} />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white">Code 1962</p>
                      <p className="text-xs text-zinc-500">accès autorisé, virus éradiqué</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Chiffres */}
        <section className="py-14 px-6 border-y border-white/5 bg-zinc-900/30">
          <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-2xl bg-zinc-900/60 border border-white/10 p-5 text-center">
                <p className="text-3xl md:text-4xl font-bold gradient-text">{s.value}</p>
                <p className="mt-1 text-sm text-zinc-400">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Le brief */}
        <section className="py-24 px-6">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Le brief : <span className="gradient-text">sortir de l&apos;agence, et jouer ensemble</span>
            </h2>
            <div className="space-y-4 text-zinc-400 leading-relaxed">
              <p>
                La demande du directeur tenait en une phrase : offrir à son équipe une matinée qu&apos;elle n&apos;oublierait
                pas, dehors, dans sa ville. Une équipe soudée, qui se connaît par cœur : il fallait la surprendre.
              </p>
              <p>
                Notre réponse : un escape game urbain écrit sur mesure, joué sur smartphone dans le centre de Belfort,
                avec un scénario de cyberattaque qui parle à une banque, des énigmes tirées de l&apos;histoire de la
                caisse, et une cérémonie finale qui transforme la matinée en souvenir commun. Le même format que
                celui que la Mairie de Montbéliard rejoue pour ses nouveaux agents, réécrit de zéro pour eux.
              </p>
            </div>
            <div className="mt-10 grid md:grid-cols-3 gap-4">
              {[
                { icon: 'solar:close-circle-linear', color: 'text-rose-400', text: 'Pas un scénario générique sorti d’un catalogue' },
                { icon: 'solar:close-circle-linear', color: 'text-rose-400', text: 'Pas une salle fermée à trente minutes de route' },
                { icon: 'solar:check-circle-linear', color: 'text-emerald-400', text: 'Leur ville, leur métier, leur histoire' },
              ].map((b) => (
                <div key={b.text} className="flex items-start gap-3 rounded-2xl bg-zinc-900/50 border border-white/10 p-5">
                  <Icon icon={b.icon} className={`${b.color} flex-shrink-0 mt-0.5`} width={22} />
                  <span className="text-white">{b.text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Sur mesure */}
        <section className="py-24 px-6 bg-gradient-to-b from-transparent via-[#ffb000]/[0.04] to-transparent">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Chaque énigme <span className="gradient-text">parle d&apos;eux</span>
              </h2>
              <p className="text-zinc-400 max-w-2xl mx-auto">
                C&apos;est ce qui sépare un team building d&apos;une sortie : les joueurs se reconnaissent dans le jeu.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {surMesure.map((c) => (
                <div key={c.title} className="rounded-3xl bg-zinc-900/60 border border-[#ffb000]/20 p-7">
                  <p className="text-5xl font-bold text-[#ffb000] mb-3" style={{ textShadow: '0 0 24px rgba(255,176,0,.35)' }}>{c.big}</p>
                  <h3 className="text-lg font-semibold text-white mb-2">{c.title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{c.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Le parcours */}
        <section className="py-24 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                9 épreuves dans Belfort, <span className="gradient-text">zéro salle fermée</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                Les équipes partent à quelques minutes d&apos;écart, chacune sur une épreuve différente, puis font le
                tour complet. Square, parking, vieilles enseignes, monument, vitrine : le patrimoine du centre-ville
                devient le plateau de jeu. Chaque visuel d&apos;épreuve est traité comme un « fichier piraté ».
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {epreuves.map((e) => (
                <figure key={e.title} className="rounded-3xl overflow-hidden bg-zinc-900/60 border border-white/10">
                  <div className="relative aspect-[4/3]">
                    <Image src={`${A}/${e.img}.webp`} alt={`Opération 103, épreuve « ${e.title} » : visuel ambre du jeu`} fill className="object-cover" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" />
                  </div>
                  <figcaption className="p-5">
                    <p className="font-semibold text-white">{e.title}</p>
                    <p className="text-sm text-zinc-500 mt-1 leading-relaxed">{e.text}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="mt-6 text-sm text-zinc-500">
              Et aussi : un quiz photo de la ville, le quiz mutualiste, un poème obligatoire, un selfie d&apos;équipe et
              un dernier contrôle devant le Monument des Trois Sièges.
            </p>
          </div>
        </section>

        {/* Atelier */}
        <section className="py-24 px-6 bg-zinc-900/30 border-y border-white/5">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Les accessoires sortent <span className="gradient-text">de notre atelier</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed mb-4">
                Dans un escape game en ville, ce qu&apos;on tient dans les mains fait la différence. La boîte à
                cadenas de la première épreuve a été dessinée pour l&apos;opération et imprimée en 3D en PLA noir,
                couvercle orné du Lion et de la citadelle. Le mot secret qu&apos;elle renferme est imprimé lui aussi.
              </p>
              <p className="text-zinc-400 leading-relaxed mb-8">
                Pour l&apos;apéritif, des planches en bambou gravées au laser : le Lion de Belfort et la citadelle en
                premier passage, le logo de la caisse en second. Le souvenir reste sur la table, bien après la partie.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link prefetch={false} href="/atelier" className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all text-sm">
                  <Icon icon="solar:printer-minimalistic-linear" width={18} /> Notre atelier
                </Link>
                <Link prefetch={false} href="/gravure" className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all text-sm">
                  <Icon icon="solar:pen-new-square-linear" width={18} /> La gravure laser
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <figure className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#f4f4f4] border border-white/10">
                  <Image src={`${A}/boite-fermee.webp`} alt="Boîte à cadenas Opération 103 imprimée en 3D en PLA noir, couvercle orné du Lion de Belfort" fill className="object-contain" sizes="(max-width: 1024px) 50vw, 25vw" />
                </figure>
                <figure className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#f4f4f4] border border-white/10">
                  <Image src={`${A}/boite-ouverte.webp`} alt="La boîte à cadenas ouverte, avec son loquet pour cadenas" fill className="object-contain" sizes="(max-width: 1024px) 50vw, 25vw" />
                </figure>
                <figure className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/10">
                  <Image src={`${A}/planche-laser.webp`} alt="Planche apéro en bambou posée dans la machine de gravure laser" fill className="object-cover" sizes="(max-width: 1024px) 50vw, 25vw" />
                </figure>
              </div>
              <figure className="relative rounded-2xl overflow-hidden bg-[#1a140c] border border-white/10 flex items-center justify-center p-4">
                <Image src={`${A}/planche-maquette.webp`} alt="Planche apéro Opération 103 gravée au laser : Lion de Belfort, citadelle, QR code et logo Crédit Mutuel" width={680} height={1480} className="w-full h-auto" sizes="(max-width: 1024px) 50vw, 25vw" />
              </figure>
            </div>
          </div>
        </section>

        {/* QG et frise */}
        <section className="py-24 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl mb-10">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Au QG, <span className="gradient-text">on voit tout en direct</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                Le jeu tourne sur le téléphone de chaque équipe, sans application. Au QG, un écran suit la partie :
                énigme en cours, temps passé, essais ratés, dernière position GPS. Une équipe bloque depuis plus de cinq
                minutes ? Elle s&apos;allume en orange, et un animateur la relance avant qu&apos;elle n&apos;appelle.
                Voici la vraie frise de la matinée.
              </p>
            </div>

            <div className="rounded-3xl bg-[#0b0906] border border-[#ffb000]/25 p-5 md:p-8 overflow-x-auto">
              <div className="min-w-[720px]">
                <div className="relative h-6 ml-[200px] mb-2">
                  {ticks.map((t) => (
                    <span key={t.m} className="absolute -translate-x-1/2 text-xs font-mono text-[#ffb000]/70" style={{ left: `${(t.m / COURSE_MAX) * 100}%` }}>
                      {t.label}
                    </span>
                  ))}
                </div>
                <div className="space-y-4">
                  {course.map((c) => (
                    <div key={c.team} className="flex items-center gap-0">
                      <div className="w-[200px] flex-shrink-0 pr-4">
                        <p className="text-sm font-semibold" style={{ color: c.color }}>{c.team}</p>
                        <p className="text-xs text-zinc-500 font-mono">{c.players} joueurs · {c.score} pts</p>
                      </div>
                      <div className="relative flex-1 h-10 rounded-lg bg-white/[0.03] border border-white/5">
                        {ticks.map((t) => (
                          <span key={t.m} className="absolute top-0 bottom-0 w-px bg-[#ffb000]/10" style={{ left: `${(t.m / COURSE_MAX) * 100}%` }} />
                        ))}
                        {c.steps.map(([n, s, e, a]) => (
                          <div
                            key={n}
                            title={`Épreuve ${n} : ${Math.round(e - s)} min${a ? `, ${a} mauvaise${a > 1 ? 's' : ''} réponse${a > 1 ? 's' : ''}` : ''}`}
                            className="absolute top-1 bottom-1 rounded-md flex items-center justify-center text-[11px] font-bold font-mono text-black/80 overflow-hidden"
                            style={{
                              left: `${(s / COURSE_MAX) * 100}%`,
                              width: `calc(${((e - s) / COURSE_MAX) * 100}% - 2px)`,
                              background: c.color,
                              opacity: n % 2 ? 1 : 0.72,
                              boxShadow: a >= 4 ? '0 0 0 2px #ff4d3d inset' : undefined,
                            }}
                          >
                            {e - s > 3 ? n : ''}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-5 ml-[200px] text-xs text-zinc-500 font-mono">
                  Chaque bloc = une épreuve (son numéro). Cadre rouge = 4 mauvaises réponses ou plus. Départs décalés de 9 h 16 à 9 h 39.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Cérémonie */}
        <section className="py-24 px-6 bg-gradient-to-b from-transparent via-[#7928ca]/5 to-transparent">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                La cérémonie : <span className="gradient-text">le code, les poèmes, les selfies</span>
              </h2>
              <p className="text-zinc-400 max-w-2xl mx-auto">
                Tout le monde se retrouve devant le coffre de l&apos;agence. Le code est tapé devant les autres, puis les
                créations de la matinée passent sur grand écran, jugées à l&apos;applaudimètre en direct.
              </p>
            </div>

            <div className="flex justify-center gap-3 md:gap-5 mb-14">
              {['1', '9', '6', '2'].map((d, i) => (
                <span key={i} className="w-16 h-20 md:w-24 md:h-32 rounded-xl border-4 border-[#ff4d3d] flex items-center justify-center text-5xl md:text-7xl font-bold text-[#ff4d3d]" style={{ textShadow: '0 0 24px rgba(255,77,61,.6)', boxShadow: '0 0 30px rgba(255,77,61,.25)' }}>
                  {d}
                </span>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-10">
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">Épreuve 6 : poésie obligatoire</h3>
                <p className="text-sm text-zinc-500 mb-5">Quatre vers, et le dernier doit rimer avec « Mutuel ». Lus à voix haute.</p>
                <blockquote className="rounded-2xl bg-zinc-900/60 border border-[#ffb000]/40 p-6 mb-4">
                  <p className="font-serif italic text-lg text-zinc-200 leading-relaxed">
                    Au sein du Crédit Mutuel la vie est belle,<br />
                    On y arrive en faisant des rituels,<br />
                    On ouvre des PEL à l&apos;appel,<br />
                    Dans une ambiance fraternelle.
                  </p>
                  <footer className="mt-3 text-sm text-[#ffb000] font-semibold">🏆 Les Lions · Plume d&apos;or, 78,2 à l&apos;applaudimètre</footer>
                </blockquote>
                <blockquote className="rounded-2xl bg-zinc-900/60 border border-white/10 p-6">
                  <p className="font-serif italic text-lg text-zinc-200 leading-relaxed">
                    Au Crédit Mutuel, on vient pour faire fortune,<br />
                    Même si notre compte fait parfois la tête à la lune,<br />
                    On rêve de millions, de vacances et de soleil,<br />
                    Mais on finit toujours par demander un prêt au Crédit Mutuel.
                  </p>
                  <footer className="mt-3 text-sm text-zinc-500">Team Fatigue · mention lucidité</footer>
                </blockquote>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">Épreuve 8 : autoportrait sous surveillance</h3>
                <p className="text-sm text-zinc-500 mb-5">Toute l&apos;équipe et le mot entier #MOISGIVRÉ dans le cadre. Visages floutés ici : secret bancaire oblige.</p>
                <div className="space-y-3">
                  {selfies.map((s) => (
                    <figure key={s.img} className={`relative aspect-[1600/348] rounded-xl overflow-hidden border ${s.win ? 'border-[#ffb000] shadow-lg shadow-[#ffb000]/20' : 'border-white/10'}`}>
                      <Image src={`${A}/${s.img}.webp`} alt={`Selfie d'équipe des ${s.team} devant les lettres #MOISGIVRÉ à Belfort, visages floutés`} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
                      <figcaption className="absolute left-0 bottom-0 px-3 py-1.5 text-xs font-mono uppercase tracking-wider bg-black/75 text-[#ffb000]">
                        {s.team}{s.win ? ' · 🏆 meilleur cliché' : ''}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
              {[...course].sort((a, b) => b.score - a.score).map((c) => (
                <div key={c.team} className="rounded-2xl bg-zinc-900/60 border border-white/10 p-4 text-center">
                  <p className="text-3xl font-bold" style={{ color: c.color }}>{c.score}</p>
                  <p className="text-xs text-zinc-400 mt-1">{c.team}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-center text-zinc-400">
              <strong className="text-white">15 points</strong> entre la première et la dernière équipe : ça s&apos;est joué à l&apos;applaudimètre.
            </p>
          </div>
        </section>

        {/* Concours de logo */}
        <section className="py-24 px-6 border-y border-white/5 bg-zinc-900/30">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Bonus : un concours de logo, <span className="gradient-text">voté en direct</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                Trois croquis griffonnés sur papier quadrillé pendant la matinée. On les a scannés, nettoyés et passés au
                néon ambre de l&apos;opération, puis soumis au vote anonyme sur les téléphones, auteurs gardés secrets.
                Le gagnant a été révélé sur grand écran, compte à rebours compris.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-4 md:gap-6">
              {['a', 'b', 'c'].map((l) => (
                <figure key={l} className="rounded-3xl bg-[#0b0906] border border-[#ffb000]/30 p-4 md:p-8 flex flex-col items-center">
                  <span className="text-3xl md:text-5xl font-bold text-[#ffb000] mb-4">{l.toUpperCase()}</span>
                  <div className="relative w-full aspect-square">
                    <Image src={`${A}/logo-${l}.webp`} alt={`Proposition de logo ${l.toUpperCase()} dessinée à la main par un collaborateur, nettoyée en néon ambre`} fill className="object-contain" sizes="33vw" />
                  </div>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Rapport */}
        <section className="py-24 px-6">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-[380px_1fr] gap-12 items-center">
            <div className="mx-auto w-[300px] md:w-[340px] rounded-[3rem] border-[10px] border-zinc-800 overflow-hidden shadow-2xl shadow-[#ffb000]/15 relative">
              <Image src={`${A}/rapport-mobile.webp`} alt="Le rapport de mission Opération 103 sur un téléphone : le Lion, le code 1962 et le terminal du pirate" width={720} height={1350} className="w-full h-auto" />
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Le jour même, <span className="gradient-text">le rapport de mission déclassifié</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed mb-8">
                Une page web ouverte d&apos;un QR code à la fin de la cérémonie : la course de chaque équipe minute par
                minute, les dossiers croustillants, le mur des petites hontes, les poèmes, les selfies et le vote du
                logo.
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                {croustillant.map((c) => (
                  <div key={c.value + c.text} className="rounded-2xl bg-zinc-900/60 border border-white/10 p-5">
                    <p className="text-3xl font-bold text-[#ffb000]">{c.value}</p>
                    <p className="text-sm text-zinc-400 mt-1 leading-relaxed">{c.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* De A à Z */}
        <section className="py-24 px-6 bg-gradient-to-b from-transparent via-[#ff2d55]/5 to-transparent">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-10 text-center">
              Un team building sur mesure, <span className="gradient-text">de A à Z</span>
            </h2>
            <ol className="grid md:grid-cols-2 gap-4">
              {[
                'Un scénario écrit pour votre équipe, avec votre culture et vos private jokes',
                'Des épreuves dans votre ville, repérées à pied',
                'Un teaser vidéo envoyé quelques jours avant',
                'Le jeu sur smartphone, sans application à installer',
                'Des accessoires fabriqués à l’atelier : impression 3D, gravure laser, visuels',
                'Deux animateurs sur le terrain et un QG qui suit la partie en direct',
                'Une cérémonie : code final, poèmes, selfies, applaudimètre',
                'Le rapport de mission et les votes, le jour même',
                'Des souvenirs gravés aux couleurs de l’opération',
              ].map((t, i) => (
                <li key={t} className="flex items-center gap-4 rounded-2xl bg-zinc-900/50 border border-white/10 p-4">
                  <span className="text-2xl font-bold gradient-text w-10 text-center flex-shrink-0">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-zinc-200">{t}</span>
                </li>
              ))}
            </ol>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Link prefetch={false} href="/team-building" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all">
                Nos team buildings <Icon icon="solar:arrow-right-linear" width={18} />
              </Link>
              <Link prefetch={false} href="/seminaire-soiree-entreprise" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all">
                Séminaires et soirées d&apos;entreprise <Icon icon="solar:arrow-right-linear" width={18} />
              </Link>
              <Link prefetch={false} href="/animations-evenementielles/belfort" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all">
                Animations à Belfort <Icon icon="solar:arrow-right-linear" width={18} />
              </Link>
            </div>
          </div>
        </section>

        {/* Autres réalisations */}
        {projets.length > 0 && (
          <section className="py-24 px-6 bg-zinc-900/30">
            <div className="max-w-7xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-12">
                D&apos;autres journées <span className="gradient-text">d&apos;équipe</span>
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projets.map((projet, index) => (
                  <ProjetCard key={projet.slug} projet={projet} index={index} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* FAQ */}
        <section className="py-24 px-6">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-12 text-center">
              Questions <span className="gradient-text">fréquentes</span>
            </h2>
            <div className="space-y-4">
              {faqs.map((faq) => (
                <details key={faq.question} className="group rounded-2xl bg-zinc-900/50 border border-white/10 overflow-hidden">
                  <summary className="flex items-center justify-between cursor-pointer p-6 text-white font-medium hover:bg-white/5 transition-colors">
                    <span className="pr-4">{faq.question}</span>
                    <Icon icon="solar:alt-arrow-down-linear" className="flex-shrink-0 transition-transform duration-300 group-open:rotate-180 text-zinc-500" width={20} />
                  </summary>
                  <div className="px-6 pb-6 text-zinc-400 leading-relaxed">{faq.answer}</div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24 px-6 border-t border-white/5">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Votre équipe est <span className="gradient-text">la prochaine cible</span>
            </h2>
            <p className="text-zinc-400 mb-8 max-w-2xl mx-auto">
              Séminaire, journée de cohésion, fête de fin d&apos;année : dites-nous combien vous serez, où et quand. On
              revient avec une histoire et un prix.
            </p>
            <p className="text-sm text-zinc-500 mb-8">Merci au Crédit Mutuel Belfort Sud pour sa confiance. Et pour les poèmes.</p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link prefetch={false} href="/contact" className="group px-10 py-5 rounded-full gradient-bg font-semibold text-lg text-white hover:shadow-xl hover:shadow-[#7928ca]/30 transition-all duration-300 inline-flex items-center">
                Lancer votre opération
                <Icon icon="solar:arrow-right-linear" className="ml-3 group-hover:translate-x-2 transition-transform" width={24} />
              </Link>
              <Link prefetch={false} href="/rendez-vous" className="px-10 py-5 rounded-full bg-white/5 border border-white/10 font-semibold text-lg text-white hover:bg-white/10 transition-all duration-300 inline-flex items-center">
                <Icon icon="solar:calendar-linear" className="mr-3" width={24} />
                Réserver un créneau
              </Link>
            </div>
          </div>
        </section>
      </main>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'iDkom', item: 'https://www.idkom.fr' },
              { '@type': 'ListItem', position: 2, name: 'Réalisations', item: 'https://www.idkom.fr/realisations' },
              { '@type': 'ListItem', position: 3, name: 'Opération 103 · Crédit Mutuel Belfort Sud', item: PAGE_URL },
            ],
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: TITLE,
            description: DESCRIPTION,
            image: [HERO, OG],
            datePublished: '2026-12-06',
            dateModified: '2026-12-06',
            mainEntityOfPage: PAGE_URL,
            author: { '@id': 'https://www.idkom.fr/#localbusiness' },
            publisher: { '@id': 'https://www.idkom.fr/#localbusiness' },
            about: {
              '@type': 'Event',
              name: 'Opération 103, escape game de cohésion d’équipe',
              startDate: '2026-12-04T09:15:00+01:00',
              endDate: '2026-12-04T12:15:00+01:00',
              eventStatus: 'https://schema.org/EventScheduled',
              eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
              location: { '@type': 'Place', name: 'Centre-ville de Belfort', address: { '@type': 'PostalAddress', addressLocality: 'Belfort', postalCode: '90000', addressCountry: 'FR' } },
              organizer: { '@id': 'https://www.idkom.fr/#localbusiness' },
            },
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: { '@type': 'Answer', text: faq.answer },
            })),
          }),
        }}
      />

      <FooterServer site={data.site} social={data.social} />
    </>
  );
}
