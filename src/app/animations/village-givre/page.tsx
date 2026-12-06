import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import AmbientBackground from '@/components/AmbientBackground';
import ProjetCard from '@/components/ProjetCard';
import { getHomepageData, getProjetBySlug, type Projet } from '@/lib/api';

// Page concept « Village Givré » (déc. 2026) : le goûter d'entreprise servi dans un village d'échoppes.
// Cibles : « arbre de Noël entreprise », « goûter de Noël entreprise », « animation arbre de Noël CSE »,
// « animation gourmande entreprise ». Photos du premier village, monté le 5 déc. 2026 : ni le client,
// ni l'organisateur, ni les artisans ne sont nommés (prestation en marque blanche).
// Les toiles ne portent rien de Noël : le village se remonte tout l'hiver.
// Route statique : elle passe devant /animations/[slug] ; la ligne cms_animations « village-givre »
// ne sert qu'à la liste /animations et au sitemap.

const PAGE_URL = 'https://www.idkom.fr/animations/village-givre';
const ASSETS = 'https://olmcbqiojczhupspzedo.supabase.co/storage/v1/object/public/vitrine-assets/animations';
const HERO_IMAGE = `${ASSETS}/village-givre-echoppe.webp`;
const OG_IMAGE = `${ASSETS}/village-givre-og.webp`;
const REEL_VIDEO = `${ASSETS}/village-givre-reel.mp4`;
const REEL_POSTER = `${ASSETS}/village-givre-confiserie.webp`;

