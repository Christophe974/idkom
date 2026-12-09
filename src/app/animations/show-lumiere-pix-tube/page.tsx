import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import AmbientBackground from '@/components/AmbientBackground';
import TubesCanvas, { type Effet, type Tube } from '@/components/pix-tube/TubesCanvas';
import { getHomepageData } from '@/lib/api';

// Page « show de lumière » (déc. 2026) : nos 12 Pix Tube 360 (Phocea Light) pilotés par notre
// télécommande maison Pulse Lumière à travers le boîtier SoloLink.
// Cible : les clients d'événements (dévoilement, soirée, quiz). On raconte la scène d'abord,
// la technique vient après, en preuve. Marques nommées en clair (décision de Christophe, 6 déc. 2026).
// Aucun client nommé. La scène de la voiture est une simulation 3D (public/pix-tube/simulation.html),
// voiture volontairement neutre : ni marque ni modèle. Les captures de la télécommande montrent
// le vrai écran avec un événement d'exemple (« Soirée de gala »).
// Route statique : elle passe devant /animations/[slug].

const PAGE_URL = 'https://www.idkom.fr/animations/show-lumiere-pix-tube';
const IMG = '/pix-tube';
const HERO_IMAGE = `${IMG}/simulation-fete.webp`;
const CITY_ASSETS = 'https://olmcbqiojczhupspzedo.supabase.co/storage/v1/object/public/vitrine-assets/villes';

