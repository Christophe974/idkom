import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import AmbientBackground from '@/components/AmbientBackground';
import ProjetCard from '@/components/ProjetCard';
import TubesCanvas, { type Effet } from '@/components/pix-tube/TubesCanvas';
import BlindTestDemo from '@/components/blind-test/BlindTestDemo';
import TableauAnnonces from '@/components/quiz-party/TableauAnnonces';
import { getHomepageData, getProjetBySlug, type Projet } from '@/lib/api';

// Page « Le Blind Test » (déc. 2026), demandée par Christophe : nos avantages face à Kahoot,
// le clip en direct, les tubes et les lyres reliés au jeu, l'appel des tables comme à la gare.
// Route statique : elle passe devant /animations/[slug] (la ligne cms_animations « le-blind-test »
// ne sert plus qu'à la liste /animations et au sitemap).
// Kahoot : un seul fait comparatif, sourcé sur sa propre page d'aide (lue le 6 déc. 2026) :
// la lecture des vidéos YouTube n'y est plus prise en charge. Le reste décrit ce que NOUS faisons,
// sans rien affirmer sur ce que Kahoot ne ferait pas. Ton respectueux : c'est un bon outil.
// Chiffres : soirée du 3 déc. 2026 à la Cité du Train (base PULSE). Aucun invité ni entreprise nommés.

const PAGE_URL = 'https://www.idkom.fr/animations/le-blind-test';
const PROJETS = 'https://olmcbqiojczhupspzedo.supabase.co/storage/v1/object/public/vitrine-assets/projets';
const VILLES = 'https://olmcbqiojczhupspzedo.supabase.co/storage/v1/object/public/vitrine-assets/villes';
const QP = '/quiz-party-cite-du-train';
const HERO_IMAGE = `${PROJETS}/blind-test-grand-place-podium-ecran-geant.webp`;
const KAHOOT_SOURCE = 'https://support.kahoot.com/hc/fr/articles/42386751448595';
const REALISATION = '/realisations/quiz-party-noel-cite-du-train-mulhouse';

