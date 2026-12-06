import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import AmbientBackground from '@/components/AmbientBackground';
import ProjetCard from '@/components/ProjetCard';
import TubesCanvas, { type Effet } from '@/components/pix-tube/TubesCanvas';
import TableauAnnonces from '@/components/quiz-party/TableauAnnonces';
import { getHomepageData, getProjetBySlug, type Projet } from '@/lib/api';

// Réalisation « Quiz Party de Noël » à la Cité du Train de Mulhouse (jeudi 3 décembre 2026).
// Page statique : elle passe devant /realisations/[slug] ; la ligne cms_projets du même slug ne sert
// qu'à la liste /realisations, aux cartes ProjetCard et au sitemap.
// DAUDEY Organisation est nommé à la demande de Christophe (6 déc. 2026), comme sur la page ville
// de Mulhouse. Aucune entreprise invitée, aucun joueur nommé : les annonces publiées sont celles
// qui ne citent personne, les arrêts en gare (qui citent les entreprises) ne sont que racontés.
// Chiffres : base PULSE, relevé du 3 déc. 2026 au soir. Deux vraies photos (avant les invités),
// le reste = écrans du jeu, dessin des cartes, extrait du film de l'écran géant.

const SLUG = 'quiz-party-noel-cite-du-train-mulhouse';
const PAGE_URL = `https://www.idkom.fr/realisations/${SLUG}`;
const VILLES = 'https://olmcbqiojczhupspzedo.supabase.co/storage/v1/object/public/vitrine-assets/villes';
const QP = '/quiz-party-cite-du-train';
const PHOTO_TABLES = `${VILLES}/mulhouse-cite-du-train-tables-tubes-lumiere.webp`;
const PHOTO_LOCO = `${VILLES}/mulhouse-cite-du-train-locomotive-tubes-lumiere.webp`;

const TITLE = 'Quiz Party de Noël à la Cité du Train de Mulhouse : 299 voyageurs, un train de nuit';
const DESCRIPTION =
  "Jeudi 3 décembre 2026, Cité du Train de Mulhouse : 31 tables appelées comme à la gare, un capitaine tiré aux cartes, deux manches de blind test, une finale, douze tubes et deux lyres reliés au jeu. Avec DAUDEY Organisation.";

