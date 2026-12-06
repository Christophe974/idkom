import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import AmbientBackground from '@/components/AmbientBackground';
import { getHomepageData } from '@/lib/api';

// Page « Nos machines » (déc. 2026) : le parc de l'atelier (impression 3D, laser, impression
// couleur et textile) et des pièces qui en sont sorties. Les visuels des pièces sont des photos
// quand on en a (banquise du Village Givré), sinon des rendus de nos modèles 3D, annoncés comme tels.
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
  icon: string;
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
    icon: 'solar:box-minimalistic-linear',
    color: '#ff2d55',
    pitch:
      "Quatre têtes, quatre couleurs dans la même pièce. Ce sont elles qui tournent la nuit pendant qu'on dort.",
    uses: ['Porte-clés à vos couleurs', 'Décors de buffet', "Pièces d'atelier sur mesure"],
    specs: ['4 couleurs par pièce', 'jusqu’à 27 × 27 × 27 cm', 'PLA et PETG'],
  },
  {
    name: 'Bambu Lab A1 + AMS lite',
    family: 'Impression 3D',
    icon: 'solar:box-linear',
    color: '#ff2d55',
    pitch:
      "La troisième imprimante, celle qu'on lance quand les deux autres sont prises. Quatre bobines, des couleurs franches.",
    uses: ["Accessoires de jeu et d'escape game", 'Petites séries', 'Prototypes du jour'],
    specs: ['4 couleurs par pièce', 'jusqu’à 25 × 25 × 25 cm'],
  },
  {
    name: 'xTool F2 Ultra UV',
    family: 'Laser',
    icon: 'solar:magic-stick-3-linear',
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
    icon: 'solar:bolt-linear',
    color: '#7928ca',
    pitch:
      "Petite, rapide, elle part avec nous. Un prénom gravé devant vous en quelques secondes, et il est à vous.",
    uses: ['Pics à burger au logo', 'Petits objets en bois', 'Gravure en direct pendant une soirée'],
    specs: ['gravure express', 'se transporte sur vos événements'],
  },
  {
    name: 'xTool O1 Omni',
    family: 'Impression couleur',
    icon: 'solar:palette-linear',
    color: '#00d4ff',
    pitch:
      "Elle imprime en couleur directement sur l'objet : bois, verre, métal, acrylique. Votre visuel, pas un autocollant.",
    uses: ['Objets à vos couleurs', 'Plaques et signalétique', 'Motifs prêts à poser sur le textile'],
    specs: ['impression couleur directe', 'objets et textile'],
  },
  {
    name: 'Presse à chaud xTool',
    family: 'Textile',
    icon: 'solar:t-shirt-linear',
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
    image: '/machines/boite.webp',
    alt: "Boîte à cadenas bleue, couvercle incrusté en orange du lion de Belfort et du titre Opération 103",
    kind: 'Modèle 3D',
    fit: 'contain',
    href: '/animations/operation-103',
    hrefLabel: "Voir l'Opération 103",
  },
  {
    title: 'Les cartes en tilleul',
    machine: 'xTool F2 Ultra UV',
    text: "Onze personnages gravés dans le bois pour une soirée quiz. On les garde en main toute la soirée, et on repart avec.",
    image: '/machines/cartes-tilleul.webp',
    alt: 'Onze cartes de personnages gravées dans du tilleul : le groom, la voyante, le colonel, le chef de train',
    kind: 'Aperçu',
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
    image: '/machines/tringle.webp',
    alt: 'Support de tringle à rideau imprimé en 3D, avec ses deux ergots et son anneau',
    kind: 'Modèle 3D',
    fit: 'contain',
  },
];