export const metadata: Metadata = {
  title: "Blind test d'entreprise : le clip en grand, la lumière qui suit",
  description:
    "Un blind test qui devient un show : chacun joue sur son téléphone, le clip passe sur l'écran géant, douze tubes et deux lyres réagissent à chaque réponse. Jusqu'à 300 joueurs, animé par notre équipe.",
  keywords: [
    'blind test entreprise',
    'blind test soirée entreprise',
    'animation blind test séminaire',
    'blind test géant',
    'quiz musical entreprise',
    'alternative Kahoot soirée entreprise',
    'blind test Mulhouse Belfort Montbéliard',
  ],
  alternates: { canonical: PAGE_URL, languages: { fr: PAGE_URL } },
  openGraph: {
    title: 'Le Blind Test · trois notes, et toute la salle se lève | iDkom',
    description: "Le clip sur l'écran géant, la lumière qui compte les secondes, les tables appelées comme à la gare. Un blind test, mais en show.",
    url: PAGE_URL,
    siteName: 'iDkom',
    locale: 'fr_FR',
    type: 'website',
    images: [{ url: HERO_IMAGE, width: 1600, height: 900, alt: "Podium d'un blind test iDkom sur écran géant" }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Le Blind Test · trois notes, et toute la salle se lève | iDkom',
    description: "Le clip sur l'écran géant, la lumière qui compte les secondes, les tables appelées comme à la gare.",
  },
};

export const revalidate = 3600;

const PROJECT_SLUGS = [
  'quiz-party-noel-cite-du-train-mulhouse',
  'blind-test-geant-grand-place-grenoble-oz-marketing',
  'revival-90-seminaire-orange-domaine-les-12-ponts',
];

const chiffres = [
  { value: '299', label: 'inscrits en une soirée' },
  { value: '228', label: 'téléphones en jeu au même instant' },
  { value: '12 + 2', label: 'tubes et lyres reliés au jeu' },
  { value: '0', label: 'appli à installer' },
];

const enPlus = [
  {
    icon: 'solar:users-group-rounded-linear',
    title: 'Une équipe dans la salle',
    text: 'On arrive avec le matériel, on installe, on lance, on suit. L’animateur pilote tout depuis son téléphone, au milieu des tables, jamais caché derrière un ordinateur.',
  },
  {
    icon: 'solar:lightbulb-bolt-linear',
    title: 'La lumière joue avec vous',
    text: 'Douze tubes sans fil et deux lyres reçoivent chaque instant du jeu : les secondes qui filent, le noir, la bonne réponse, le podium.',
  },
  {
    icon: 'solar:pen-new-square-linear',
    title: 'Un blind test écrit pour vous',
    text: 'Vos années, vos refrains, des questions sur votre maison glissées entre deux tubes. Chaque extrait est calé à l’oreille sur le passage que tout le monde connaît.',
  },
  {
    icon: 'solar:mask-happly-linear',
    title: 'Des personnages à votre image',
    text: 'À l’inscription, chacun choisit le sien. Pour une soirée dans un musée du train : le Machiniste, l’Aiguilleuse, la Voyageuse en retard, le Père Noël du rail.',
  },
  {
    icon: 'solar:crown-linear',
    title: 'Des capitaines, des tables, une finale',
    text: 'Une manche où seul le capitaine de table répond pendant que les autres soufflent, une manche chacun pour soi, puis les dix meilleurs en finale.',
  },
  {
    icon: 'solar:microphone-3-linear',
    title: 'Une voix, un carillon, un décor',
    text: 'Les tables appelées comme à la gare, un film qui défile sur l’écran quand il ne se passe rien, une annonce pour lancer chaque manche.',
  },
  {
    icon: 'solar:chart-2-linear',
    title: 'Le rapport du lendemain',
    text: 'Qui a joué, quel refrain a mis tout le monde d’accord, l’écart au sommet. Vous le recevez le lendemain matin, prêt à partager.',
  },
  {
    icon: 'solar:link-round-angle-linear',
    title: 'Un morceau d’une soirée entière',
    text: 'Le même jeu relie le teaser vidéo envoyé avant, l’inscription, les défis d’équipe et la vente aux enchères de clôture.',
    href: '/animations/pulse',
    cta: 'Voir PULSE',
  },
];

const lumiere: { effet: Effet; title: string; text: string }[] = [
  { effet: 'respiration', title: 'Quelqu’un s’inscrit', text: 'La salle respire un peu plus fort à chaque nouveau joueur. On voit l’équipage se former.' },
  { effet: 'rebours', title: 'L’extrait passe', text: 'Les tubes se vident comme une jauge. Dans les dernières secondes, ils s’affolent.' },
  { effet: 'revelation', title: 'La réponse tombe', text: 'Un noir, des éclairs, puis le clip sur l’écran et la lumière qui explose.' },
  { effet: 'fete', title: 'Le podium', text: 'Vos couleurs tournent autour de la salle pendant que les trois premiers montent.' },
];

const parcours = [
  {
    step: 'Avant',
    title: 'On écrit votre soirée',
    text: 'Le thème, les extraits, les questions, les personnages, les textes de la voix. Vous relisez tout dans un dossier en ligne, réponses comprises.',
  },
  {
    step: 'En arrivant',
    title: 'Un code à scanner, un prénom',
    text: 'Un QR code par table : chacun scanne, donne son prénom, choisit son personnage. Il est déjà rangé à la bonne table, sans rien installer.',
  },
  {
    step: 'Pendant',
    title: 'Deux manches et une finale',
    text: 'Plus on répond vite, plus on marque. Le classement bouge à chaque titre sur l’écran géant, la lumière suit, la salle chante.',
  },
  {
    step: 'Le lendemain',
    title: 'Le rapport de soirée',
    text: 'Les chiffres de la partie, les moments forts, le podium. De quoi raconter la soirée à ceux qui n’y étaient pas.',
  },
];

const faqs = [
  {
    question: 'Quelle différence avec un quiz Kahoot ?',
    answer:
      'Kahoot est un outil de quiz que l’on lance soi-même, très bien fait pour une réunion ou une formation. Notre blind test est une animation : une équipe sur place, des extraits calés à l’oreille, le clip sur l’écran géant à la réponse, la lumière reliée au jeu, des manches par table et une finale. Un point précis : Kahoot indique sur sa page d’aide que la lecture des vidéos YouTube n’y est plus prise en charge.',
  },
  {
    question: 'Combien de joueurs en même temps ?',
    answer:
      'De vingt personnes autour d’un dîner à une salle entière. Le 3 décembre 2026, à la Cité du Train de Mulhouse, 299 personnes se sont inscrites et 228 téléphones ont joué la même manche au même instant, sans une erreur.',
  },
  {
    question: 'Les invités doivent-ils installer une application ?',
    answer:
      'Non. Ils scannent un QR code avec l’appareil photo de leur téléphone, donnent un prénom, choisissent un personnage. Ils jouent dans la minute.',
  },
  {
    question: 'Tout le monde doit-il jouer sur son téléphone ?',
    answer:
      'Pas forcément. On peut jouer une manche « capitaines » : un seul téléphone par table, tout le monde discute et souffle la réponse. C’est plus convivial pendant un repas, et ça laisse les autres manches à ceux qui veulent jouer seuls.',
  },
  {
    question: 'Peut-on choisir les musiques et ajouter nos propres questions ?',
    answer:
      'Oui. On part de vos envies (années 80, variété française, tubes de mariage, Noël) et on glisse entre les extraits des questions sur votre entreprise, votre ville ou le lieu. Vous validez la liste avant la soirée.',
  },
  {
    question: 'Qu’apportez-vous sur place ?',
    answer:
      'Le jeu, la régie, les douze tubes de lumière, les lyres, et l’équipe qui fait tourner l’ensemble. On se branche sur l’écran et la sonorisation de la salle, ou on vient avec les nôtres.',
  },
  {
    question: 'Vous vous déplacez où ?',
    answer:
      'L’atelier est à Montbéliard. Belfort, Mulhouse, Besançon et toute la Franche-Comté sont à côté ; pour le reste de la France, on en parle.',
  },
];

async function getProjects(): Promise<Projet[]> {
  const results = await Promise.all(PROJECT_SLUGS.map((slug) => getProjetBySlug(slug).catch(() => null)));
  return results.filter((p): p is Projet => p !== null);
}

export default async function BlindTestPage() {
  const [data, projets] = await Promise.all([getHomepageData(), getProjects()]);

  return (
    <>
      <AmbientBackground />
      <NavbarServer />

      <main className="relative z-10 min-h-screen">
        {/* Hero */}
        <section className="pt-32 pb-20 px-6">
          <div className="max-w-7xl mx-auto">
            <nav className="flex items-center gap-2 text-sm text-zinc-500 mb-8">
              <Link prefetch={false} href="/" className="hover:text-white transition-colors">Accueil</Link>
              <Icon icon="solar:arrow-right-linear" width={14} />
              <Link prefetch={false} href="/animations" className="hover:text-white transition-colors">Animations</Link>
              <Icon icon="solar:arrow-right-linear" width={14} />
              <span className="text-zinc-300">Le Blind Test</span>
            </nav>

            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="animate-fade-in-up">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#ff2d55]/10 border border-[#ff2d55]/20 text-sm text-[#ff2d55] mb-6">
                  <Icon icon="solar:music-notes-linear" width={18} />
                  Soirée d&apos;entreprise · séminaire · Noël
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                  Trois notes.
                  <br />
                  <span className="gradient-text">Toute la salle se lève.</span>
                  <span className="block mt-3 text-2xl md:text-3xl font-semibold text-zinc-300">
                    Le blind test, mais en show
                  </span>
                </h1>
                <p className="text-lg text-zinc-400 mb-4 max-w-xl leading-relaxed">
                  L&apos;extrait part. Quelqu&apos;un crie le titre trop tôt, sa table le fait taire. Autour de la salle,
                  la lumière se vide comme un sablier. Puis le noir, un éclair, et le clip qui démarre sur
                  l&apos;écran géant pendant que trois cents personnes reprennent le refrain.
                </p>
                <p className="text-zinc-500 mb-8 max-w-xl leading-relaxed">
                  Chacun joue sur son propre téléphone, sans rien installer. Nous, on s&apos;occupe de tout le
                  reste : les extraits, l&apos;écran, la lumière, la voix, le classement, et le rapport du lendemain.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Link
                    prefetch={false}
                    href="/contact"
                    className="group px-8 py-4 rounded-full gradient-bg font-medium text-white hover:shadow-lg hover:shadow-[#7928ca]/25 transition-all duration-300 inline-flex items-center"
                  >
                    Réserver votre date
                    <Icon icon="solar:arrow-right-linear" className="ml-2 group-hover:translate-x-1 transition-transform" width={20} />
                  </Link>
                  <a
                    href="#question"
                    className="px-8 py-4 rounded-full bg-white/5 border border-white/10 font-medium text-white hover:bg-white/10 transition-all duration-300 inline-flex items-center"
                  >
                    <Icon icon="solar:play-circle-linear" className="mr-2" width={20} />
                    Voir une question se jouer
                  </a>
                </div>
              </div>

              <div className="relative animate-fade-in-up delay-200">
                <div className="aspect-[16/10] rounded-3xl bg-black border border-white/10 overflow-hidden relative">
                  <Image
                    src={HERO_IMAGE}
                    alt="Podium d’un blind test iDkom affiché sur un écran géant, à Grand’Place Grenoble"
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </div>
                <div className="mt-3 rounded-2xl bg-black/70 border border-white/5 px-3">
                  <TubesCanvas width={720} height={70} effet="cycle" halo={9} className="w-full h-auto block" />
                </div>
                <div className="absolute -top-5 right-4 sm:-right-5 p-4 rounded-2xl bg-zinc-900/90 backdrop-blur-sm border border-white/10 shadow-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center">
                      <Icon icon="solar:smartphone-2-linear" className="text-white" width={24} />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white">228 joueurs</p>
                      <p className="text-xs text-zinc-500">au même instant, le 3 déc. 2026</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Chiffres */}
        <section className="py-12 px-6 border-y border-white/5 bg-zinc-900/30">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {chiffres.map((c) => (
                <div key={c.label} className="text-center">
                  <p className="text-4xl md:text-5xl font-bold gradient-text">{c.value}</p>
                  <p className="mt-2 text-sm text-zinc-500">{c.label}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 text-center text-xs text-zinc-600">
              Chiffres de la Quiz Party de Noël à la Cité du Train de Mulhouse, jeudi 3 décembre 2026.{' '}
              <Link prefetch={false} href={REALISATION} className="text-[#ff2d55] hover:underline">Lire le récit de la soirée</Link>
            </p>
          </div>
        </section>

        {/* Une question */}
        <section id="question" className="py-24 px-6 scroll-mt-24">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Une question, <span className="gradient-text">vue de trois endroits</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                Le téléphone du joueur, l&apos;écran géant et les tubes de lumière vivent la même seconde. Regardez
                une question se jouer toute seule : trente secondes d&apos;extrait, le noir, puis le clip.
              </p>
            </div>
            <div className="p-6 sm:p-10 rounded-3xl bg-zinc-900/50 border border-white/10">
              <BlindTestDemo />
            </div>
          </div>
        </section>

        {/* Kahoot */}
        <section id="kahoot" className="py-24 px-6 bg-gradient-to-b from-transparent via-[#7928ca]/5 to-transparent scroll-mt-24">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                « On peut faire ça <span className="gradient-text">avec Kahoot, non ?</span> »
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                On nous pose la question, et elle est légitime. Kahoot est un très bon outil de quiz : on
                l&apos;ouvre, on écrit ses questions, on le lance soi-même en réunion. Si c&apos;est ce qu&apos;il
                vous faut, prenez-le. Un blind test de soirée, c&apos;est un autre métier : voici ce que l&apos;on
                apporte en plus.
              </p>
            </div>

            {/* Le clip */}
            <div className="grid lg:grid-cols-2 gap-6 mb-6">
              <div className="p-8 rounded-3xl bg-zinc-900/60 border border-white/10">
                <p className="text-xs uppercase tracking-[0.25em] text-zinc-500 mb-4">Ce que dit Kahoot</p>
                <blockquote className="text-xl text-zinc-200 leading-relaxed">
                  « L&apos;ajout ou la lecture de vidéos YouTube n&apos;est plus pris en charge. »
                </blockquote>
                <p className="mt-4 text-sm text-zinc-500 leading-relaxed">
                  Kahoot précise que cela concerne tous les comptes, gratuits ou payants, et propose à la place une
                  vidéo Vimeo, un fichier que vous importez vous-même, une image ou un GIF.
                </p>
                <a
                  href={KAHOOT_SOURCE}
                  target="_blank"
                  rel="noopener nofollow"
                  className="inline-flex items-center gap-1 mt-4 text-sm text-zinc-400 hover:text-white underline underline-offset-4"
                >
                  Source : centre d&apos;aide Kahoot, page consultée le 6 décembre 2026
                  <Icon icon="solar:arrow-right-up-linear" width={14} />
                </a>
              </div>
              <div className="p-8 rounded-3xl border border-[#ff2d55]/30 bg-gradient-to-br from-[#ff2d55]/10 to-[#7928ca]/10">
                <p className="text-xs uppercase tracking-[0.25em] text-[#ff2d55] mb-4">Dans notre blind test</p>
                <p className="text-xl text-white leading-relaxed font-semibold">
                  Le clip passe en direct sur l&apos;écran géant, au moment exact de la réponse.
                </p>
                <p className="mt-4 text-sm text-zinc-400 leading-relaxed">
                  Pendant l&apos;extrait, on écoute, on cherche, on se chamaille. À la
                  révélation, le clip d&apos;origine démarre sur le refrain. C&apos;est là que la salle se lève, que
                  les téléphones se posent et que tout le monde chante. Pour beaucoup d&apos;invités, c&apos;est le
                  souvenir de la soirée.
                </p>
              </div>
            </div>

            {/* Ce que l'on ajoute */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {enPlus.map((e, index) => (
                <div
                  key={e.title}
                  className="p-6 rounded-3xl bg-zinc-900/50 backdrop-blur-sm border border-white/10 animate-fade-in-up"
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#ff2d55]/20 to-[#7928ca]/20 border border-white/10 flex items-center justify-center mb-4">
                    <Icon icon={e.icon} className="text-white" width={24} />
                  </div>
                  <h3 className="font-semibold text-white mb-2">{e.title}</h3>
                  <p className="text-sm text-zinc-500 leading-relaxed">{e.text}</p>
                  {e.href && (
                    <Link prefetch={false} href={e.href} className="inline-flex items-center gap-1 mt-3 text-sm text-[#ff2d55] hover:underline">
                      {e.cta} <Icon icon="solar:arrow-right-linear" width={14} />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* La lumière */}
        <section className="py-24 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center mb-14">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                  Douze tubes et deux lyres <span className="gradient-text">branchés sur le jeu</span>
                </h2>
                <p className="text-zinc-400 leading-relaxed mb-4">
                  Personne n&apos;appuie sur un bouton. Quand l&apos;animateur lance un extrait, les tubes le savent.
                  Quand la réponse tombe, les lyres le savent aussi. La salle entière réagit à ce qui se passe dans
                  les téléphones.
                </p>
                <p className="text-zinc-500 leading-relaxed mb-6">
                  Les tubes sont sans fil : on les pose autour des tables, le long d&apos;une allée, de chaque côté
                  de la scène. Les deux lyres se croisent derrière l&apos;artiste ou balaient la salle au podium.
                </p>
                <Link prefetch={false} href="/animations/show-lumiere-pix-tube" className="inline-flex items-center gap-2 text-[#ff2d55] hover:underline">
                  Découvrir le show de lumière <Icon icon="solar:arrow-right-linear" width={16} />
                </Link>
              </div>
              <figure>
                <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-white/10">
                  <Image
                    src={`${VILLES}/mulhouse-cite-du-train-tables-tubes-lumiere.webp`}
                    alt="Tables dressées à la Cité du Train de Mulhouse, tubes de lumière roses le long des voitures anciennes"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </div>
                <figcaption className="mt-3 text-center text-sm text-zinc-500">
                  Cité du Train, Mulhouse : les tubes en place avant l&apos;arrivée des invités.
                </figcaption>
              </figure>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {lumiere.map((l, index) => (
                <div key={l.title} className="relative p-6 rounded-3xl bg-zinc-900/50 border border-white/10">
                  <span className="absolute top-4 right-5 text-4xl font-bold text-white/5">{index + 1}</span>
                  <h3 className="font-semibold text-white mb-2">{l.title}</h3>
                  <p className="text-sm text-zinc-500 leading-relaxed min-h-[4.5rem]">{l.text}</p>
                  <div className="mt-4 rounded-2xl bg-black/60 border border-white/5 px-3">
                    <TubesCanvas width={360} height={84} effet={l.effet} halo={9} className="w-full h-auto block" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* L'appel des tables */}
        <section id="annonces" className="py-24 px-6 border-y border-white/5 bg-zinc-900/30 scroll-mt-24">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-400/10 border border-amber-400/20 text-sm text-amber-300 mb-6">
                <Icon icon="solar:volume-loud-linear" width={18} />
                Mettez le son
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Les tables appelées <span className="gradient-text">comme à la gare</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed mb-4">
                Un carillon, une voix, et la phrase que tout le monde attend : « les voyageurs sont attendus à bord,
                dans la voiture restaurant ». Pendant l&apos;apéritif, on appelle les invités par groupes. Les tubes
                passent du rouge au vert et montrent le chemin jusqu&apos;aux tables.
              </p>
              <p className="text-zinc-500 leading-relaxed mb-4">
                Chaque annonce a sa chute. « Les soucis et les dossiers en retard restent à quai. » « Tout bagage
                abandonné sera considéré comme un cadeau de Noël. » On les écrit pour votre soirée, on les
                enregistre, et l&apos;animateur les lance d&apos;un geste depuis sa tablette.
              </p>
              <p className="text-zinc-500 leading-relaxed">
                C&apos;était le fil d&apos;une soirée dans un musée du train. Chez vous, ce sera une tour de
                contrôle, un commandant de bord, un speaker de stade ou le Père Noël.
              </p>
            </div>
            <TableauAnnonces />
          </div>
        </section>

        {/* Personnages */}
        <section className="py-24 px-6">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            <div className="relative rounded-3xl overflow-hidden border border-white/10">
              <Image
                src={`${QP}/telephones.webp`}
                alt="Deux écrans de téléphone : l’inscription au blind test avec le prénom, et le choix parmi vingt personnages de Noël sur le thème du train"
                width={1920}
                height={1280}
                className="w-full h-auto"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Un prénom, un personnage, <span className="gradient-text">et c&apos;est parti</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed mb-8">
                L&apos;inscription est déjà un moment de la soirée. On dessine vingt personnages pour votre
                événement ; chacun choisit le sien et le retrouve à côté de son prénom sur l&apos;écran géant. Écrans
                réels, pris sur le jeu de la Quiz Party de Noël.
              </p>
              <ol className="space-y-6">
                {parcours.map((p, i) => (
                  <li key={p.step} className="flex items-start gap-4">
                    <span className="flex-shrink-0 w-11 h-11 rounded-xl gradient-bg flex items-center justify-center font-bold text-white">{i + 1}</span>
                    <span>
                      <span className="block text-xs uppercase tracking-[0.2em] text-[#ff2d55]">{p.step}</span>
                      <span className="block font-semibold text-white">{p.title}</span>
                      <span className="block text-sm text-zinc-500 leading-relaxed">{p.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Réalisations */}
        {projets.length > 0 && (
          <section className="py-24 px-6 bg-zinc-900/30">
            <div className="max-w-7xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-12">
                Des soirées <span className="gradient-text">déjà jouées</span>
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
            <div className="text-center mb-16 animate-fade-in-up">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Questions <span className="gradient-text">fréquentes</span>
              </h2>
              <p className="text-zinc-400">Kahoot, le nombre de joueurs, les musiques, le matériel : les réponses courtes.</p>
            </div>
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

        {/* CTA final */}
        <section className="py-24 px-6 border-t border-white/5">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Vous choisissez la date. <span className="gradient-text">On s&apos;occupe du show.</span>
            </h2>
            <p className="text-zinc-400 mb-8 max-w-2xl mx-auto">
              Dites-nous combien vous serez, où, et ce que vos invités aiment chanter. On revient avec une idée de
              soirée et un prix.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                prefetch={false}
                href="/contact"
                className="group px-10 py-5 rounded-full gradient-bg font-semibold text-lg text-white hover:shadow-xl hover:shadow-[#7928ca]/30 transition-all duration-300 inline-flex items-center"
              >
                Réserver votre date
                <Icon icon="solar:arrow-right-linear" className="ml-3 group-hover:translate-x-2 transition-transform" width={24} />
              </Link>
              <Link
                prefetch={false}
                href="/rendez-vous"
                className="px-10 py-5 rounded-full bg-white/5 border border-white/10 font-semibold text-lg text-white hover:bg-white/10 transition-all duration-300 inline-flex items-center"
              >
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
              { '@type': 'ListItem', position: 2, name: 'Animations', item: 'https://www.idkom.fr/animations' },
              { '@type': 'ListItem', position: 3, name: 'Le Blind Test', item: PAGE_URL },
            ],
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: "Blind test géant pour soirée d'entreprise",
            description:
              "Animation blind test pour soirée d'entreprise, séminaire ou fête de fin d'année : chaque invité joue sur son téléphone sans rien installer, le clip passe sur l'écran géant à la réponse, douze tubes de lumière et deux lyres réagissent au jeu. Animé sur place par l'équipe iDkom, jusqu'à 300 joueurs.",
            serviceType: "Animation de soirée d'entreprise",
            url: PAGE_URL,
            image: HERO_IMAGE,
            provider: { '@id': 'https://www.idkom.fr/#localbusiness' },
            areaServed: [
              { '@type': 'AdministrativeArea', name: 'Franche-Comté' },
              { '@type': 'AdministrativeArea', name: 'Alsace' },
              { '@type': 'Country', name: 'France' },
            ],
          }),
        }}
      />

      <FooterServer site={data.site} social={data.social} />
    </>
  );
}
