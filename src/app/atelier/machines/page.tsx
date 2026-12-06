import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import AmbientBackground from '@/components/AmbientBackground';
import Counter from '@/components/Counter';
import PorteCleRealisations from '@/components/PorteCleRealisations';
import MachineArt, { HeroStage, type MachineKind } from '@/components/machines/MachineArt';
import Reveal from '@/components/machines/Reveal';
import styles from '@/components/machines/machines.module.css';
import { getHomepageData } from '@/lib/api';

// Page « Nos machines » (déc. 2026) : le parc de l'atelier (impression 3D, laser, impression
// couleur et textile) et des pièces qui en sont sorties. Les visuels des pièces sont des photos
// de Christophe quand on en a (banquise, boîte 103, planche gravée, cartes en tilleul), sinon des
// rendus de nos modèles 3D, annoncés comme tels. Le QR de la planche est flouté (il ouvre le jeu).
// Aucun client en marque blanche n'est nommé.

const PAGE_URL = 'https://www.idkom.fr/atelier/machines';
const ASSETS = 'https://olmcbqiojczhupspzedo.supabase.co/storage/v1/object/public/vitrine-assets/animations';

export const metadata: Metadata = {
  title: "Nos machines : impression 3D, laser et impression couleur à l'atelier",
  description:
    "Trois imprimantes 3D, deux lasers, une imprimante couleur et une presse textile : à l'atelier iDkom, on dessine la pièce le matin et on la tient dans la main le soir.",
  keywords: [
    'impression 3D Montbéliard',
    'gravure laser Montbéliard',
    'objet personnalisé entreprise',
    'porte-clés personnalisés',
    'impression UV sur objet',
    'marquage textile',
    'atelier de fabrication événementiel',
  ],
  alternates: { canonical: PAGE_URL, languages: { fr: PAGE_URL } },
  openGraph: {
    title: "Nos machines · ce qu'on fabrique à l'atelier | iDkom",
    description: 'Une idée le matin, une pièce dans la main le soir.',
    url: PAGE_URL,
    siteName: 'iDkom',
    locale: 'fr_FR',
    type: 'website',
  },
};

export const revalidate = 3600;

type Machine = {
  name: string;
  count?: string;
  family: string;
  kind: MachineKind;
  color: string;
  pitch: string;
  uses: string[];
  specs: string[];
};

const machines: Machine[] = [
  {
    name: 'Snapmaker U1',
    count: '× 2',
    family: 'Impression 3D',
    kind: 'u1',
    color: '#ff2d55',
    pitch:
      "Quatre têtes, quatre couleurs dans la même pièce. Ce sont elles qui tournent la nuit pendant qu'on dort.",
    uses: ['Porte-clés à vos couleurs', 'Décors de buffet', "Pièces d'atelier sur mesure"],
    specs: ['4 couleurs par pièce', 'jusqu’à 27 × 27 × 27 cm', 'PLA et PETG'],
  },
  {
    name: 'Bambu Lab A1 + AMS lite',
    family: 'Impression 3D',
    kind: 'a1',
    color: '#ff2d55',
    pitch:
      "La troisième imprimante, celle qu'on lance quand les deux autres sont prises. Quatre bobines, des couleurs franches.",
    uses: ["Accessoires de jeu et d'escape game", 'Petites séries', 'Prototypes du jour'],
    specs: ['4 couleurs par pièce', 'jusqu’à 25 × 25 × 25 cm'],
  },
  {
    name: 'xTool F2 Ultra UV',
    family: 'Laser',
    kind: 'f2',
    color: '#7928ca',
    pitch:
      "Elle grave et elle découpe à froid : le bois reste clair, le trait reste fin. Elle sait même graver à l'intérieur du verre.",
    uses: ['Cartes de jeu en tilleul', 'Planches et trophées gravés', 'Verre et cristal'],
    specs: ['gravure et découpe', 'bois, acrylique, verre', 'plateau 20 × 20 cm, 20 × 50 en continu'],
  },
  {
    name: 'xTool F1 Lite',
    count: 'la verte',
    family: 'Laser',
    kind: 'f1',
    color: '#7928ca',
    pitch:
      "Petite, rapide, elle part avec nous. Un prénom gravé devant vous en quelques secondes, et il est à vous.",
    uses: ['Pics à burger au logo', 'Petits objets en bois', 'Gravure en direct pendant une soirée'],
    specs: ['gravure express', 'se transporte sur vos événements'],
  },
  {
    name: 'xTool O1 Omni',
    family: 'Impression couleur',
    kind: 'o1',
    color: '#00d4ff',
    pitch:
      "Elle imprime en couleur directement sur l'objet : bois, verre, métal, acrylique. Votre visuel, pas un autocollant.",
    uses: ['Objets à vos couleurs', 'Plaques et signalétique', 'Motifs prêts à poser sur le textile'],
    specs: ['impression couleur directe', 'objets et textile'],
  },
  {
    name: 'Presse à chaud xTool',
    family: 'Textile',
    kind: 'presse',
    color: '#00d4ff',
    pitch:
      "Le dernier geste : le motif passe sur le tissu et n'en bouge plus. Un tee-shirt d'équipe, à l'unité ou par dizaines.",
    uses: ['Tee-shirts', 'Tote bags', "Tenues d'équipe pour vos soirées"],
    specs: ['marquage à chaud', "à l'unité ou en série"],
  },
];