const aussi = [
  'Pics à burger gravés',
  'Planches apéro gravées',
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

export default async function MachinesPage() {
  const data = await getHomepageData();

  return (
    <>
      <AmbientBackground />
      <NavbarServer />

      <main className="relative z-10 min-h-screen">
        {/* Hero */}
        <section className="pt-32 pb-16 px-6">
          <div className="max-w-7xl mx-auto">
            <nav className="flex items-center gap-2 text-sm text-zinc-500 mb-10" aria-label="Fil d'Ariane">
              <Link prefetch={false} href="/" className="hover:text-white transition-colors">Accueil</Link>
              <Icon icon="solar:arrow-right-linear" width={14} />
              <Link prefetch={false} href="/atelier" className="hover:text-white transition-colors">L&apos;Atelier</Link>
              <Icon icon="solar:arrow-right-linear" width={14} />
              <span className="text-zinc-300">Nos machines</span>
            </nav>

            <div className="max-w-3xl animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#ff2d55]/10 border border-[#ff2d55]/25 text-sm text-[#ff2d55] mb-6">
                <Icon icon="solar:settings-minimalistic-linear" width={18} />
                Fabriqué à l&apos;atelier, à Montbéliard
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                Nos machines
                <br />
                <span className="gradient-text">une idée le matin, une pièce le soir</span>
              </h1>
              <p className="text-lg text-zinc-400 mb-4 leading-relaxed">
                Il y a ce moment qu&apos;on aime : vous prenez la pièce dans la main, vous la retournez, et vous
                dites « ah oui, c&apos;est exactement ça ». Pour y arriver vite, on a installé à l&apos;atelier de quoi
                imprimer, graver, découper et marquer nous-mêmes.
              </p>
              <p className="text-zinc-500 leading-relaxed">
                Un porte-clé pour chaque invité, un accessoire d&apos;escape game, un décor de buffet, la pièce qui
                manquait à un stand : tout part d&apos;ici.
              </p>
            </div>
          </div>
        </section>

        {/* Chiffres */}
        <section className="py-12 px-6 border-y border-white/5 bg-zinc-900/30">
          <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              ['7', "machines à l'atelier"],
              ['3', 'imprimantes 3D'],
              ['2', 'lasers'],
              ['4', 'couleurs dans une même pièce'],
            ].map(([n, label]) => (
              <div key={label}>
                <p className="text-4xl md:text-5xl font-bold gradient-text">{n}</p>
                <p className="mt-2 text-sm text-zinc-500">{label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Les machines */}
        <section className="py-24 px-6" id="machines">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-2xl mb-14">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Sept machines, <span className="gradient-text">chacune son rôle</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                On vous les présente comme on présenterait l&apos;équipe : par ce qu&apos;elles savent faire pour vous.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {machines.map((m) => (
                <article
                  key={m.name}
                  className="bento-card rounded-2xl p-7 bg-zinc-900 border border-zinc-800 flex flex-col"
                >
                  <div className="flex items-start justify-between gap-4 mb-6">
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center border"
                      style={{ backgroundColor: `${m.color}1a`, borderColor: `${m.color}33` }}
                    >
                      <Icon icon={m.icon} width={28} style={{ color: m.color }} />
                    </div>
                    <span
                      className="text-xs uppercase tracking-widest px-3 py-1 rounded-full border"
                      style={{ color: m.color, borderColor: `${m.color}40` }}
                    >
                      {m.family}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">
                    {m.name}
                    {m.count && <span className="ml-2 text-sm font-medium text-zinc-500">{m.count}</span>}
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
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Les pièces */}
        <section className="py-24 px-6 bg-zinc-900/30 border-y border-white/5" id="pieces">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-2xl mb-14">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Sorties de l&apos;atelier, <span className="gradient-text">ces dernières semaines</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                Certaines ont fait briller des yeux, d&apos;autres nous font juste gagner dix minutes à chaque
                montage. On les aime toutes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pieces.map((p) => (
                <article
                  key={p.title}
                  className="group rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-800 hover:border-white/20 transition-colors flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-black">
                    <Image
                      src={p.image}
                      alt={p.alt}
                      fill
                      className={`${p.fit === 'contain' ? 'object-contain p-6' : 'object-cover'} transition-transform duration-500 group-hover:scale-[1.03]`}
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                    <span className="absolute top-3 left-3 text-[11px] uppercase tracking-widest px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm border border-white/10 text-zinc-300">
                      {p.kind}
                    </span>
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <p className="text-xs uppercase tracking-widest text-[#ff2d55] mb-2">{p.machine}</p>
                    <h3 className="text-xl font-semibold text-white mb-3">{p.title}</h3>
                    <p className="text-zinc-400 leading-relaxed">{p.text}</p>
                    {p.href && (
                      <Link
                        prefetch={false}
                        href={p.href}
                        className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-white hover:gap-3 transition-all"
                      >
                        {p.hrefLabel}
                        <Icon icon="solar:arrow-right-linear" width={16} />
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-14">
              <p className="text-sm uppercase tracking-widest text-zinc-500 mb-5">Et aussi</p>
              <div className="flex flex-wrap gap-3">
                {aussi.map((a) => (
                  <span
                    key={a}
                    className="px-4 py-2 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 text-sm"
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Comment ça se passe */}
        <section className="py-24 px-6">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-14 text-center">
              De votre idée à la pièce, <span className="gradient-text">en trois temps</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {etapes.map((e, i) => (
                <div key={e.title} className="bento-card rounded-2xl p-8 bg-zinc-900 border border-zinc-800">
                  <div className="flex items-center gap-4 mb-5">
                    <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center">
                      <Icon icon={e.icon} className="text-white" width={24} />
                    </div>
                    <span className="text-sm text-zinc-500">Étape {i + 1}</span>
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">{e.title}</h3>
                  <p className="text-zinc-400 leading-relaxed">{e.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="pb-24 px-6">
          <div className="max-w-4xl mx-auto rounded-3xl p-10 md:p-14 bg-zinc-900 border border-zinc-800 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Vous avez une pièce en tête ?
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