export const metadata: Metadata = {
  title: 'Quiz Party de Noël à la Cité du Train de Mulhouse',
  description: DESCRIPTION,
  keywords: [
    'soirée entreprise Mulhouse',
    'Noël des entreprises Mulhouse',
    'blind test entreprise Mulhouse',
    'quiz soirée entreprise Alsace',
    'animation Cité du Train Mulhouse',
    'blind test géant 300 personnes',
  ],
  alternates: { canonical: PAGE_URL, languages: { fr: PAGE_URL } },
  openGraph: {
    title: 'Quiz Party de Noël · Cité du Train de Mulhouse | iDkom',
    description: 'Les tables appelées comme à la gare, la lumière qui passe au vert, 228 téléphones dans la même manche.',
    url: PAGE_URL,
    siteName: 'iDkom',
    locale: 'fr_FR',
    type: 'article',
    images: [{ url: `https://www.idkom.fr${QP}/voyage-de-nuit.webp`, width: 1920, height: 1080, alt: 'Vue par la fenêtre d’un wagon de nuit : neige, sapins et village alsacien éclairé' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Quiz Party de Noël · Cité du Train de Mulhouse | iDkom',
    description: 'Les tables appelées comme à la gare, la lumière qui passe au vert, 228 téléphones dans la même manche.',
  },
};

export const revalidate = 3600;

const PROJECT_SLUGS = [
  'blind-test-geant-grand-place-grenoble-oz-marketing',
  'revival-90-seminaire-orange-domaine-les-12-ponts',
  'operation-103-escape-game-credit-mutuel-belfort-sud',
];

const stats = [
  { value: '299', label: 'voyageurs inscrits' },
  { value: '31', label: 'tables, chacune au nom d’un train' },
  { value: '228', label: 'téléphones dans la même manche' },
  { value: '15', label: 'annonces de gare enregistrées' },
  { value: '12 + 2', label: 'tubes et lyres reliés au jeu' },
  { value: '20', label: 'personnages dessinés pour la soirée' },
  { value: '11', label: 'cartes gravées à l’atelier' },
  { value: '0', label: 'appli à installer' },
];

const fil = [
  {
    heure: 'L’apéritif',
    icon: 'solar:wineglass-triangle-linear',
    title: 'Bienvenue en gare',
    text: 'Les invités arrivent sur le quai, une coupe à la main. Un carillon, une voix : le train de nuit Quiz Party va entrer en gare. Les douze tubes sont au rouge, signal fermé.',
  },
  {
    heure: 'L’embarquement',
    icon: 'solar:volume-loud-linear',
    title: 'Les tables appelées une à une',
    text: 'Entreprise après entreprise, la voix appelle les voyageurs « à bord, dans la voiture restaurant ». À chaque appel, les tubes passent au vert et montrent le chemin.',
  },
  {
    heure: 'À table',
    icon: 'solar:qr-code-linear',
    title: 'Un QR code par table',
    text: 'Notre équipe passe de table en table. Chacun scanne, donne son prénom, choisit son personnage : il est rangé à sa table sans rien chercher. Son prénom s’affiche sur l’écran géant : bienvenue à bord.',
  },
  {
    heure: 'Le tirage',
    icon: 'solar:crown-linear',
    title: 'Qui a le Chef de train ?',
    text: 'On distribue les cartes en bois. Celui ou celle qui retourne le Chef de train devient capitaine de la table, et on l’enregistre d’un geste.',
  },
  {
    heure: 'Manche 1',
    icon: 'solar:users-group-two-rounded-linear',
    title: 'Les capitaines jouent',
    text: 'Trente et un téléphones pour toute la salle. La table discute, se dispute, souffle ; le capitaine tranche. Dix tubes, dix questions, le classement des tables à l’écran.',
  },
  {
    heure: 'Manche 2',
    icon: 'solar:smartphone-2-linear',
    title: 'Chacun pour soi',
    text: 'Tout le monde reprend son téléphone. 228 joueurs dans la même manche, vingt étapes, trois sans-faute.',
  },
  {
    heure: 'Terminus',
    icon: 'solar:cup-star-linear',
    title: 'Dix finalistes',
    text: 'Les cinq meilleurs capitaines contre les cinq meilleurs joueurs, sur des tubes que tout le monde connaît. La salle n’a plus de téléphone à tenir : elle chante.',
  },
];

const lumiere: { effet: Effet; title: string; text: string }[] = [
  { effet: 'respiration', title: 'Le train roule', text: 'Une respiration dorée autour des tables, pendant le repas et le film.' },
  { effet: 'tour', title: 'Arrêt en gare', text: 'Un tour de salle ambre qui ralentit avec le train, le rouge à l’arrêt, le vert au départ.' },
  { effet: 'rebours', title: 'Le blind test', text: 'Les tubes comptent les secondes de chaque extrait avec la salle.' },
  { effet: 'fete', title: 'Le podium', text: 'Les couleurs tournent autour des tables pendant que les gagnants montent.' },
];

const roles = [
  {
    name: 'La Cité du Train',
    role: 'Le lieu et l’invitation',
    text: 'Le musée ouvre ses halls aux entreprises de la région pour leur Noël : l’apéritif, le dîner assis, les trente et une tables qui portent chacune le nom d’un train.',
  },
  {
    name: 'DAUDEY Organisation',
    role: 'La technique de la soirée',
    text: 'L’écran géant et le son de la soirée. C’est avec DAUDEY Organisation que tout a été préparé, étape par étape, du premier dossier au dernier réglage.',
  },
  {
    name: 'iDkom',
    role: 'Le jeu, la lumière, l’histoire',
    text: 'Le blind test et ses trois manches, les personnages, les cartes, la voix et le carillon, le film de l’écran, les tubes et les lyres reliés au jeu.',
  },
];

async function getProjects(): Promise<Projet[]> {
  const results = await Promise.all(PROJECT_SLUGS.map((slug) => getProjetBySlug(slug).catch(() => null)));
  return results.filter((p): p is Projet => p !== null);
}

export default async function QuizPartyCiteDuTrainPage() {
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
              <Link prefetch={false} href="/realisations" className="hover:text-white transition-colors">Réalisations</Link>
              <Icon icon="solar:arrow-right-linear" width={14} />
              <span className="text-zinc-300">Quiz Party de Noël</span>
            </nav>

            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="animate-fade-in-up">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-400/10 border border-amber-400/20 text-sm text-amber-300 mb-6">
                  <Icon icon="solar:map-point-linear" width={18} />
                  Cité du Train · Mulhouse · jeudi 3 décembre 2026
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                  Quiz Party de Noël
                  <br />
                  <span className="gradient-text">Le train de nuit part à l&apos;heure.</span>
                </h1>
                <p className="text-lg text-zinc-400 mb-4 max-w-xl leading-relaxed">
                  « Votre attention, s&apos;il vous plaît. Les voyageurs sont attendus à bord, dans la voiture
                  restaurant. Suivez les lumières vertes jusqu&apos;à votre table. » Sur le quai, entre deux
                  locomotives à vapeur, près de trois cents invités lèvent la tête vers les haut-parleurs. Et se
                  mettent en marche.
                </p>
                <p className="text-zinc-500 mb-8 max-w-xl leading-relaxed">
                  Pour le Noël des entreprises de la Cité du Train, toute la soirée a été écrite comme un voyage :
                  des annonces de gare, un film qui défile aux fenêtres, des cartes pour élire un capitaine, et un
                  blind test en trois manches. Une soirée préparée et jouée avec DAUDEY Organisation.
                </p>
                <div className="flex flex-wrap gap-4">
                  <a
                    href="#annonces"
                    className="group px-8 py-4 rounded-full gradient-bg font-medium text-white hover:shadow-lg hover:shadow-[#7928ca]/25 transition-all duration-300 inline-flex items-center"
                  >
                    <Icon icon="solar:volume-loud-linear" className="mr-2" width={20} />
                    Écouter les annonces
                  </a>
                  <Link
                    prefetch={false}
                    href="/animations/le-blind-test"
                    className="px-8 py-4 rounded-full bg-white/5 border border-white/10 font-medium text-white hover:bg-white/10 transition-all duration-300 inline-flex items-center"
                  >
                    Le Blind Test, en détail
                    <Icon icon="solar:arrow-right-linear" className="ml-2" width={20} />
                  </Link>
                </div>
              </div>

              <div className="relative animate-fade-in-up delay-200">
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative aspect-[3/4] rounded-3xl overflow-hidden border border-white/10">
                    <Image src={PHOTO_TABLES} alt="Tables dressées à la Cité du Train de Mulhouse, tubes de lumière roses le long des voitures anciennes" fill priority className="object-cover" sizes="(max-width: 1024px) 50vw, 25vw" />
                  </div>
                  <div className="relative aspect-[3/4] rounded-3xl overflow-hidden border border-white/10 mt-10">
                    <Image src={PHOTO_LOCO} alt="Tubes de lumière iDkom alignés le long d’une locomotive à vapeur à la Cité du Train de Mulhouse" fill priority className="object-cover" sizes="(max-width: 1024px) 50vw, 25vw" />
                  </div>
                </div>
                <p className="mt-4 text-center text-sm text-zinc-500">La salle et le quai, juste avant l&apos;arrivée des invités.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Chiffres */}
        <section className="py-14 px-6 border-y border-white/5 bg-zinc-900/30">
          <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-4xl md:text-5xl font-bold gradient-text">{s.value}</p>
                <p className="mt-2 text-sm text-zinc-500">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Le fil de la soirée */}
        <section className="py-24 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Une soirée écrite <span className="gradient-text">comme un voyage</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                Dans un musée du train, on ne passe pas à table : on embarque. Tout est parti de là. Le blind test
                n&apos;est qu&apos;un des arrêts.
              </p>
            </div>
            <ol className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {fil.map((f, index) => (
                <li
                  key={f.title}
                  className={`relative p-6 rounded-3xl bg-zinc-900/50 border border-white/10 animate-fade-in-up ${index === fil.length - 1 ? 'lg:col-span-2' : ''}`}
                  style={{ animationDelay: `${index * 70}ms` }}
                >
                  <span className="absolute top-4 right-5 text-5xl font-bold text-white/5">{index + 1}</span>
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#ff2d55]/20 to-[#7928ca]/20 border border-white/10 flex items-center justify-center mb-4">
                    <Icon icon={f.icon} className="text-white" width={24} />
                  </div>
                  <p className="text-xs uppercase tracking-[0.2em] text-amber-300 mb-1">{f.heure}</p>
                  <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                  <p className="text-sm text-zinc-500 leading-relaxed">{f.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Les annonces */}
        <section id="annonces" className="py-24 px-6 border-y border-white/5 bg-zinc-900/30 scroll-mt-24">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-400/10 border border-amber-400/20 text-sm text-amber-300 mb-6">
                <Icon icon="solar:volume-loud-linear" width={18} />
                Mettez le son
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Quinze annonces, <span className="gradient-text">une chute à chaque fois</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed mb-4">
                Notre carillon, une voix d&apos;annonce, puis une reprise courte du carillon pour refermer. Les textes
                ont été écrits pour la soirée, validés puis enregistrés avant le jour J.
              </p>
              <p className="text-zinc-500 leading-relaxed mb-4">
                Chaque appel se termine par un clin d&apos;œil : « les soucis et les dossiers en retard restent à
                quai », « merci de ne laisser aucun collègue sans surveillance », « les téléphones sont autorisés à
                bord : ils vous serviront à jouer, pas à répondre à vos mails ».
              </p>
              <p className="text-zinc-500 leading-relaxed">
                Le soir même, tout se lance depuis une tablette : les annonces, la musique d&apos;ambiance qui se
                baisse toute seule sous la voix, le film, les arrêts en gare. Cinq des quinze annonces sont à
                écouter ici.
              </p>
            </div>
            <TableauAnnonces />
          </div>
        </section>

        {/* Le film */}
        <section className="py-24 px-6">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="relative aspect-video rounded-3xl overflow-hidden border border-white/10 bg-black">
                <video
                  className="absolute inset-0 w-full h-full"
                  controls
                  muted
                  loop
                  playsInline
                  preload="none"
                  poster={`${QP}/voyage-de-nuit.webp`}
                  aria-label="Extrait du film de l’écran géant : un paysage de nuit sous la neige défile à la fenêtre d’un wagon"
                >
                  <source src={`${QP}/voyage-de-nuit.mp4`} type="video/mp4" />
                </video>
              </div>
              <p className="mt-4 text-center text-sm text-zinc-500">Vingt secondes du film de l&apos;écran géant. Il tourne en boucle, sans son.</p>
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                À la fenêtre, <span className="gradient-text">l&apos;Alsace sous la neige</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed mb-4">
                Quand il ne se passe rien sur l&apos;écran géant, la salle voyage : des montagnes, une forêt de
                sapins, un village aux fenêtres allumées, la neige qui tombe. Le film a été dessiné pour la soirée,
                dans le style des cartes.
              </p>
              <p className="text-zinc-500 leading-relaxed mb-4">
                Et de temps en temps, le train freine. Un panneau de quai entre dans l&apos;image : c&apos;est la
                ville d&apos;une des entreprises de la salle. « Ici Cernay. Une minute d&apos;arrêt. » La voix glisse
                un mot pour les tables concernées, puis le train repart.
              </p>
              <ul className="space-y-3 text-sm text-zinc-400">
                <li className="flex items-start gap-3"><Icon icon="solar:check-circle-linear" className="text-emerald-400 flex-shrink-0 mt-0.5" width={18} />Six arrêts en gare, un par ville, lancés au moment choisi.</li>
                <li className="flex items-start gap-3"><Icon icon="solar:check-circle-linear" className="text-emerald-400 flex-shrink-0 mt-0.5" width={18} />Les tubes suivent le train : ambre au freinage, rouge à l&apos;arrêt, vert au départ.</li>
                <li className="flex items-start gap-3"><Icon icon="solar:check-circle-linear" className="text-emerald-400 flex-shrink-0 mt-0.5" width={18} />À chaque inscription, « Bienvenue à bord » et le prénom du voyageur passent en bas de l&apos;écran.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* La lumière */}
        <section className="py-24 px-6 bg-gradient-to-b from-transparent via-[#7928ca]/5 to-transparent">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Rouge, signal fermé. <span className="gradient-text">Vert, voie libre.</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                Douze tubes sans fil ont fait deux métiers dans la même soirée. Sur le quai, ils ont guidé les
                invités vers leur table. Puis ils ont rejoint la salle, en cercle autour des trente et une tables,
                pour jouer avec le blind test. Derrière la scène, deux lyres se croisaient sur la chanteuse.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {lumiere.map((l) => (
                <div key={l.title} className="p-6 rounded-3xl bg-zinc-900/50 border border-white/10">
                  <h3 className="font-semibold text-white mb-2">{l.title}</h3>
                  <p className="text-sm text-zinc-500 leading-relaxed min-h-[4rem]">{l.text}</p>
                  <div className="mt-4 rounded-2xl bg-black/60 border border-white/5 px-3">
                    <TubesCanvas width={360} height={84} effet={l.effet} halo={9} className="w-full h-auto block" />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-8 text-center">
              <Link prefetch={false} href="/animations/show-lumiere-pix-tube" className="inline-flex items-center gap-2 text-[#ff2d55] hover:underline">
                Comment on écrit un show de lumière <Icon icon="solar:arrow-right-linear" width={16} />
              </Link>
            </p>
          </div>
        </section>

        {/* Les cartes */}
        <section className="py-24 px-6">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Un capitaine par table, <span className="gradient-text">tiré aux cartes</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed mb-4">
                Comment désigner un capitaine sans que ce soit toujours le chef ? On passe avec un jeu de onze
                cartes, gravées et découpées à l&apos;atelier dans du tilleul de deux millimètres. Chacun en tire
                une. Le Groom, la Voyante, l&apos;Illusionniste, la Cantatrice, l&apos;Espionne, le Passager
                clandestin…
              </p>
              <p className="text-zinc-500 leading-relaxed mb-4">
                Celui ou celle qui retourne le Chef de train prend la table. Une table de douze ? On a gravé une
                carte de plus. Une table de sept ? On retire les plus petites.
              </p>
              <p className="text-zinc-500 leading-relaxed">
                Trente et une tables, trente et un capitaines qui n&apos;avaient rien demandé.
              </p>
            </div>
            <figure className="lg:col-span-7">
              <div className="relative rounded-3xl overflow-hidden border border-white/10">
                <Image
                  src={`${QP}/cartes-capitaine.webp`}
                  alt="Les onze cartes du jeu du capitaine, style gravure Art déco : le Groom, la Voyante, l’Illusionniste, la Cantatrice, le Colonel, la Comtesse, le Pianiste, l’Espionne, le Diplomate, le Passager clandestin et le Chef de train"
                  width={1600}
                  height={836}
                  className="w-full h-auto"
                  sizes="(max-width: 1024px) 100vw, 58vw"
                />
              </div>
              <figcaption className="mt-3 text-center text-sm text-zinc-500">Le dessin des onze cartes, tel qu&apos;il part à la gravure.</figcaption>
            </figure>
          </div>
        </section>

        {/* Les personnages et le jeu */}
        <section className="py-24 px-6 border-y border-white/5 bg-zinc-900/30">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            <figure>
              <div className="relative rounded-3xl overflow-hidden border border-white/10">
                <Image
                  src={`${QP}/personnages.webp`}
                  alt="Les vingt personnages de la soirée, version Noël : le Machiniste, la Conductrice, le Contrôleur, la Comptable, le Chef de gare, l’Aiguilleuse et les autres"
                  width={1400}
                  height={1120}
                  className="w-full h-auto"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
              <figcaption className="mt-3 text-center text-sm text-zinc-500">Vingt personnages dessinés pour la soirée. On choisit le sien à l&apos;inscription.</figcaption>
            </figure>
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Le Machiniste, la Guichetière, <span className="gradient-text">la Voyageuse en retard</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed mb-6">
                Sur l&apos;écran géant, personne n&apos;est un numéro. Chaque joueur a son prénom et son personnage :
                le Chef de gare, l&apos;Aiguilleuse, le Garde-barrière, la Barmaid du wagon-bar, le Père Noël du
                rail. Ce sont eux qui montent sur le podium.
              </p>
              <div className="grid sm:grid-cols-3 gap-4">
                {[
                  { v: '20', l: 'étapes par manche : dix tubes, dix questions' },
                  { v: '13,5', l: 'bonnes réponses en moyenne à la manche 2' },
                  { v: '23 ms', l: 'pour enregistrer une réponse, en médiane' },
                ].map((c) => (
                  <div key={c.l} className="p-5 rounded-2xl bg-zinc-900/60 border border-white/10">
                    <p className="text-2xl font-bold text-white">{c.v}</p>
                    <p className="mt-1 text-xs text-zinc-500 leading-relaxed">{c.l}</p>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-zinc-500 leading-relaxed">
                Entre deux tubes, des questions : le record du TGV, le voyage inaugural d&apos;un train de légende
                en 1883, la ville d&apos;Alsace où l&apos;on parle du sapin de Noël dès 1521. Et pour finir chaque
                manche, un titre qui compte double.
              </p>
            </div>
          </div>
        </section>

        {/* Qui a fait quoi */}
        <section className="py-24 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Trois équipes, <span className="gradient-text">un seul train</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                Une soirée de trois cents personnes ne se fait pas seul. Voici qui tenait quoi.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {roles.map((r) => (
                <div key={r.name} className="p-8 rounded-3xl bg-zinc-900/50 border border-white/10">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#ff2d55] mb-2">{r.role}</p>
                  <h3 className="text-xl font-semibold text-white mb-3">{r.name}</h3>
                  <p className="text-sm text-zinc-500 leading-relaxed">{r.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24 px-6 border-t border-white/5 bg-zinc-900/30">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Et votre soirée, <span className="gradient-text">elle part d&apos;où ?</span>
            </h2>
            <p className="text-zinc-400 mb-8 max-w-2xl mx-auto">
              Un musée, une usine, un stade, un domaine : le lieu donne l&apos;histoire. Dites-nous où vous
              recevez et combien vous serez, on écrit le voyage.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                prefetch={false}
                href="/contact"
                className="group px-10 py-5 rounded-full gradient-bg font-semibold text-lg text-white hover:shadow-xl hover:shadow-[#7928ca]/30 transition-all duration-300 inline-flex items-center"
              >
                Parler de votre soirée
                <Icon icon="solar:arrow-right-linear" className="ml-3 group-hover:translate-x-2 transition-transform" width={24} />
              </Link>
              <Link prefetch={false} href="/animations/le-blind-test" className="px-10 py-5 rounded-full bg-white/5 border border-white/10 font-semibold text-lg text-white hover:bg-white/10 transition-all duration-300 inline-flex items-center">
                Le Blind Test
              </Link>
              <Link prefetch={false} href="/animations-evenementielles/mulhouse" className="px-10 py-5 rounded-full bg-white/5 border border-white/10 font-semibold text-lg text-white hover:bg-white/10 transition-all duration-300 inline-flex items-center">
                Animations à Mulhouse
              </Link>
            </div>
          </div>
        </section>

        {/* Autres réalisations */}
        {projets.length > 0 && (
          <section className="py-24 px-6">
            <div className="max-w-7xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-12">
                D&apos;autres soirées <span className="gradient-text">à raconter</span>
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projets.map((projet, index) => (
                  <ProjetCard key={projet.slug} projet={projet} index={index} />
                ))}
              </div>
            </div>
          </section>
        )}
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
              { '@type': 'ListItem', position: 3, name: 'Quiz Party de Noël à la Cité du Train', item: PAGE_URL },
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
            datePublished: '2026-12-06',
            image: [`https://www.idkom.fr${QP}/voyage-de-nuit.webp`, PHOTO_TABLES],
            author: { '@id': 'https://www.idkom.fr/#localbusiness' },
            publisher: { '@id': 'https://www.idkom.fr/#localbusiness' },
            mainEntityOfPage: PAGE_URL,
            about: {
              '@type': 'Event',
              name: 'Quiz Party de Noël',
              startDate: '2026-12-03T19:00:00+01:00',
              location: { '@type': 'Place', name: 'Cité du Train', address: { '@type': 'PostalAddress', addressLocality: 'Mulhouse', addressCountry: 'FR' } },
            },
          }),
        }}
      />

      <FooterServer site={data.site} social={data.social} />
    </>
  );
}