type Piece = {
  title: string;
  machine: string;
  text: string;
  image: string;
  alt: string;
  kind: 'Photo' | 'Modèle 3D' | 'Aperçu';
  fit?: 'cover' | 'contain';
  href?: string;
  hrefLabel?: string;
};

const pieces: Piece[] = [
  {
    title: 'La banquise du Village Givré',
    machine: 'Snapmaker U1',
    text: "Des blocs de glace bleue, éclairés par dessous. Les sucettes y tiennent debout toutes seules, et les enfants s'arrêtent devant.",
    image: `${ASSETS}/village-givre-banquise.webp`,
    alt: 'La banquise de la Confiserie du Village Givré : des blocs de glace bleus éclairés par dessous, garnis de sucettes et de bonbons',
    kind: 'Photo',
    href: '/animations/village-givre',
    hrefLabel: 'Voir le Village Givré',
  },
  {
    title: 'Les porte-clés',
    machine: 'Snapmaker U1',
    text: "Votre logo en relief, vos couleurs, un par invité si vous voulez. C'est la pièce qu'on fabrique le plus, et on ne s'en lasse pas.",
    image: '/pro/r-creditmutuel.webp',
    alt: 'Porte-clé goutte bleu au logo rouge en relief',
    kind: 'Modèle 3D',
    fit: 'contain',
    href: '/porte-cles-nfc',
    hrefLabel: 'Voir les porte-clés',
  },
  {
    title: "La boîte de l'Opération 103",
    machine: 'Bambu Lab A1',
    text: "Dans un square, quelqu'un « perd » une clé. Quatre équipes ouvrent le cadenas, soulèvent le couvercle, et le jeu repart.",
    image: '/machines/boite-photo.webp',
    alt: "Boîte à cadenas bleue imprimée en 3D, le lion de Belfort, la citadelle et le titre Opération 103 incrustés en jaune dans le couvercle",
    kind: 'Photo',
    href: '/animations/operation-103',
    hrefLabel: "Voir l'Opération 103",
  },
  {
    title: 'Les cartes en tilleul',
    machine: 'xTool F2 Ultra UV',
    text: "Onze personnages gravés dans le bois pour une soirée quiz. On les garde en main toute la soirée, et on repart avec.",
    image: '/machines/cartes-photo.webp',
    alt: 'Deux cartes gravées dans le tilleul, posées sur une table : la Voyante et sa boule de cristal, l’Illusionniste et son chapeau',
    kind: 'Photo',
  },
  {
    title: 'Le casier à molettes',
    machine: 'Snapmaker U1',
    text: "Vingt-cinq molettes de stand par casier, comptées d'un coup d'œil, sans qu'elles se cognent. Le montage commence mieux.",
    image: '/machines/casier.webp',
    alt: 'Casier gris imprimé en 3D contenant vingt-cinq molettes, avec sa plaque à hublots',
    kind: 'Modèle 3D',
    fit: 'contain',
  },
  {
    title: 'Le support de tringle',
    machine: 'Snapmaker U1',
    text: "Il s'accroche sans outil dans les trous du cadre et porte le rideau à l'arrière de nos échoppes. On pousse, on laisse descendre, c'est tenu.",
    image: '/machines/tringle-clair.webp',
    alt: 'Support de tringle à rideau imprimé en 3D, avec ses deux ergots et son anneau',
    kind: 'Modèle 3D',
    fit: 'contain',
  },
];