export const metadata: Metadata = {
  title: "Arbre de Noël d'entreprise : le Village Givré, un goûter en échoppes",
  description:
    "Quatre échoppes givrées, une banquise de bonbons éclairée par dessous, des bûches, des manalas et des brownies servis par notre équipe : le goûter de votre arbre de Noël devient un village.",
  keywords: [
    'arbre de Noël entreprise',
    'goûter de Noël entreprise',
    'animation arbre de Noël CSE',
    'animation Noël entreprise',
    'animation gourmande entreprise',
    'village de Noël entreprise',
    'goûter enfants arbre de Noël',
  ],
  alternates: {
    canonical: PAGE_URL,
    languages: { fr: PAGE_URL },
  },
  openGraph: {
    title: 'Le Village Givré · le goûter de votre arbre de Noël devient un village | iDkom',
    description: 'Le Noël qui fait fondre petits et grands.',
    url: PAGE_URL,
    siteName: 'iDkom',
    locale: 'fr_FR',
    type: 'website',
    images: [{ url: OG_IMAGE, width: 1600, height: 900, alt: 'Le Village Givré : une échoppe, la banquise de bonbons et les brochettes de fruits' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Le Village Givré · le goûter de votre arbre de Noël devient un village | iDkom',
    description: 'Le Noël qui fait fondre petits et grands.',
  },
};

export const revalidate = 3600;

const PROJECT_SLUGS = [
  'ag-credit-mutuel-belfort-centre-kinepolis-saynetes-quiz-bar-a-goodies',
  'revival-90-seminaire-orange-domaine-les-12-ponts',
  'operation-103-escape-game-credit-mutuel-belfort-sud',
];

const echoppes = [
  {
    title: 'La Boulangerie',
    text: "Les manalas, ces petits bonshommes briochés, nature ou au chocolat. Et les bûches, framboise ou chocolat, coupées à la part devant vous.",
    image: 'village-givre-buches.webp',
    alt: "À la Boulangerie du Village Givré, une bûche est coupée à la part sur le comptoir en bois brûlé",
  },
  {
    title: 'La Confiserie',
    text: "Les sucettes plantées dans la glace, les bonbons dans les blocs de la banquise, les brochettes de fruits et les clémentines dans leur caisse.",
    image: 'village-givre-banquise.webp',
    alt: 'La banquise de la Confiserie : des blocs de glace bleus éclairés par dessous, garnis de sucettes et de bonbons',
  },
  {
    title: 'Le Comptoir salé',
    text: "Les bretzels garnis, les petits pains, les toasts : de quoi tenir jusqu'au dîner, pour ceux qui ne jurent que par le salé.",
    image: 'village-givre-bretzels.webp',
    alt: 'Le Comptoir salé du Village Givré : bretzels garnis et petits pains sur des planches en bois',
  },
  {
    title: 'La Fabrique à brownies',
    text: "Un brownie, puis on choisit ce qu'on met dessus : pâte à cookie, éclats de chocolat, bonbons. Les enfants reviennent. Les parents aussi.",
    image: 'village-givre-brownies.webp',
    alt: 'La Fabrique à brownies : des parts de brownie en barquette et les bacs de garnitures',
  },
];

const details = [
  {
    icon: 'solar:snowflake-linear',
    title: 'La banquise',
    text: "Des blocs de glace bleue, dessinés puis fabriqués à l'atelier, éclairés par dessous. Les sucettes y tiennent debout toutes seules.",
  },
  {
    icon: 'solar:lightbulb-bolt-linear',
    title: 'La lumière',
    text: "Des guirlandes d'une échoppe à sa voisine, des tubes de lumière entre les comptoirs, et un totem lumineux de deux mètres pour se repérer de loin.",
  },
  {
    icon: 'solar:chef-hat-linear',
    title: 'Les tabliers',
    text: "Ceux qui servent portent l'écusson du village. Même les photos de famille prises au comptoir ont l'air d'avoir été prévues.",
  },
  {
    icon: 'solar:star-fall-linear',
    title: 'Rien de Noël sur les toiles',
    text: "Du givre, de la neige, des étagères gourmandes. La touche de Noël vient des bonnets et des sapins : le village se remonte aussi pour vos vœux de janvier.",
  },
];

const steps = [
  {
    icon: 'solar:map-linear',
    title: 'Votre plan de salle',
    description:
      "Vous nous envoyez le plan du lieu. On y place le village à l'échelle : par où entrent les invités, où passe le service, ce qu'on voit en poussant la porte.",
  },
  {
    icon: 'solar:box-minimalistic-linear',
    title: 'La visite avant la fête',
    description:
      "Vous recevez une balade en 3D dans votre salle, à hauteur d'adulte et à hauteur d'enfant. On déplace une échoppe en deux minutes, tant que rien n'est monté.",
  },
  {
    icon: 'solar:cup-hot-linear',
    title: 'Les gourmandises',
    description:
      "On compose le goûter avec vous, à la pièce et par personne. Tout est préparé par des artisans de la région, et arrive au frais dans notre remorque.",
  },
  {
    icon: 'solar:sledgehammer-linear',
    title: 'Le montage',
    description:
      "On arrive avec les échoppes, les toiles, la lumière et le plan de montage. Quand vos premiers invités poussent la porte, les comptoirs sont garnis.",
  },
  {
    icon: 'solar:hand-heart-linear',
    title: 'Le service',
    description:
      "Notre équipe sert à chaque échoppe, regarnit, et se met à genoux quand il faut pour entendre la commande d'un client de quatre ans.",
  },
  {
    icon: 'solar:moon-stars-linear',
    title: 'Le soir même',
    description:
      "On démonte et on remballe. Il reste des photos, et des enfants qui redemandent quand revient le village.",
  },
];

const gallery = [
  { image: 'village-givre-confiserie.webp', alt: 'La Confiserie du Village Givré, guirlandes allumées, banquise garnie sur le comptoir' },
  { image: 'village-givre-brochettes.webp', alt: 'Les brochettes de fruits frais devant la Confiserie' },
  { image: 'village-givre-manalas.webp', alt: 'Des manalas briochés sur leur planche, devant la toile des bûches' },
  { image: 'village-givre-boulangerie.webp', alt: 'La Boulangerie du Village Givré vue de côté, avec ses tubes de lumière' },
  { image: 'village-givre-clementines.webp', alt: 'La caisse en bois brûlé des clémentines et mandarines' },
  { image: 'village-givre-accueil.webp', alt: "Le tapis rouge, les mascottes et le totem lumineux du Village Givré à l'entrée" },
];

const faqs = [
  {
    question: 'Pour combien de personnes ?',
    answer:
      "Le premier village a reçu 221 invités, 122 adultes et 99 enfants, avec quatre échoppes et plus de 1 100 pièces servies. Pour un groupe plus grand, on ajoute des échoppes.",
  },
  {
    question: 'Quelle place faut-il ?',
    answer:
      "Une échoppe mesure 2 mètres de large, 1 mètre de profondeur et 2,50 mètres de haut, et il faut 60 centimètres derrière pour le service. Un hall d'accueil suffit : on vous le montre sur votre plan avant de monter quoi que ce soit.",
  },
  {
    question: 'Qui fournit les gourmandises ?',
    answer:
      "Nous. Le salé, les manalas, les bûches et les brownies sont préparés par des artisans de la région, les quantités se décident avec vous. La liste des allergènes est affichée aux échoppes.",
  },
  {
    question: 'Qui sert ?',
    answer: "Notre équipe, en tablier, du premier invité au dernier brownie. Vous n'avez personne à mobiliser.",
  },
  {
    question: 'Faut-il une cuisine sur place ?',
    answer:
      "Non. Tout arrive prêt, au frais dans une remorque réfrigérée. Il nous faut quelques prises de courant ordinaires pour la lumière.",
  },
  {
    question: 'Est-ce réservé à Noël ?',
    answer:
      "Non. Les toiles montrent du givre et de la neige, rien de Noël : le village se remonte pour des vœux, une galette, une inauguration d'hiver. En décembre, les bonnets et les sapins font le reste.",
  },
  {
    question: 'Peut-on y ajouter nos couleurs ?',
    answer:
      "Oui. Les toiles sont imprimées : on peut glisser votre logo sur les bandeaux, donner un nom à une échoppe ou en créer une cinquième autour de votre métier.",
  },
  {
    question: 'Et le reste de la fête ?',
    answer:
      "Le village s'occupe du goûter. Jeux, quiz, photo avec le père Noël, lumière : on peut aussi s'en charger, ou travailler avec l'organisateur que vous avez déjà choisi.",
  },
  {
    question: 'Où vous déplacez-vous ?',
    answer:
      "L'atelier est à Montbéliard, le premier village s'est monté en Alsace. On vient chez vous partout en France.",
  },
  {
    question: 'Combien de temps à l’avance faut-il réserver ?',
    answer:
      "Le village est prêt. Ce qui prend du temps, c'est le plan de votre salle et les commandes aux artisans : prévenez-nous un mois avant, et plus tôt encore pour un samedi de décembre.",
  },
];

async function getProjects(): Promise<Projet[]> {
  const results = await Promise.all(PROJECT_SLUGS.map((slug) => getProjetBySlug(slug).catch(() => null)));
  return results.filter((p): p is Projet => p !== null);
}

export default async function VillageGivrePage() {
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
              <span className="text-zinc-300">Village Givré</span>
            </nav>

            <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-12 items-center">
              <div className="animate-fade-in-up">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#9BE0FA]/10 border border-[#9BE0FA]/25 text-sm text-[#9BE0FA] mb-6">
                  <Icon icon="solar:snowflake-linear" width={18} />
                  Arbre de Noël · goûter d&apos;entreprise
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                  Le Village Givré
                  <br />
                  <span className="gradient-text">le goûter devient un village</span>
                  <span className="block mt-3 text-2xl md:text-3xl font-semibold text-zinc-300">
                    pour votre arbre de Noël d&apos;entreprise
                  </span>
                </h1>
                <p className="text-lg text-zinc-400 mb-4 max-w-xl leading-relaxed">
                  La porte s&apos;ouvre, et les enfants ne courent pas vers une table à tréteaux. Ils s&apos;arrêtent.
                  Devant eux, quatre échoppes couvertes de givre, des guirlandes, une banquise qui s&apos;allume par
                  dessous, et quelqu&apos;un en tablier qui leur demande : « Chocolat ou framboise ? »
                </p>
                <p className="text-zinc-500 mb-8 max-w-xl leading-relaxed">
                  Le Village Givré, c&apos;est le goûter de votre arbre de Noël, servi comme dans une rue de marché :
                  on le dessine dans votre salle, on apporte les gourmandises, on monte, on sert et on remballe.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Link
                    prefetch={false}
                    href="/contact"
                    className="group px-8 py-4 rounded-full gradient-bg font-medium text-white hover:shadow-lg hover:shadow-[#7928ca]/25 transition-all duration-300 inline-flex items-center"
                  >
                    Installer le village chez vous
                    <Icon icon="solar:arrow-right-linear" className="ml-2 group-hover:translate-x-1 transition-transform" width={20} />
                  </Link>
                  <a
                    href="#film"
                    className="px-8 py-4 rounded-full bg-white/5 border border-white/10 font-medium text-white hover:bg-white/10 transition-all duration-300 inline-flex items-center"
                  >
                    <Icon icon="solar:play-circle-linear" className="mr-2" width={20} />
                    Voir le film · 46 s
                  </a>
                </div>
              </div>

              <div className="relative animate-fade-in-up delay-200 max-w-md mx-auto w-full">
                <div className="aspect-[3/4] rounded-3xl bg-gradient-to-br from-zinc-800/50 to-zinc-900/50 border border-white/10 overflow-hidden relative">
                  <Image
                    src={HERO_IMAGE}
                    alt="Une échoppe du Village Givré : façade bleu glacier, stalactites, écusson du village et tubes de lumière de chaque côté"
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 1024px) 100vw, 40vw"
                  />
                </div>
                <div className="absolute -bottom-6 left-4 sm:-left-6 p-4 rounded-2xl bg-zinc-900/90 backdrop-blur-sm border border-white/10 shadow-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center">
                      <Icon icon="solar:users-group-two-rounded-linear" className="text-white" width={24} />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white">221 invités</p>
                      <p className="text-xs text-zinc-500">petits et grands, au premier village</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Chiffres */}
        <section className="py-12 px-6 border-y border-white/5 bg-zinc-900/30">
          <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              ['4', 'échoppes gourmandes'],
              ['24', 'toiles imprimées'],
              ['12', 'tubes de lumière'],
              ['1 100', 'pièces servies, et plus'],
            ].map(([n, label]) => (
              <div key={label}>
                <p className="text-4xl md:text-5xl font-bold gradient-text">{n}</p>
                <p className="mt-2 text-sm text-zinc-500">{label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Les échoppes */}
        <section className="py-24 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16 animate-fade-in-up">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Quatre échoppes, <span className="gradient-text">quatre gourmandises</span>
              </h2>
              <p className="text-zinc-400 max-w-2xl mx-auto">
                On ne fait pas la queue devant un buffet : on se promène, on compare, on y retourne.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {echoppes.map((e, index) => (
                <div
                  key={e.title}
                  className="rounded-3xl bg-zinc-900/50 backdrop-blur-sm border border-white/10 overflow-hidden animate-fade-in-up"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="relative aspect-[3/4]">
                    <Image
                      src={`${ASSETS}/${e.image}`}
                      alt={e.alt}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-white mb-2">{e.title}</h3>
                    <p className="text-zinc-500 text-sm leading-relaxed">{e.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Le film */}
        <section id="film" className="py-20 px-6 border-y border-white/5 bg-zinc-900/30 scroll-mt-24">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            <div className="max-w-xs mx-auto w-full">
              <div className="relative aspect-[9/16] rounded-3xl overflow-hidden border border-white/10 bg-black">
                <video
                  className="absolute inset-0 w-full h-full"
                  controls
                  playsInline
                  preload="none"
                  poster={REEL_POSTER}
                  aria-label="Le Village Givré en images, 46 secondes"
                >
                  <source src={REEL_VIDEO} type="video/mp4" />
                </video>
              </div>
              <p className="mt-4 text-center text-sm text-zinc-500">46 secondes · mettez le son</p>
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Les détails <span className="gradient-text">qu&apos;on remarque</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed mb-8">
                Un village, ça ne tient pas à la taille des cabanes. Ça tient aux choses qu&apos;un enfant montre du
                doigt, et qu&apos;un parent prend en photo.
              </p>
              <ul className="space-y-5">
                {details.map((item) => (
                  <li key={item.title} className="flex items-start gap-4">
                    <span className="flex-shrink-0 w-11 h-11 rounded-xl bg-[#9BE0FA]/10 border border-[#9BE0FA]/25 flex items-center justify-center">
                      <Icon icon={item.icon} className="text-[#9BE0FA]" width={22} />
                    </span>
                    <span>
                      <span className="block font-semibold text-white">{item.title}</span>
                      <span className="block text-sm text-zinc-500 leading-relaxed">{item.text}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Avant la fête : 3D et plan de montage */}
        <section className="py-24 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Vous visitez le village <span className="gradient-text">avant qu&apos;il existe</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                Personne n&apos;aime découvrir le jour même qu&apos;une échoppe bouche l&apos;escalier. On part du plan
                de votre salle, on y pose le village à ses vraies dimensions, et vous vous y promenez depuis votre
                bureau. Le jour du montage, chaque toile sait déjà où elle va.
              </p>
            </div>
            <div className="grid lg:grid-cols-2 gap-6">
              <figure className="rounded-3xl bg-zinc-900/50 border border-white/10 overflow-hidden">
                <div className="relative aspect-[16/9]">
                  <Image
                    src={`${ASSETS}/village-givre-3d.webp`}
                    alt="Simulation 3D : les échoppes du Village Givré placées dans le hall, vues depuis la porte d'entrée"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </div>
                <figcaption className="p-6">
                  <span className="block font-semibold text-white mb-1">La balade en 3D</span>
                  <span className="block text-sm text-zinc-500 leading-relaxed">
                    Le hall modélisé d&apos;après le plan de l&apos;architecte, les échoppes à l&apos;échelle : ce que
                    verront vos invités en entrant.
                  </span>
                </figcaption>
              </figure>
              <figure className="rounded-3xl bg-zinc-900/50 border border-white/10 overflow-hidden">
                <div className="relative aspect-[16/9] bg-white">
                  <Image
                    src={`${ASSETS}/village-givre-plan-montage.webp`}
                    alt="Plan de montage du Village Givré : les quatre échoppes et la place de chacune des 24 toiles"
                    fill
                    className="object-contain"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </div>
                <figcaption className="p-6">
                  <span className="block font-semibold text-white mb-1">Le plan de montage</span>
                  <span className="block text-sm text-zinc-500 leading-relaxed">
                    Sept pages : quelle toile sur quel cadre, dans quel ordre. Le genre de document que personne ne
                    voit, et qui fait qu&apos;on est prêts à l&apos;heure.
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* Déroulé */}
        <section className="py-24 px-6 bg-gradient-to-b from-transparent via-[#7928ca]/5 to-transparent">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16 animate-fade-in-up">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                De votre plan de salle <span className="gradient-text">au dernier brownie</span>
              </h2>
              <p className="text-zinc-400 max-w-2xl mx-auto">Vous choisissez la date. On s&apos;occupe du reste.</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {steps.map((step, index) => (
                <div
                  key={step.title}
                  className="relative p-8 rounded-3xl bg-zinc-900/50 backdrop-blur-sm border border-white/10 animate-fade-in-up"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <span className="absolute top-6 right-6 text-5xl font-bold text-white/5">{index + 1}</span>
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#ff2d55]/20 to-[#7928ca]/20 border border-white/10 flex items-center justify-center mb-5">
                    <Icon icon={step.icon} className="text-white" width={28} />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">{step.title}</h3>
                  <p className="text-zinc-500 text-sm leading-relaxed">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Galerie */}
        <section className="py-24 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-white">
                  Le premier village, <span className="gradient-text">un samedi de décembre</span>
                </h2>
                <p className="text-zinc-500 mt-2">En Alsace, le 5 décembre 2026, de 14 h à 17 h 30.</p>
              </div>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {gallery.map((g) => (
                <div key={g.image} className="relative aspect-[3/4] rounded-3xl overflow-hidden border border-white/10">
                  <Image
                    src={`${ASSETS}/${g.image}`}
                    alt={g.alt}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 50vw, 33vw"
                  />
                </div>
              ))}
            </div>
            <div className="mt-6 relative aspect-[4/3] md:aspect-[21/9] rounded-3xl overflow-hidden border border-white/10">
              <Image
                src={`${ASSETS}/village-givre-equipe.webp`}
                alt="Trois membres de l'équipe en bonnet de Noël et tablier Village Givré, devant les échoppes"
                fill
                className="object-cover object-[center_30%]"
                sizes="100vw"
              />
            </div>
          </div>
        </section>

        {/* Toute l'année */}
        <section className="py-16 px-6">
          <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-br from-[#9BE0FA]/10 via-[#7928ca]/10 to-transparent border border-white/10 p-8 md:p-12 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
              Votre Noël d&apos;entreprise mérite son village.
            </h2>
            <p className="text-zinc-400 max-w-2xl mx-auto mb-6">
              Et vos vœux de janvier aussi. On ajoute une échoppe à votre nom, un quiz qui fait jouer toute la salle,
              la lumière qui suit la musique : le village n&apos;est que le début de la fête.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                prefetch={false}
                href="/seminaire-soiree-entreprise"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full gradient-bg font-medium text-white hover:shadow-lg hover:shadow-[#7928ca]/25 transition-all"
              >
                Séminaires et soirées d&apos;entreprise
                <Icon icon="solar:arrow-right-linear" width={18} />
              </Link>
              <Link
                prefetch={false}
                href="/animations/pulse"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-white/10 font-medium text-white hover:bg-white/10 transition-all"
              >
                PULSE, le jeu qui fait jouer toute la salle
                <Icon icon="solar:arrow-right-linear" width={18} />
              </Link>
            </div>
          </div>
        </section>

        {/* Réalisations */}
        {projets.length > 0 && (
          <section className="py-24 px-6 bg-zinc-900/30">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                <div>
                  <h2 className="text-3xl md:text-4xl font-bold text-white">
                    D&apos;autres moments <span className="gradient-text">d&apos;entreprise</span>
                  </h2>
                  <p className="text-zinc-500 mt-2">Assemblées, séminaires, journées d&apos;équipe : ce qui s&apos;est déjà joué.</p>
                </div>
                <Link
                  prefetch={false}
                  href="/realisations"
                  className="text-sm text-zinc-400 hover:text-white transition-colors flex items-center gap-2 group"
                >
                  Toutes les réalisations
                  <Icon icon="solar:arrow-right-linear" className="group-hover:translate-x-1 transition-transform" width={16} />
                </Link>
              </div>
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
              <p className="text-zinc-400">Effectif, place, gourmandises, service : les réponses courtes.</p>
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
              Le Noël qui fait fondre <span className="gradient-text">petits et grands</span>
            </h2>
            <p className="text-zinc-400 mb-8 max-w-2xl mx-auto">
              Dites-nous combien vous serez, où et quel jour. On revient avec le village dessiné dans votre salle, et
              un prix.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                prefetch={false}
                href="/contact"
                className="group px-10 py-5 rounded-full gradient-bg font-semibold text-lg text-white hover:shadow-xl hover:shadow-[#7928ca]/30 transition-all duration-300 inline-flex items-center"
              >
                Installer le village chez vous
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
              { '@type': 'ListItem', position: 3, name: 'Village Givré', item: PAGE_URL },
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

      {/* Film */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'VideoObject',
            name: "Le Village Givré · le goûter d'arbre de Noël d'entreprise en échoppes",
            description:
              "Quatre échoppes givrées, une banquise de bonbons lumineuse, des bûches, des manalas et des brownies : le premier Village Givré en 46 secondes.",
            thumbnailUrl: [REEL_POSTER, OG_IMAGE],
            uploadDate: '2026-12-06',
            duration: 'PT46S',
            contentUrl: REEL_VIDEO,
            publisher: { '@id': 'https://www.idkom.fr/#localbusiness' },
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
            name: "Village Givré, goûter d'arbre de Noël d'entreprise en échoppes",
            description:
              "Goûter d'entreprise servi dans un village de quatre échoppes décorées de givre : salé, manalas, bûches, brownies, confiserie sur banquise lumineuse. Implantation en 3D dans la salle, montage, service et démontage par l'équipe iDkom.",
            serviceType: "Animation gourmande pour arbre de Noël et événement d'entreprise",
            url: PAGE_URL,
            image: OG_IMAGE,
            provider: { '@id': 'https://www.idkom.fr/#localbusiness' },
            areaServed: [{ '@type': 'Country', name: 'France' }],
          }),
        }}
      />

      <FooterServer site={data.site} social={data.social} />
    </>
  );
}