export const metadata: Metadata = {
  title: 'Show de lumière synchronisé : 12 Pix Tube 360 pilotés à la seconde',
  description:
    "Douze tubes de lumière sans fil autour d'une voiture, d'une scène ou d'une salle, qui battent, montent et s'éteignent ensemble, calés sur votre vidéo ou votre jeu. Dévoilement, soirée d'entreprise, quiz.",
  keywords: [
    'show lumière événement entreprise',
    'dévoilement voiture show lumière',
    'location Pix Tube 360',
    'tubes LED sans fil événement',
    'Pix Tube 360 Phocea Light',
    'SoloLink DMX sans fil',
    'lumière synchronisée vidéo',
  ],
  alternates: {
    canonical: PAGE_URL,
    languages: { fr: PAGE_URL },
  },
  openGraph: {
    title: 'Show de lumière synchronisé · 12 tubes, une seule main | iDkom',
    description: 'Le noir. Un battement. Puis douze tubes de lumière qui racontent la même histoire, à la seconde près.',
    url: PAGE_URL,
    siteName: 'iDkom',
    locale: 'fr_FR',
    type: 'website',
    images: [{ url: `https://www.idkom.fr${HERO_IMAGE}`, width: 1600, height: 900, alt: 'Douze tubes de lumière en couronne autour d’une voiture, dans le noir (simulation)' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Show de lumière synchronisé · 12 tubes, une seule main | iDkom',
    description: 'Le noir. Un battement. Puis douze tubes de lumière qui racontent la même histoire, à la seconde près.',
  },
};

export const revalidate = 3600;

// Place des tubes dans les captures de la télécommande (pixels de la capture d'origine) :
// des tubes vivants sont dessinés par-dessus, avec les mêmes effets sur le téléphone et sur le Mac.
const TUBES_MAC: Tube[] = Array.from({ length: 12 }, (_, i) => ({ x: 104 + 117.09 * i, y: 382, w: 24, h: 200 }));
const LIBELLE_MAC = { x: 798, y: 964, w: 480, h: 44, base: 997, taille: 31, fond: 'rgb(22,26,34)' };
const rangees = (y1: number, y2: number): Tube[] =>
  [y1, y2].flatMap((y) => Array.from({ length: 6 }, (_, c) => ({ x: 108 + 182.4 * c, y: y - 2, w: 42, h: 286 })));
const TUBES_TEL_AMBIANCES = rangees(1617, 2100);
const TUBES_TEL_TUBES = rangees(183, 666);

const moments = [
  {
    icon: 'solar:heart-pulse-linear',
    title: 'Le cœur',
    effet: 'coeur' as Effet,
    text: 'La salle est presque noire. Un battement part du capot et court d’un tube à l’autre. Personne ne parle plus.',
  },
  {
    icon: 'solar:round-arrow-up-linear',
    title: 'La montée',
    effet: 'montee' as Effet,
    text: 'Les douze tubes se remplissent ensemble, de bas en haut, pendant que la musique grandit.',
  },
  {
    icon: 'solar:refresh-circle-linear',
    title: 'Le tour de piste',
    effet: 'comete' as Effet,
    text: 'Une comète fait le tour de la voiture, de plus en plus vite. Les regards la suivent.',
  },
  {
    icon: 'solar:hourglass-line-linear',
    title: 'Le compte à rebours',
    effet: 'rebours' as Effet,
    text: 'La jauge se vide. Dans les dernières secondes, tout s’affole. Puis le noir complet.',
  },
  {
    icon: 'solar:flashlight-on-linear',
    title: 'La révélation',
    effet: 'revelation' as Effet,
    text: 'Trois éclairs, et le blanc jaillit du milieu des tubes. Ce que vous aviez à montrer est là, en pleine lumière.',
  },
  {
    icon: 'solar:confetti-minimalistic-linear',
    title: 'La fête',
    effet: 'fete' as Effet,
    text: 'Vos couleurs tournent autour de la scène, en rythme. On peut s’approcher, trinquer, prendre des photos.',
  },
];

const usages = [
  {
    icon: 'solar:wheel-linear',
    title: 'Un dévoilement',
    text: 'Une voiture, une machine, un produit sous sa housse. La lumière fait monter l’attente, s’éteint, puis révèle. Tout part de votre film ou de votre bande-son.',
  },
  {
    icon: 'solar:cup-star-linear',
    title: 'Un quiz, un blind test',
    text: 'Les tubes comptent les secondes de la question, retiennent leur souffle, puis fêtent la bonne réponse aux couleurs de l’équipe gagnante.',
    href: '/animations/pulse',
    cta: 'Découvrir PULSE',
  },
  {
    icon: 'solar:stars-minimalistic-linear',
    title: 'Une soirée, un village de Noël',
    text: 'Une ambiance par moment : l’accueil, le discours, le cocktail, la piste. Vos couleurs, à votre rythme, changées d’un geste.',
    href: '/seminaire-soiree-entreprise',
    cta: 'Organiser une soirée',
  },
];

const coulisses = [
  {
    icon: 'solar:battery-charge-minimalistic-linear',
    title: 'Aucun câble',
    text: 'Chaque tube a sa batterie et reçoit ses ordres par les airs. Rien ne traîne au sol, on les pose où la scène les demande.',
  },
  {
    icon: 'solar:tuning-2-linear',
    title: '96 points de lumière',
    text: 'Un tube, c’est 1,44 m de lumière découpé en huit segments. Douze tubes : 96 points que l’on allume un par un, trente fois par seconde.',
  },
  {
    icon: 'solar:cloud-rain-linear',
    title: 'Dedans comme dehors',
    text: 'Les tubes ne craignent pas la pluie. Un parvis, une cour, une terrasse en décembre : ils suivent.',
  },
  {
    icon: 'solar:clapperboard-play-linear',
    title: 'Calés sur votre vidéo',
    text: 'On écrit la lumière sur le film, top par top. Si la vidéo avance, recule ou se met en pause, les tubes font pareil.',
  },
];

const faqs = [
  {
    question: 'Faut-il une salle dans le noir ?',
    answer:
      'Non, mais plus la salle est sombre, plus l’effet est fort. Dans un hall éclairé, les tubes restent bien visibles : on choisit alors des couleurs franches et des mouvements amples. On regarde le lieu avec vous avant d’écrire.',
  },
  {
    question: 'Combien de temps tiennent les tubes ?',
    answer:
      'Une soirée entière sur batterie. On les charge à l’atelier, on arrive avec les douze prêts, et on repart avec.',
  },
  {
    question: 'Peut-on caler la lumière sur notre film ou notre musique ?',
    answer:
      'Oui, c’est le cœur du métier. Vous nous donnez la vidéo ou la bande-son, on écrit la lumière dessus, puis on vous montre le résultat en simulation 3D avant le jour J. Les retouches se font à ce moment-là, pas sur place.',
  },
  {
    question: 'Qui pilote pendant l’événement ?',
    answer:
      'Nous. Un technicien iDkom installe, lance et suit le show. Pour une soirée, l’animateur change d’ambiance depuis son téléphone, d’un seul geste.',
  },
  {
    question: 'Peut-on louer les tubes sans le show ?',
    answer:
      'Oui. Les douze Pix Tube 360 se louent aussi pour habiller un lieu : une couleur, une respiration lente, un arc-en-ciel. On vient les poser et les régler.',
  },
  {
    question: 'Quel est ce matériel, exactement ?',
    answer:
      'Douze Pix Tube 360 de Phocea Light, pilotés sans fil par un boîtier SoloLink. La télécommande, elle, est faite maison : c’est ce qui nous permet d’écrire une lumière pour chaque événement plutôt que de choisir dans une liste d’effets.',
  },
  {
    question: 'Vous vous déplacez où ?',
    answer:
      'L’atelier est à Montbéliard. Belfort, Mulhouse, Besançon et toute la Franche-Comté sont à côté ; pour le reste de la France, on en parle.',
  },
];

export default async function ShowLumierePixTubePage() {
  const data = await getHomepageData();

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
              <span className="text-zinc-300">Show de lumière</span>
            </nav>

            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="animate-fade-in-up">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#ff2d55]/10 border border-[#ff2d55]/20 text-sm text-[#ff2d55] mb-6">
                  <Icon icon="solar:lightbulb-bolt-linear" width={18} />
                  Dévoilement · soirée · quiz
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                  Le noir. Un battement.
                  <br />
                  <span className="gradient-text">Puis la lumière.</span>
                  <span className="block mt-3 text-2xl md:text-3xl font-semibold text-zinc-300">
                    Douze tubes, une seule histoire
                  </span>
                </h1>
                <p className="text-lg text-zinc-400 mb-4 max-w-xl leading-relaxed">
                  La salle s&apos;éteint. Autour de la voiture, une lueur se met à battre comme un cœur. Elle monte,
                  elle tourne, elle s&apos;affole, elle disparaît. Trois secondes de noir. Et tout s&apos;allume en
                  blanc, au moment exact où la musique repart.
                </p>
                <p className="text-zinc-500 mb-8 max-w-xl leading-relaxed">
                  C&apos;est un show de lumière écrit pour votre événement : douze tubes sans fil, posés où vous
                  voulez, qui jouent ensemble à la seconde près. Sur votre film, sur votre musique, ou sur le jeu de la
                  soirée.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Link
                    prefetch={false}
                    href="/contact"
                    className="group px-8 py-4 rounded-full gradient-bg font-medium text-white hover:shadow-lg hover:shadow-[#7928ca]/25 transition-all duration-300 inline-flex items-center"
                  >
                    Parler de votre événement
                    <Icon icon="solar:arrow-right-linear" className="ml-2 group-hover:translate-x-1 transition-transform" width={20} />
                  </Link>
                  <a
                    href="#simulation"
                    className="px-8 py-4 rounded-full bg-white/5 border border-white/10 font-medium text-white hover:bg-white/10 transition-all duration-300 inline-flex items-center"
                  >
                    <Icon icon="solar:play-circle-linear" className="mr-2" width={20} />
                    Voir les tubes jouer
                  </a>
                </div>
              </div>

              <div className="relative animate-fade-in-up delay-200">
                <div className="aspect-[16/9] rounded-3xl bg-black border border-white/10 overflow-hidden relative">
                  <Image
                    src={HERO_IMAGE}
                    alt="Douze tubes de lumière bleus, violets et roses en couronne autour d’une voiture, dans le noir (simulation 3D)"
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                  <iframe
                    src="/pix-tube/simulation.html?nu=1"
                    title="Douze tubes de lumière synchronisés autour d’une voiture (simulation 3D)"
                    loading="lazy"
                    tabIndex={-1}
                    className="hidden lg:block absolute inset-0 w-full h-full"
                  />
                </div>
                <div className="absolute -bottom-6 left-4 sm:-left-6 p-4 rounded-2xl bg-zinc-900/90 backdrop-blur-sm border border-white/10 shadow-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center">
                      <Icon icon="solar:lightbulb-bolt-linear" className="text-white" width={24} />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white">12 tubes</p>
                      <p className="text-xs text-zinc-500">sans fil, à la seconde près</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Simulation */}
        <section id="simulation" className="py-20 px-6 border-y border-white/5 bg-zinc-900/30 scroll-mt-24">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Regardez-les <span className="gradient-text">jouer ensemble</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                Une voiture dans le noir, douze tubes en couronne, un écran géant, cinquante-quatre secondes, la musique à fond : lumière, image, son et voix tombent ensemble. Ce que vous voyez ici est
                calculé exactement comme ce que reçoivent les vrais tubes : c&apos;est aussi comme ça que l&apos;on vous
                montre votre show avant le jour J.
              </p>
            </div>
            <div className="max-w-5xl mx-auto">
              <div className="relative aspect-[4/5] sm:aspect-video rounded-3xl overflow-hidden border border-white/10 bg-black">
                <iframe
                  src="/pix-tube/simulation.html"
                  title="Simulation 3D : douze Pix Tube 360 synchronisés autour d’une voiture"
                  loading="lazy"
                  className="absolute inset-0 w-full h-full"
                />
              </div>
              <p className="mt-4 text-center text-sm text-zinc-500">
                Simulation 3D, voiture volontairement neutre. En haut de la démo : 1, activez le son, 2, démarrez le show. Vous pouvez aussi cliquer sur un moment pour y aller ·{' '}
                <a href="/pix-tube/simulation.html" target="_blank" rel="noopener" className="text-[#ff2d55] hover:underline">
                  ouvrir en grand
                </a>
              </p>
            </div>
          </div>
        </section>

        {/* Les six moments */}
        <section className="py-24 px-6 bg-gradient-to-b from-transparent via-[#7928ca]/5 to-transparent">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16 animate-fade-in-up">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Une lumière qui <span className="gradient-text">raconte quelque chose</span>
              </h2>
              <p className="text-zinc-400 max-w-2xl mx-auto">
                Pas une guirlande qui clignote : des moments, dans un ordre, avec un début et une fin.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {moments.map((m, index) => (
                <div
                  key={m.title}
                  className="relative p-8 rounded-3xl bg-zinc-900/50 backdrop-blur-sm border border-white/10 animate-fade-in-up"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <span className="absolute top-6 right-6 text-5xl font-bold text-white/5">{index + 1}</span>
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#ff2d55]/20 to-[#7928ca]/20 border border-white/10 flex items-center justify-center mb-5">
                    <Icon icon={m.icon} className="text-white" width={28} />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">{m.title}</h3>
                  <p className="text-zinc-500 text-sm leading-relaxed">{m.text}</p>
                  <div className="mt-6 rounded-2xl bg-black/60 border border-white/5 px-3">
                    <TubesCanvas width={360} height={84} effet={m.effet} halo={9} className="w-full h-auto block" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Usages */}
        <section className="py-24 px-6">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Autour d&apos;une voiture, <span className="gradient-text">ou de toute une salle</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed mb-8">
                Les mêmes douze tubes changent de rôle d&apos;un événement à l&apos;autre. En couronne pour un
                dévoilement, en rang le long d&apos;une allée, de part et d&apos;autre d&apos;une scène.
              </p>
              <ul className="space-y-6">
                {usages.map((u) => (
                  <li key={u.title} className="flex items-start gap-4">
                    <span className="flex-shrink-0 w-11 h-11 rounded-xl bg-[#ff2d55]/10 border border-[#ff2d55]/20 flex items-center justify-center">
                      <Icon icon={u.icon} className="text-[#ff2d55]" width={22} />
                    </span>
                    <span>
                      <span className="block font-semibold text-white">{u.title}</span>
                      <span className="block text-sm text-zinc-500 leading-relaxed">{u.text}</span>
                      {u.href && (
                        <Link prefetch={false} href={u.href} className="inline-flex items-center gap-1 mt-1 text-sm text-[#ff2d55] hover:underline">
                          {u.cta} <Icon icon="solar:arrow-right-linear" width={14} />
                        </Link>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <figure>
              <div className="grid grid-cols-2 gap-4">
                <div className="relative aspect-[3/4] rounded-3xl overflow-hidden border border-white/10">
                  <Image
                    src={`${CITY_ASSETS}/mulhouse-cite-du-train-tables-tubes-lumiere.webp`}
                    alt="Tables dressées pour une soirée d’entreprise à la Cité du Train de Mulhouse, tubes de lumière roses le long des voitures anciennes"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 50vw, 25vw"
                  />
                </div>
                <div className="relative aspect-[3/4] rounded-3xl overflow-hidden border border-white/10">
                  <Image
                    src={`${CITY_ASSETS}/mulhouse-cite-du-train-locomotive-tubes-lumiere.webp`}
                    alt="Tubes de lumière iDkom alignés le long d’une locomotive à vapeur à la Cité du Train de Mulhouse"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 50vw, 25vw"
                  />
                </div>
              </div>
              <figcaption className="mt-4 text-center text-sm text-zinc-500">
                Cité du Train, Mulhouse : les tubes le long des quais, avant l&apos;arrivée des invités.
              </figcaption>
            </figure>
          </div>
        </section>

        {/* La télécommande */}
        <section className="py-24 px-6 border-y border-white/5 bg-zinc-900/30">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Toute la salle <span className="gradient-text">dans une main</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                Pendant la soirée, l&apos;animateur a ses ambiances sous le pouce : une touche par moment, à vos
                couleurs, préparées avec vous avant le jour J. Et quand le jeu s&apos;en mêle, la lumière réagit toute
                seule : une arrivée, une bonne réponse, une victoire.
              </p>
            </div>

            <div className="grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 flex justify-center gap-4 sm:gap-6">
                {[
                  { tubes: TUBES_TEL_AMBIANCES, couper: 2306, src: `${IMG}/appli-telephone-ambiances.webp`, alt: 'Télécommande Pulse Lumière sur téléphone : six ambiances d’une soirée (Accueil, Cocktail, Discours, Le compte à rebours, Révélation, Piste de danse) et l’aperçu des tubes' },
                  { tubes: TUBES_TEL_TUBES, couper: 0, src: `${IMG}/appli-telephone-tubes.webp`, alt: 'Télécommande Pulse Lumière sur téléphone : aperçu en direct des douze tubes, couleurs et effets' },
                ].map((p, i) => (
                  <div
                    key={p.src}
                    className={`relative w-[46%] max-w-[230px] aspect-[390/844] rounded-[2rem] overflow-hidden border-4 border-zinc-800 bg-black shadow-2xl shadow-[#7928ca]/20 ${i === 1 ? 'mt-10' : ''}`}
                  >
                    <Image src={p.src} alt={p.alt} fill className="object-cover" sizes="230px" />
                    <TubesCanvas width={1170} height={2532} tubes={p.tubes} couperSous={p.couper || undefined} fond="#0b0809" halo={26} className="absolute inset-0 w-full h-full object-cover" />
                  </div>
                ))}
              </div>
              <div className="lg:col-span-7">
                <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-black/50">
                  <Image
                    src={`${IMG}/appli-pulse-lumiere-mac.webp`}
                    alt="Pulse Lumière sur le Mac de régie : en marche, boîtier SoloLink relié, aperçu des douze tubes en arc-en-ciel, événement relié et journal"
                    width={1520}
                    height={1384}
                    className="w-full h-auto"
                    sizes="(max-width: 1024px) 100vw, 55vw"
                  />
                  <TubesCanvas width={1520} height={1384} tubes={TUBES_MAC} forme="carres" ecart={4.5} fond="rgb(7,8,11)" libelle={LIBELLE_MAC} halo={14} className="absolute inset-0 w-full h-full" />
                </div>
              </div>
            </div>
            <p className="mt-8 text-center text-sm text-zinc-500">
              Pulse Lumière, notre télécommande maison, sur le téléphone de l&apos;animateur et sur le Mac de régie.
              Écrans réels, soirée d&apos;exemple : les tubes y bougent comme pendant une soirée, et les deux écrans montrent la même chose au même instant.
            </p>
          </div>
        </section>

        {/* En coulisses */}
        <section className="py-24 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-start">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                  En coulisses : <span className="gradient-text">un seul boîtier</span>
                </h2>
                <p className="text-zinc-400 leading-relaxed mb-4">
                  Nos tubes sont des Pix Tube 360 de Phocea Light. Ils sont pilotés sans fil par un boîtier SoloLink,
                  branché sur le Mac de régie. À lui seul, il parle aux douze
                  tubes en même temps.
                </p>
                <p className="text-zinc-500 leading-relaxed mb-4">
                  Ce matériel, d&apos;autres l&apos;ont. Ce que l&apos;on y ajoute, c&apos;est la main : nous avons
                  écrit notre propre télécommande pour dire à chaque segment de chaque tube quoi faire, à chaque
                  instant. C&apos;est ce qui permet de suivre un film au dixième de seconde, ou de faire réagir la
                  salle à un jeu.
                </p>
                <p className="text-zinc-500 leading-relaxed">
                  Vous n&apos;avez rien à connaître de tout ça. Vous nous dites ce que vous voulez faire ressentir, on
                  s&apos;occupe du reste.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {coulisses.map((c) => (
                  <div key={c.title} className="p-6 rounded-2xl bg-zinc-900/50 border border-white/10">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#ff2d55]/20 to-[#7928ca]/20 border border-white/10 flex items-center justify-center mb-4">
                      <Icon icon={c.icon} className="text-white" width={22} />
                    </div>
                    <h3 className="font-semibold text-white mb-2">{c.title}</h3>
                    <p className="text-sm text-zinc-500 leading-relaxed">{c.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-24 px-6 bg-zinc-900/30">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16 animate-fade-in-up">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Questions <span className="gradient-text">fréquentes</span>
              </h2>
              <p className="text-zinc-400">La salle, la batterie, votre film, la location : les réponses courtes.</p>
            </div>

            <div className="space-y-4">
              {faqs.map((faq) => (
                <details key={faq.question} className="group rounded-2xl bg-zinc-900/50 border border-white/10 overflow-hidden">
                  <summary className="flex items-center justify-between cursor-pointer p-6 text-white font-medium hover:bg-white/5 transition-colors">
                    <span className="pr-4">{faq.question}</span>
                    <Icon
                      icon="solar:alt-arrow-down-linear"
                      className="flex-shrink-0 transition-transform duration-300 group-open:rotate-180 text-zinc-500"
                      width={20}
                    />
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
              Qu&apos;est-ce que vous voulez <span className="gradient-text">faire apparaître</span>&nbsp;?
            </h2>
            <p className="text-zinc-400 mb-8 max-w-2xl mx-auto">
              Dites-nous ce qu&apos;il y a sous la housse, où ça se passe et à quelle date. On revient avec une idée
              de lumière et un prix.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                prefetch={false}
                href="/contact"
                className="group px-10 py-5 rounded-full gradient-bg font-semibold text-lg text-white hover:shadow-xl hover:shadow-[#7928ca]/30 transition-all duration-300 inline-flex items-center"
              >
                Parler de votre événement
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

      {/* Fil d'Ariane */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'iDkom', item: 'https://www.idkom.fr' },
              { '@type': 'ListItem', position: 2, name: 'Animations', item: 'https://www.idkom.fr/animations' },
              { '@type': 'ListItem', position: 3, name: 'Show de lumière', item: PAGE_URL },
            ],
          }),
        }}
      />

      {/* FAQ */}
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

      {/* Service */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: 'Show de lumière synchronisé avec 12 Pix Tube 360',
            description:
              "Show de lumière écrit pour un événement d'entreprise : douze tubes de lumière sans fil (Pix Tube 360 de Phocea Light, pilotés par un boîtier SoloLink) synchronisés sur une vidéo, une musique ou un jeu. Dévoilement de véhicule ou de produit, soirée, quiz. Location des tubes possible.",
            serviceType: "Mise en lumière et animation d'événements d'entreprise",
            url: PAGE_URL,
            image: `https://www.idkom.fr${HERO_IMAGE}`,
            provider: { '@id': 'https://www.idkom.fr/#localbusiness' },
            areaServed: [
              { '@type': 'AdministrativeArea', name: 'Franche-Comté' },
              { '@type': 'Country', name: 'France' },
            ],
          }),
        }}
      />

      <FooterServer site={data.site} social={data.social} />
    </>
  );
}