const planche: Piece = {
  title: 'La planche gravée',
  machine: 'xTool F2 Ultra UV',
  text: "Le lion, la citadelle et la date du jeu, gravés dans le bambou. Le souvenir qu'on ressort à chaque apéro.",
  image: '/machines/planche-gravee.webp',
  alt: 'Planche à découper en bambou gravée du lion de Belfort sous la citadelle, avec le titre Opération 103 et la date du 4 décembre 2026',
  kind: 'Photo',
};

const comptoir: Piece = {
  title: 'La banquise, côté comptoir',
  machine: 'Snapmaker U1',
  text: "Des bacs pour les bonbons, des icebergs pour les sucettes, des blocs juste pour le décor : chacun a été dessiné pour ce comptoir-là.",
  image: '/machines/banquise-comptoir.webp',
  alt: 'Le comptoir du Village Givré : une tour de brochettes de fruits et, derrière, les blocs de glace bleus garnis de bonbons et de sucettes',
  kind: 'Photo',
  href: '/animations/village-givre',
  hrefLabel: 'Voir le Village Givré',
};

const aussi = [
  'Pics à burger gravés',
  'Porte-clés aux initiales des invités',
  'Talismans en trois couleurs',
  'Cartes « mot secret » en bois',
  'Totems lumineux de table',
  'Gabarits et pièces de montage',
];

const etapes = [
  {
    icon: 'solar:chat-round-dots-linear',
    title: 'Vous racontez',
    text: "Un logo, une idée, un problème à régler sur votre stand. Un croquis sur un coin de nappe suffit.",
  },
  {
    icon: 'solar:pen-new-square-linear',
    title: 'On dessine',
    text: 'La pièce existe en 3D avant d’exister en vrai. Vous la voyez, on ajuste.',
  },
  {
    icon: 'solar:hand-stars-linear',
    title: 'On fabrique, vous essayez',
    text: "Un premier exemplaire sort de l'atelier. S'il vous plaît, on lance la série.",
  },
];

const matieres = [
  'PLA', 'PETG translucide', 'Tilleul', 'Bambou', 'Acrylique', 'Verre', 'Cristal', 'Coton', 'Métal', 'Contreplaqué',
];

const teintes = ['#00d4ff', '#2b74ea', '#d9b382', '#ff2d55', '#8c9099', '#7928ca'];

function Etiquette({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[11px] uppercase tracking-widest px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm border border-white/10 text-zinc-300">
      {children}
    </span>
  );
}

export default async function MachinesPage() {
  const data = await getHomepageData();
  const [banquise, porteCles, boite, cartes, casier, tringle] = pieces;
  const petites = [boite, planche, porteCles, casier];

  return (
    <>
      <AmbientBackground />
      <NavbarServer />

      <main className="relative z-10 min-h-screen overflow-x-clip">
        {/* Hero */}
        <section className="pt-32 pb-20 px-6">
          <div className="max-w-7xl mx-auto">
            <nav className="flex items-center gap-2 text-sm text-zinc-500 mb-10" aria-label="Fil d'Ariane">
              <Link prefetch={false} href="/" className="hover:text-white transition-colors">Accueil</Link>
              <Icon icon="solar:arrow-right-linear" width={14} />
              <Link prefetch={false} href="/atelier" className="hover:text-white transition-colors">L&apos;Atelier</Link>
              <Icon icon="solar:arrow-right-linear" width={14} />
              <span className="text-zinc-300">Nos machines</span>
            </nav>

            <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-12 items-center">
              <div className="animate-fade-in-up">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#ff2d55]/10 border border-[#ff2d55]/25 text-sm text-[#ff2d55] mb-6">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff2d55] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ff2d55]" />
                  </span>
                  Ça tourne en ce moment, à Montbéliard
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold text-white leading-[1.05] mb-6">
                  Nos machines
                  <span className="block gradient-text mt-2">Une idée le matin, une pièce le soir.</span>
                </h1>
                <p className="text-lg text-zinc-400 mb-4 max-w-xl leading-relaxed">
                  Il y a ce moment qu&apos;on aime : vous prenez la pièce dans la main, vous la retournez, et vous
                  dites « ah oui, c&apos;est exactement ça ». Pour y arriver vite, on a installé à l&apos;atelier de quoi
                  imprimer, graver, découper et marquer nous-mêmes.
                </p>
                <p className="text-zinc-500 mb-8 max-w-xl leading-relaxed">
                  Un porte-clé pour chaque invité, un accessoire d&apos;escape game, un décor de buffet, la pièce qui
                  manquait à un stand : tout part d&apos;ici.
                </p>
                <div className="flex flex-wrap gap-4">
                  <a
                    href="#pieces"
                    className="group px-8 py-4 rounded-full gradient-bg font-medium text-white hover:shadow-lg hover:shadow-[#7928ca]/25 transition-all duration-300 inline-flex items-center"
                  >
                    Voir ce qui en sort
                    <Icon icon="solar:arrow-down-linear" className="ml-2 group-hover:translate-y-1 transition-transform" width={20} />
                  </a>
                  <a
                    href="#machines"
                    className="px-8 py-4 rounded-full bg-white/5 border border-white/10 font-medium text-white hover:bg-white/10 transition-all duration-300 inline-flex items-center"
                  >
                    Faire le tour des machines
                  </a>
                </div>
              </div>

              <div className="relative animate-fade-in-up delay-200 max-w-xl mx-auto w-full">
                <div
                  className={`absolute -inset-8 rounded-full blur-3xl ${styles.halo}`}
                  style={{ background: 'radial-gradient(closest-side, rgba(121,40,202,0.35), rgba(255,45,85,0.12), transparent)' }}
                />
                <div className="relative aspect-[52/44]">
                  <HeroStage />
                </div>
                <div className={`absolute top-6 -left-2 sm:-left-6 px-4 py-3 rounded-2xl bg-zinc-900/90 backdrop-blur-sm border border-white/10 shadow-xl ${styles.flotte}`}>
                  <p className="text-xl font-bold text-white">4 couleurs</p>
                  <p className="text-xs text-zinc-500">dans la même pièce</p>
                </div>
                <div className={`absolute bottom-8 -right-2 sm:-right-4 px-4 py-3 rounded-2xl bg-zinc-900/90 backdrop-blur-sm border border-white/10 shadow-xl ${styles.flotteLent}`}>
                  <p className="text-xl font-bold text-white">0,2 mm</p>
                  <p className="text-xs text-zinc-500">la couche, une par une</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Ruban des matières */}
        <section className="py-6 border-y border-white/5 bg-zinc-900/30" aria-label="Les matières qu'on travaille">
          <div className={`overflow-hidden ${styles.rubanMasque}`}>
            <div className={styles.ruban}>
              {[...matieres, ...matieres].map((m, i) => (
                <span key={i} className="flex items-center gap-6 pr-6 text-lg md:text-2xl font-semibold text-zinc-600 whitespace-nowrap" aria-hidden={i >= matieres.length}>
                  {m}
                  <span className="inline-block w-2 h-2 rounded-full gradient-bg" />
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Chiffres */}
        <section className="py-16 px-6">
          <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {([
              [7, "machines à l'atelier"],
              [3, 'imprimantes 3D'],
              [2, 'lasers'],
              [4, 'couleurs dans une même pièce'],
            ] as [number, string][]).map(([n, label]) => (
              <div key={label}>
                <Counter target={n} duration={1200} className="text-5xl md:text-6xl font-bold gradient-text" />
                <p className="mt-2 text-sm text-zinc-500">{label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Les machines */}
        <section className="py-20 px-6 scroll-mt-24" id="machines">
          <div className="max-w-7xl mx-auto">
            <Reveal className="max-w-2xl mb-14">
              <p className="text-sm uppercase tracking-widest text-[#ff2d55] mb-3">Le tour de l&apos;atelier</p>
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">
                Sept machines, <span className="gradient-text">chacune son geste</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                On vous les présente comme on présenterait l&apos;équipe : par ce qu&apos;elles savent faire pour vous.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {machines.map((m, i) => (
                <Reveal key={m.name} delay={(i % 3) * 110} className="h-full">
                  <article
                    className={`${styles.carte} h-full rounded-3xl bg-zinc-950 flex flex-col overflow-hidden`}
                    style={{ '--teinte': m.color } as React.CSSProperties}
                  >
                    <div
                      className="relative h-52 border-b border-white/5"
                      style={{ background: `radial-gradient(70% 90% at 50% 100%, ${m.color}2e, transparent 70%), #0a0a0d` }}
                    >
                      <div className="absolute inset-0 bg-grid opacity-40" />
                      <div className="absolute inset-0 p-4">
                        <MachineArt kind={m.kind} />
                      </div>
                      <span
                        className="absolute top-4 right-4 text-[11px] uppercase tracking-widest px-3 py-1 rounded-full border bg-black/50 backdrop-blur-sm"
                        style={{ color: m.color, borderColor: `${m.color}55` }}
                      >
                        {m.family}
                      </span>
                    </div>
                    <div className="p-7 flex flex-col flex-1">
                      <h3 className="text-2xl font-semibold text-white mb-3">
                        {m.name}
                        {m.count && (
                          <span
                            className="ml-3 align-middle text-xs font-medium px-2.5 py-1 rounded-full"
                            style={{ color: m.color, backgroundColor: `${m.color}1f` }}
                          >
                            {m.count}
                          </span>
                        )}
                      </h3>
                      <p className="text-zinc-400 leading-relaxed mb-5">{m.pitch}</p>
                      <ul className="space-y-2 mb-6">
                        {m.uses.map((u) => (
                          <li key={u} className="flex items-start gap-2 text-sm text-zinc-300">
                            <Icon icon="solar:check-circle-linear" width={18} className="mt-0.5 shrink-0" style={{ color: m.color }} />
                            {u}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-auto flex flex-wrap gap-2 pt-5 border-t border-white/5">
                        {m.specs.map((s) => (
                          <span key={s} className="text-xs px-2.5 py-1 rounded-full bg-white/5 text-zinc-500">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Les pièces */}
        <section className="py-24 px-6 bg-zinc-900/30 border-y border-white/5 scroll-mt-24" id="pieces">
          <div className="max-w-7xl mx-auto">
            <Reveal className="max-w-2xl mb-14">
              <p className="text-sm uppercase tracking-widest text-[#00d4ff] mb-3">Sorties de l&apos;atelier</p>
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">
                Ce qu&apos;elles ont fabriqué <span className="gradient-text">ces dernières semaines</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                Certaines ont fait briller des yeux, d&apos;autres nous font juste gagner dix minutes à chaque
                montage. On les aime toutes.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* La banquise, en grand */}
              <Reveal className="md:col-span-2 lg:row-span-2">
                <Link
                  prefetch={false}
                  href={banquise.href!}
                  className="group relative block h-full min-h-[460px] rounded-3xl overflow-hidden border border-white/10"
                >
                  <Image
                    src={banquise.image}
                    alt={banquise.alt}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                  <div className="absolute top-4 left-4"><Etiquette>{banquise.kind}</Etiquette></div>
                  <div className="absolute bottom-0 left-0 right-0 p-7 md:p-9">
                    <p className="text-xs uppercase tracking-widest text-[#00d4ff] mb-2">{banquise.machine}</p>
                    <h3 className="text-2xl md:text-4xl font-bold text-white mb-3">{banquise.title}</h3>
                    <p className="text-zinc-300 leading-relaxed max-w-lg">{banquise.text}</p>
                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-white group-hover:gap-3 transition-all">
                      {banquise.hrefLabel}
                      <Icon icon="solar:arrow-right-linear" width={16} />
                    </span>
                  </div>
                </Link>
              </Reveal>

              {/* Les quatre pièces en modèle 3D */}
              {petites.map((p, i) => {
                const teinte = teintes[i + 1];
                const contenu = (
                  <>
                    <div
                      className="relative h-44"
                      style={{ background: `radial-gradient(60% 70% at 50% 55%, ${teinte}40, transparent 72%), #000` }}
                    >
                      <Image
                        src={p.image}
                        alt={p.alt}
                        fill
                        className={
                          p.fit === 'contain'
                            ? 'object-contain p-4 mix-blend-screen transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-2'
                            : 'object-cover transition-transform duration-700 group-hover:scale-110'
                        }
                        sizes="(max-width: 768px) 100vw, 25vw"
                      />
                      <div className="absolute top-3 left-3"><Etiquette>{p.kind}</Etiquette></div>
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <p className="text-xs uppercase tracking-widest mb-2" style={{ color: teinte }}>{p.machine}</p>
                      <h3 className="text-lg font-semibold text-white mb-2">{p.title}</h3>
                      <p className="text-sm text-zinc-400 leading-relaxed">{p.text}</p>
                      {p.href && (
                        <span className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-white group-hover:gap-3 transition-all">
                          {p.hrefLabel}
                          <Icon icon="solar:arrow-right-linear" width={16} />
                        </span>
                      )}
                    </div>
                  </>
                );
                const classes = `${styles.carte} group h-full rounded-3xl overflow-hidden bg-zinc-950 flex flex-col`;
                return (
                  <Reveal key={p.title} delay={(i % 2) * 110} className="h-full">
                    {p.href ? (
                      <Link prefetch={false} href={p.href} className={classes} style={{ '--teinte': teinte } as React.CSSProperties}>
                        {contenu}
                      </Link>
                    ) : (
                      <article className={classes} style={{ '--teinte': teinte } as React.CSSProperties}>
                        {contenu}
                      </article>
                    )}
                  </Reveal>
                );
              })}

              {/* Les cartes en tilleul : la photo à gauche, l'histoire à droite */}
              <Reveal className="md:col-span-2">
                <article className="group h-full rounded-3xl overflow-hidden border border-white/10 bg-[#12151f] grid sm:grid-cols-2">
                  <div className="relative min-h-[240px]">
                    <Image
                      src={cartes.image}
                      alt={cartes.alt}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, 30vw"
                    />
                    <div className="absolute top-4 left-4"><Etiquette>{cartes.kind}</Etiquette></div>
                  </div>
                  <div className="p-7 flex flex-col justify-center">
                    <p className="text-xs uppercase tracking-widest text-[#d9b382] mb-2">{cartes.machine}</p>
                    <h3 className="text-2xl font-bold text-white mb-3">{cartes.title}</h3>
                    <p className="text-zinc-300 leading-relaxed">{cartes.text}</p>
                  </div>
                </article>
              </Reveal>

              {/* La banquise, côté comptoir */}
              <Reveal delay={110} className="md:col-span-2">
                <Link
                  prefetch={false}
                  href={comptoir.href!}
                  className="group relative block h-full min-h-[300px] rounded-3xl overflow-hidden border border-white/10"
                >
                  <Image
                    src={comptoir.image}
                    alt={comptoir.alt}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />
                  <div className="absolute top-4 left-4"><Etiquette>{comptoir.kind}</Etiquette></div>
                  <div className="absolute bottom-0 left-0 right-0 p-7">
                    <p className="text-xs uppercase tracking-widest text-[#00d4ff] mb-2">{comptoir.machine}</p>
                    <h3 className="text-2xl font-bold text-white mb-2">{comptoir.title}</h3>
                    <p className="text-zinc-300 leading-relaxed max-w-lg">{comptoir.text}</p>
                  </div>
                </Link>
              </Reveal>

              {/* Le support de tringle */}
              <Reveal className="h-full">
                <article
                  className={`${styles.carte} group h-full rounded-3xl overflow-hidden bg-zinc-950 flex flex-col`}
                  style={{ '--teinte': '#7928ca' } as React.CSSProperties}
                >
                  <div className="relative h-44" style={{ background: 'radial-gradient(60% 70% at 50% 55%, #7928ca40, transparent 72%), #000' }}>
                    <Image
                      src={tringle.image}
                      alt={tringle.alt}
                      fill
                      className="object-contain p-4 mix-blend-screen transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-2"
                      sizes="(max-width: 768px) 100vw, 25vw"
                    />
                    <div className="absolute top-3 left-3"><Etiquette>{tringle.kind}</Etiquette></div>
                  </div>
                  <div className="p-6">
                    <p className="text-xs uppercase tracking-widest mb-2 text-[#b98cf0]">{tringle.machine}</p>
                    <h3 className="text-lg font-semibold text-white mb-2">{tringle.title}</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">{tringle.text}</p>
                  </div>
                </article>
              </Reveal>

              {/* Et aussi */}
              <Reveal delay={110} className="md:col-span-1 lg:col-span-3">
                <div className="h-full rounded-3xl p-8 border border-white/10 bg-gradient-to-br from-[#ff2d55]/10 via-[#7928ca]/10 to-[#00d4ff]/10 flex flex-col justify-center">
                  <p className="text-sm uppercase tracking-widest text-zinc-400 mb-2">Et aussi</p>
                  <h3 className="text-2xl font-bold text-white mb-6">Tout ça est passé par ici</h3>
                  <div className="flex flex-wrap gap-3">
                    {aussi.map((a) => (
                      <span key={a} className="px-4 py-2 rounded-full bg-black/40 border border-white/10 text-zinc-200 text-sm">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Les porte-clés qui défilent */}
        <section className="py-24">
          <Reveal className="max-w-7xl mx-auto px-6 mb-10 text-center">
            <p className="text-sm uppercase tracking-widest text-[#ff2d55] mb-3">La pièce fétiche</p>
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">
              Un porte-clé, <span className="gradient-text">et c&apos;est le vôtre</span>
            </h2>
            <p className="text-zinc-400 leading-relaxed max-w-xl mx-auto">
              Votre logo en relief, vos couleurs, parfois les initiales de chaque invité. Chacun repart avec le sien
              dans la poche.
            </p>
          </Reveal>
          <PorteCleRealisations />
          <div className="text-center mt-8">
            <Link prefetch={false} href="/porte-cles-nfc" className="inline-flex items-center gap-2 text-sm font-medium text-white hover:gap-3 transition-all">
              Tout savoir sur les porte-clés
              <Icon icon="solar:arrow-right-linear" width={16} />
            </Link>
          </div>
        </section>

        {/* Comment ça se passe */}
        <section className="py-24 px-6 border-t border-white/5">
          <div className="max-w-7xl mx-auto">
            <Reveal>
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-16 text-center leading-tight">
                De votre idée à la pièce, <span className="gradient-text">en trois temps</span>
              </h2>
            </Reveal>
            <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="hidden md:block absolute top-10 left-[16%] right-[16%] h-px bg-gradient-to-r from-[#ff2d55] via-[#7928ca] to-[#00d4ff] opacity-50" />
              {etapes.map((e, i) => (
                <Reveal key={e.title} delay={i * 140}>
                  <div className="relative text-center px-4">
                    <div className="relative mx-auto w-20 h-20 rounded-2xl gradient-bg flex items-center justify-center mb-6 shadow-lg shadow-[#7928ca]/30">
                      <Icon icon={e.icon} className="text-white" width={34} />
                      <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-black border border-white/20 text-xs font-bold text-white flex items-center justify-center">
                        {i + 1}
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-3">{e.title}</h3>
                    <p className="text-zinc-400 leading-relaxed max-w-xs mx-auto">{e.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="pb-24 px-6">
          <Reveal>
            <div className="relative max-w-5xl mx-auto rounded-[2rem] p-10 md:p-16 overflow-hidden text-center border border-white/10 bg-zinc-950">
              <div
                className={`absolute -top-32 left-1/2 -translate-x-1/2 w-[720px] h-[420px] rounded-full blur-3xl ${styles.halo}`}
                style={{ background: 'radial-gradient(closest-side, rgba(255,45,85,0.28), rgba(121,40,202,0.18), transparent)' }}
              />
              <div className="relative">
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">
                  Vous avez une pièce <span className="gradient-text">en tête ?</span>
                </h2>
                <p className="text-zinc-400 mb-8 max-w-xl mx-auto leading-relaxed">
                  Dites-nous ce qu&apos;elle doit faire et pour quand. On vous dit tout de suite si elle sort de nos
                  machines, et à quoi elle ressemblera.
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  <Link
                    prefetch={false}
                    href="/contact"
                    className="group px-8 py-4 rounded-full gradient-bg font-medium text-white hover:shadow-lg hover:shadow-[#7928ca]/25 transition-all duration-300 inline-flex items-center"
                  >
                    Parlons de votre pièce
                    <Icon icon="solar:arrow-right-linear" className="ml-2 group-hover:translate-x-1 transition-transform" width={20} />
                  </Link>
                  <Link
                    prefetch={false}
                    href="/atelier"
                    className="px-8 py-4 rounded-full bg-white/5 border border-white/10 font-medium text-white hover:bg-white/10 transition-all duration-300 inline-flex items-center"
                  >
                    Découvrir l&apos;atelier
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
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
              { '@type': 'ListItem', position: 2, name: "L'Atelier", item: 'https://www.idkom.fr/atelier' },
              { '@type': 'ListItem', position: 3, name: 'Nos machines', item: PAGE_URL },
            ],
          }),
        }}
      />

      <FooterServer site={data.site} social={data.social} />
    </>
  );
}
