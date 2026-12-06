import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import AmbientBackground from '@/components/AmbientBackground';
import Counter from '@/components/Counter';
import Reveal from '@/components/machines/Reveal';
import machines from '@/components/machines/machines.module.css';
import LutinVoix from '@/components/urne-noel/LutinVoix';
import styles from '@/components/urne-noel/urne.module.css';
import { getHomepageData } from '@/lib/api';
import { supabase } from '@/lib/supabase';

// Page « Urne de Noël » (déc. 2026) : la maison du père Noël fabriquée à l'atelier pour le chalet
// du Mois Givré, à Belfort. Les enfants y glissent leur dessin, un lutin dit merci, le toit s'illumine.
// Les chiffres viennent en direct de l'urne (fonction publique urne_vitrine : des totaux, rien d'autre) ;
// si la lecture échoue, on affiche le relevé du 6 décembre 2026.
// L'imprimeur et les outils ne sont pas nommés. Les photos sont celles de l'atelier et du chalet.

const PAGE_URL = 'https://www.idkom.fr/atelier/urne-de-noel';
const A = '/urne-noel';
const OG_IMAGE = `https://www.idkom.fr${A}/og.jpg`;
const STORY = `${A}/story.mp4`;
const PLAN_PDF = `${A}/plan-de-montage-urne-de-noel.pdf`;
const OR = '#ffd27a';

export const metadata: Metadata = {
  title: 'Urne de Noël sur mesure : la boîte aux dessins qui dit merci',
  description:
    "Une maison en pain d'épices à hauteur d'enfant : on y glisse son dessin pour le père Noël, un lutin répond et le toit s'illumine. Dessinée, montée et câblée à l'atelier, de la première vis à la voix du lutin. À voir à Belfort, pendant le Mois Givré.",
  keywords: [
    'urne de Noël',
    'boîte aux lettres du père Noël',
    'boîte aux dessins père Noël',
    'animation marché de Noël',
    'Mois Givré Belfort',
    'marché de Noël Belfort',
    'urne sur mesure',
    'PLV de Noël sur mesure',
    'objet sur mesure Montbéliard',
  ],
  alternates: { canonical: PAGE_URL, languages: { fr: PAGE_URL } },
  openGraph: {
    title: 'La maison du père Noël · la boîte aux dessins qui dit merci | iDkom',
    description: 'Un dessin glissé, un lutin qui répond, un toit qui s’illumine.',
    url: PAGE_URL,
    siteName: 'iDkom',
    locale: 'fr_FR',
    type: 'website',
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "La maison du père Noël en pain d'épices, dans le chalet du Mois Givré à Belfort" }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'La maison du père Noël · la boîte aux dessins qui dit merci | iDkom',
    description: 'Un dessin glissé, un lutin qui répond, un toit qui s’illumine.',
    images: [OG_IMAGE],
  },
};

export const revalidate = 300;

// ---------- Les chiffres de l'urne ----------

type Chiffres = {
  total: number;
  dernier_dessin: string | null;
  par_jour: { jour: string; nb: number }[];
  heures: { h: number; nb: number }[];
};

// Relevé du 6 décembre 2026 au soir, affiché si l'urne ne répond pas.
const RELEVE: Chiffres = {
  total: 175,
  dernier_dessin: '2026-12-06T18:30:42Z',
  par_jour: [
    { jour: '2026-11-28', nb: 31 }, { jour: '2026-11-29', nb: 29 }, { jour: '2026-12-01', nb: 15 },
    { jour: '2026-12-02', nb: 48 }, { jour: '2026-12-03', nb: 16 }, { jour: '2026-12-04', nb: 12 },
    { jour: '2026-12-05', nb: 8 }, { jour: '2026-12-06', nb: 16 },
  ],
  heures: [
    { h: 11, nb: 10 }, { h: 12, nb: 11 }, { h: 14, nb: 19 }, { h: 15, nb: 39 },
    { h: 16, nb: 53 }, { h: 17, nb: 18 }, { h: 18, nb: 20 }, { h: 19, nb: 5 },
  ],
};

async function getChiffres(): Promise<Chiffres> {
  try {
    const { data, error } = await supabase.rpc('urne_vitrine');
    if (error || !data || typeof data.total !== 'number' || data.total < RELEVE.total) return RELEVE;
    return data as Chiffres;
  } catch {
    return RELEVE;
  }
}

const JOURS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
const JOURS_LONGS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/** Date « AAAA-MM-JJ » lue en UTC, pour ne dépendre d'aucun fuseau. */
function lireJour(iso: string) {
  const d = new Date(`${iso}T12:00:00Z`);
  return { d, dow: d.getUTCDay(), jour: d.getUTCDate(), mois: d.getUTCMonth() };
}

/** Tous les jours du premier au dernier relevé, jours sans dessin compris. */
function joursComplets(parJour: Chiffres['par_jour']) {
  if (parJour.length === 0) return [];
  const map = new Map(parJour.map((j) => [j.jour, j.nb]));
  const out: { jour: string; nb: number }[] = [];
  const fin = lireJour(parJour[parJour.length - 1].jour).d.getTime();
  for (let t = lireJour(parJour[0].jour).d.getTime(); t <= fin; t += 86400000) {
    const iso = new Date(t).toISOString().slice(0, 10);
    out.push({ jour: iso, nb: map.get(iso) ?? 0 });
  }
  return out;
}

// ---------- Le contenu ----------

const phrases = [
  'Hi hi hi ! Merci pour ton beau dessin !',
  'Oh, un beau dessin ! Je cours le porter au père Noël !',
  'Waouh, que de belles couleurs ! Merci !',
  'Bien reçu ! Ton dessin file tout droit au pôle Nord !',
  'Hi hi ! Le père Noël va adorer ton dessin !',
  "Merci ! Je l'accroche tout de suite dans l'atelier !",
  "Oh là là, qu'il est beau ! Merci beaucoup !",
  'Hop ! Dans la hotte du père Noël ! Merci !',
  'Merci pour ton dessin ! Sois bien sage jusqu’à Noël !',
  'Hi hi hi ! Joyeux Noël, et merci pour ton dessin !',
];

const moments = [
  {
    icon: 'solar:document-add-linear',
    title: 'Le dessin glisse',
    text: "Une feuille entière, sans la plier. La fente est sur le toit, à 90 centimètres du sol : la bonne hauteur quand on a trois ans et qu'on monte sur la marche.",
  },
  {
    icon: 'solar:chat-round-like-linear',
    title: 'Le lutin répond',
    text: "Une petite voix sort de la maison. Dix phrases, tirées au hasard : celui qui poste deux dessins n'entend pas deux fois la même.",
  },
  {
    icon: 'solar:stars-minimalistic-linear',
    title: 'Le toit s’illumine',
    text: "Cent points de lumière scintillent en doré toute la journée. Quand un dessin passe, la lumière part de la fente et dévale tout le toit.",
  },
];

const organes = [
  {
    icon: 'solar:cpu-bolt-linear',
    title: 'Le cerveau',
    text: "Une carte programmable grande comme une boîte d'allumettes, vissée sur des borniers : aucun fil soudé dessus, on change une pièce avec un tournevis.",
    note: 'ESP32, pour les curieux',
  },
  {
    icon: 'solar:eye-linear',
    title: "L'œil",
    text: "Un capteur infrarouge, juste derrière la fente. Il regarde dans le vide toute la journée, et voit passer la feuille en deux centièmes de seconde.",
    note: 'feuille blanche ou cartonnée',
  },
  {
    icon: 'solar:soundwave-linear',
    title: 'La voix',
    text: "Les dix phrases du lutin sont rangées dans la carte elle-même. Pas de carte mémoire à perdre, pas de téléphone à brancher : on met le courant, il parle.",
    note: '38 secondes en tout',
  },
  {
    icon: 'solar:lightbulb-bolt-linear',
    title: 'La lumière',
    text: "Une guirlande de cent points, pilotés un par un. La carte sait lequel est le plus proche de la fente : c'est de là que part la cascade.",
    note: '100 points, un seul fil de commande',
  },
  {
    icon: 'solar:chart-2-linear',
    title: 'Le compteur',
    text: "Chaque dessin est compté, et envoyé dans la seconde. La banque peut suivre le chalet depuis son bureau, heure par heure. Sans réseau, la maison continue comme si de rien n'était.",
    note: 'un signe de vie toutes les 5 minutes',
  },
  {
    icon: 'solar:shield-check-linear',
    title: 'Le gardien',
    text: "Si la carte se fige, elle se relance toute seule. Et si la maison se tait plus d'un quart d'heure pendant le marché, on reçoit un message avant que quelqu'un s'en aperçoive.",
    note: 'on dort tranquilles',
  },
];

type Etape = { n: string; title: string; text: string; image: string; alt: string; fond?: string; contain?: boolean; quand: string };

const etapes: Etape[] = [
  {
    n: '1',
    quand: "Sur l'écran",
    title: 'On dessine à hauteur d’enfant',
    text: "Avant le premier coup de scie, la maison existe à l'échelle, avec à côté d'elle un enfant de trois ans : 95 centimètres. C'est lui qui a décidé de la hauteur de la fente, et de la marche.",
    image: 'plan-cote.webp',
    alt: "Plan coté de la maison, de profil et de face : un enfant de 95 cm sur la marche glisse son dessin dans la fente à 90 cm du sol",
    fond: '#ffffff',
    contain: true,
  },
  {
    n: '2',
    quand: 'Sapin, colle, équerres',
    title: 'L’ossature',
    text: "Des tasseaux de sapin, de la colle, des équerres, et un avant-trou avant chaque vis pour que le bois ne fende pas. Deux cadres, quatre montants, des goussets dans les angles : un enfant peut s'y appuyer.",
    image: 'ossature.webp',
    alt: "L'ossature en tasseaux de la maison, toit posé, à l'atelier",
  },
  {
    n: '3',
    quand: 'Contreplaqué et charnières',
    title: 'La trappe des lutins',
    text: "À l'arrière, une trappe fermée. C'est par là que l'équipe du chalet récupère les dessins, à l'abri des regards. Le père Noël n'ouvre pas son courrier devant tout le monde.",
    image: 'porte.webp',
    alt: "L'arrière de la maison vu de l'intérieur : la trappe en contreplaqué dans son cadre, ses deux charnières en bas",
  },
  {
    n: '4',
    quand: 'Sept panneaux imprimés',
    title: 'Le décor en pain d’épices',
    text: "Sept panneaux dessinés à plat, à la taille exacte de chaque face mesurée sur la maison montée : glaçage, sucres d'orge, fenêtres allumées. Et le logo de la banque dans le glaçage de la façade.",
    image: 'decor.webp',
    alt: "Les panneaux du décor à plat : deux pans de toit, la façade au logo Crédit Mutuel, la façade arrière et un pignon, en pain d'épices",
    fond: '#ffffff',
    contain: true,
  },
  {
    n: '5',
    quand: 'Collé, sans vis visible',
    title: 'L’habillage',
    text: "Les panneaux sont collés sur l'ossature, sans une vis visible. Le toit dépasse de trois centimètres de chaque côté pour cacher le bois, les angles du bas sont arrondis : rien qui accroche une manche.",
    image: 'habillage.webp',
    alt: "La maison en cours d'habillage à l'atelier : le toit et la façade sont posés, le côté laisse encore voir l'ossature",
  },
  {
    n: '6',
    quand: 'Samedi 28 novembre',
    title: 'À Belfort, au Mois Givré',
    text: "La maison prend sa place dans le chalet du père Noël, à Belfort, le matin de l'ouverture du Mois Givré. Un seul câble à brancher, et elle attend son premier dessin.",
    image: 'chalet.webp',
    alt: "La maison du père Noël terminée, installée dans le chalet du Mois Givré à Belfort, guirlandes allumées",
  },
];

const planPages = [
  { image: 'plan-etape-03.webp', label: 'Étape 3 · les quatre montants' },
  { image: 'plan-etape-08.webp', label: 'Étape 8 · les pignons' },
  { image: 'plan-etape-10.webp', label: 'Étape 10 · le toit et la fente' },
  { image: 'plan-etape-12.webp', label: 'Étape 12 · habillage et finitions' },
];

function Guirlande({ n = 24, className = '' }: { n?: number; className?: string }) {
  return (
    <div className={`${styles.guirlande} ${className}`} aria-hidden>
      {Array.from({ length: n }).map((_, i) => (
        <span
          key={i}
          className={`${styles.point} ${i % 6 === 3 ? styles.pointRouge : ''}`}
          style={{ '--delai': `${-((i * 0.37) % 2.6)}s`, marginTop: `${Math.round(Math.sin((i / (n - 1)) * Math.PI) * 14)}px` } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

export default async function UrneDeNoelPage() {
  const [data, chiffres] = await Promise.all([getHomepageData(), getChiffres()]);

  const jours = joursComplets(chiffres.par_jour);
  const maxJour = Math.max(1, ...jours.map((j) => j.nb));
  const record = jours.reduce((a, b) => (b.nb > a.nb ? b : a), jours[0]);
  const recordLu = lireJour(record.jour);
  const joursOuverts = jours.filter((j) => j.nb > 0).length;
  const moyenne = Math.round(chiffres.total / Math.max(1, joursOuverts));

  const hMin = Math.min(...chiffres.heures.map((h) => h.h));
  const hMax = Math.max(...chiffres.heures.map((h) => h.h));
  const heures = Array.from({ length: hMax - hMin + 1 }, (_, i) => {
    const h = hMin + i;
    return { h, nb: chiffres.heures.find((x) => x.h === h)?.nb ?? 0 };
  });
  const maxHeure = Math.max(1, ...heures.map((h) => h.nb));
  const pointe = heures.reduce((a, b) => (b.nb > a.nb ? b : a), heures[0]);

  const dernier = chiffres.dernier_dessin
    ? new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })
        .format(new Date(chiffres.dernier_dessin))
        .replace(':', ' h ')
    : null;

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
              <span className="text-zinc-300">Urne de Noël</span>
            </nav>

            <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
              <div className="animate-fade-in-up">
                <div
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm mb-6 border"
                  style={{ color: OR, backgroundColor: `${OR}1a`, borderColor: `${OR}40` }}
                >
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: OR }} />
                    <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: OR }} />
                  </span>
                  {chiffres.total} dessins postés depuis le 28 novembre
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold text-white leading-[1.05] mb-6">
                  La maison du père Noël
                  <span className="block gradient-text mt-2">La boîte aux dessins qui dit merci.</span>
                </h1>
                <p className="text-lg text-zinc-400 mb-4 max-w-xl leading-relaxed">
                  Il a trois ans, un dessin dans la main, et il monte sur la marche. La feuille disparaît dans le toit.
                  Une petite voix répond : « Oh, un beau dessin ! Je cours le porter au père Noël ! » Et toute la maison
                  s&apos;illumine. Il se retourne vers ses parents. Il en veut un deuxième.
                </p>
                <p className="text-zinc-500 mb-8 max-w-xl leading-relaxed">
                  Cette maison en pain d&apos;épices, on l&apos;a dessinée, montée, habillée et câblée à l&apos;atelier
                  pour le chalet du père Noël du Mois Givré, à Belfort, aux couleurs du Crédit Mutuel. Voici comment elle
                  est née, vis par vis.
                </p>
                <div className="flex flex-wrap gap-4">
                  <a
                    href="#lutin"
                    className="group px-8 py-4 rounded-full gradient-bg font-medium text-white hover:shadow-lg hover:shadow-[#7928ca]/25 transition-all duration-300 inline-flex items-center"
                  >
                    <Icon icon="solar:volume-loud-linear" className="mr-2" width={20} />
                    Écouter le lutin
                  </a>
                  <a
                    href="#montage"
                    className="px-8 py-4 rounded-full bg-white/5 border border-white/10 font-medium text-white hover:bg-white/10 transition-all duration-300 inline-flex items-center"
                  >
                    Voir le montage
                    <Icon icon="solar:arrow-down-linear" className="ml-2" width={20} />
                  </a>
                </div>
              </div>

              <div className="relative animate-fade-in-up delay-200 max-w-md mx-auto w-full">
                <div
                  className={`absolute -inset-8 rounded-full blur-3xl ${machines.halo}`}
                  style={{ background: 'radial-gradient(closest-side, rgba(255,196,92,0.30), rgba(255,45,85,0.12), transparent)' }}
                />
                <Guirlande className="absolute -top-5 left-2 right-2 z-10" />
                <div className="relative aspect-[3/4] rounded-3xl overflow-hidden border border-white/10">
                  <Image
                    src={`${A}/chalet.webp`}
                    alt="La maison du père Noël en pain d'épices dans le chalet : le toit « Boîte aux dessins des enfants », la façade au logo Crédit Mutuel et la marche devant"
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 1024px) 100vw, 40vw"
                  />
                </div>
                <div className={`absolute -bottom-6 left-2 sm:-left-6 p-4 rounded-2xl bg-zinc-900/90 backdrop-blur-sm border border-white/10 shadow-xl ${machines.flotte}`}>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${OR}26` }}>
                      <Icon icon="solar:ruler-angular-linear" width={24} style={{ color: OR }} />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white">90 cm</p>
                      <p className="text-xs text-zinc-500">la fente, à hauteur de trois ans</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Chiffres */}
        <section className="py-14 px-6 border-y border-white/5 bg-zinc-900/30">
          <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {([
              [chiffres.total, 'dessins postés, et ça continue'],
              [100, 'points de lumière sur le toit'],
              [10, 'phrases du lutin'],
              [12, 'étapes de montage'],
            ] as [number, string][]).map(([n, label]) => (
              <div key={label}>
                <Counter target={n} duration={1400} className="text-5xl md:text-6xl font-bold gradient-text" />
                <p className="mt-2 text-sm text-zinc-500">{label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Ce qui se passe quand un dessin tombe */}
        <section className="py-24 px-6 scroll-mt-24" id="film">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-[0.8fr_1.2fr] gap-12 items-center">
            <Reveal className="max-w-xs mx-auto w-full">
              <div className="relative aspect-[9/16] rounded-3xl overflow-hidden border border-white/10 bg-black">
                <video
                  className="absolute inset-0 w-full h-full"
                  controls
                  playsInline
                  preload="none"
                  poster={`${A}/story-poster.webp`}
                  aria-label="Un dessin glissé dans la maison du père Noël : le lutin répond, le toit s'illumine"
                >
                  <source src={STORY} type="video/mp4" />
                </video>
              </div>
              <p className="mt-4 text-center text-sm text-zinc-500">11 secondes, à Belfort · mettez le son</p>
            </Reveal>
            <div>
              <Reveal>
                <p className="text-sm uppercase tracking-widest mb-3" style={{ color: OR }}>Trois secondes</p>
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
                  Ce qui se passe <span className="gradient-text">quand un dessin tombe</span>
                </h2>
                <p className="text-zinc-400 leading-relaxed mb-10 max-w-xl">
                  Une urne, d&apos;habitude, c&apos;est une boîte qui se tait. Celle-ci répond. Et c&apos;est ce
                  moment-là que les enfants racontent en sortant du chalet.
                </p>
              </Reveal>
              <ol className="space-y-6">
                {moments.map((m, i) => (
                  <Reveal key={m.title} delay={i * 120}>
                    <li className="flex items-start gap-5">
                      <span className="relative flex-shrink-0 w-14 h-14 rounded-2xl gradient-bg flex items-center justify-center shadow-lg shadow-[#7928ca]/30">
                        <Icon icon={m.icon} className="text-white" width={26} />
                        <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-black border border-white/20 text-[11px] font-bold text-white flex items-center justify-center">
                          {i + 1}
                        </span>
                      </span>
                      <span>
                        <span className="block text-xl font-semibold text-white mb-1">{m.title}</span>
                        <span className="block text-zinc-400 leading-relaxed">{m.text}</span>
                      </span>
                    </li>
                  </Reveal>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* La voix du lutin */}
        <section className="py-24 px-6 bg-zinc-900/30 border-y border-white/5 scroll-mt-24" id="lutin">
          <div className="max-w-5xl mx-auto">
            <Reveal className="text-center mb-12">
              <p className="text-sm uppercase tracking-widest text-[#ff2d55] mb-3">La voix</p>
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">
                Dix façons <span className="gradient-text">de dire merci</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed max-w-2xl mx-auto">
                Ce n&apos;est pas le père Noël qui parle : il est assis juste à côté, ce serait louche. C&apos;est un
                lutin, pressé, ravi, un peu essoufflé. On a écouté quatre voix avant de trouver la sienne. La première
                version avait l&apos;accent canadien, et disait « une dessin ». On a recommencé.
              </p>
            </Reveal>
            <Reveal>
              <LutinVoix phrases={phrases} />
            </Reveal>
          </div>
        </section>

        {/* La carte électronique */}
        <section className="py-24 px-6 scroll-mt-24" id="carte">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-[0.85fr_1.15fr] gap-12 items-start">
              <Reveal className="lg:sticky lg:top-28">
                <div className="relative max-w-sm mx-auto">
                  <div
                    className={`absolute -inset-6 rounded-full blur-3xl ${machines.halo}`}
                    style={{ background: 'radial-gradient(closest-side, rgba(0,212,255,0.22), rgba(121,40,202,0.14), transparent)' }}
                  />
                  <div className="relative aspect-[9/16] rounded-3xl overflow-hidden border border-white/10">
                    <Image
                      src={`${A}/carte-platine.webp`}
                      alt="La carte électronique de l'urne sur sa platine noire imprimée en 3D : la carte verte à borniers, la petite carte son violette, les deux connecteurs orange, la colonne du capteur en haut"
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 30vw"
                    />
                  </div>
                  <div className={`absolute top-8 -right-2 sm:-right-8 px-4 py-3 rounded-2xl bg-zinc-900/90 backdrop-blur-sm border border-white/10 shadow-xl ${machines.flotteLent}`}>
                    <p className="text-xl font-bold text-white">13 × 13 cm</p>
                    <p className="text-xs text-zinc-500">tout tient sous le toit</p>
                  </div>
                </div>
              </Reveal>

              <div>
                <Reveal>
                  <p className="text-sm uppercase tracking-widest text-[#00d4ff] mb-3">Sous le toit</p>
                  <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
                    La carte électronique, <span className="gradient-text">celle que personne ne voit</span>
                  </h2>
                  <p className="text-zinc-400 leading-relaxed mb-4 max-w-2xl">
                    Les enfants n&apos;y pensent pas une seconde, et c&apos;est très bien. Derrière la fente, il y a une
                    platine noire grande comme la main, imprimée à l&apos;atelier. Dessus, tout ce qui fait vivre la
                    maison, à sa place, clipsé, repéré.
                  </p>
                  <p className="text-zinc-500 leading-relaxed mb-10 max-w-2xl">
                    Elle a été dessinée trois fois. À la deuxième, les câbles sortaient du côté où tombent les dessins :
                    une feuille aurait fini par s&apos;y accrocher. On a tout retourné, et on a recommencé.
                  </p>
                </Reveal>

                <div className="grid sm:grid-cols-2 gap-4">
                  {organes.map((o, i) => (
                    <Reveal key={o.title} delay={(i % 2) * 110} className="h-full">
                      <article
                        className={`${machines.carte} h-full rounded-3xl bg-zinc-950 p-6`}
                        style={{ '--teinte': i % 3 === 0 ? '#00d4ff' : i % 3 === 1 ? '#7928ca' : '#ff2d55' } as React.CSSProperties}
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <span className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                            <Icon icon={o.icon} className="text-white" width={22} />
                          </span>
                          <h3 className="text-xl font-semibold text-white">{o.title}</h3>
                        </div>
                        <p className="text-sm text-zinc-400 leading-relaxed mb-4">{o.text}</p>
                        <span className="text-xs px-2.5 py-1 rounded-full bg-white/5 text-zinc-500">{o.note}</span>
                      </article>
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>

            {/* L'établi */}
            <div className="mt-16 grid md:grid-cols-[1.25fr_0.75fr] gap-6">
              <Reveal className="h-full">
                <figure className="relative h-full min-h-[340px] rounded-3xl overflow-hidden border border-white/10">
                  <Image
                    src={`${A}/carte-table.webp`}
                    alt="Le premier montage sur la table : la carte verte, la carte son, le capteur au bout de ses fils, les connecteurs orange et l'arrivée de courant"
                    fill
                    className="object-cover object-[center_72%]"
                    sizes="(max-width: 768px) 100vw, 60vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                  <figcaption className="absolute bottom-0 left-0 right-0 p-7">
                    <span className="block text-xs uppercase tracking-widest text-[#00d4ff] mb-2">Avant</span>
                    <span className="block text-2xl font-bold text-white mb-2">D&apos;abord sur la table</span>
                    <span className="block text-zinc-300 leading-relaxed max-w-lg">
                      Une pièce à la fois : la carte seule, puis le son, puis l&apos;œil, puis la lumière. Des
                      soudures à refaire, un fil glissé à côté de sa vis. On a tout mesuré au testeur avant de fermer
                      le toit.
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
              <Reveal delay={120} className="h-full">
                <figure className="h-full rounded-3xl overflow-hidden border border-white/10 bg-zinc-950 flex flex-col">
                  <div className="relative aspect-[9/16] max-h-[420px] bg-black">
                    <video
                      className="absolute inset-0 w-full h-full"
                      controls
                      playsInline
                      preload="none"
                      poster={`${A}/essai-poster.webp`}
                      aria-label="Essai dans la maison : une main passe devant le capteur, la guirlande s'allume et le lutin répond"
                    >
                      <source src={`${A}/essai.mp4`} type="video/mp4" />
                    </video>
                  </div>
                  <figcaption className="p-6">
                    <span className="block font-semibold text-white mb-1">Le premier essai dans la maison</span>
                    <span className="block text-sm text-zinc-500 leading-relaxed">
                      Une main passe devant l&apos;œil, la guirlande part en cascade, le lutin répond. 14 secondes,
                      avec le son.
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Les étapes du montage */}
        <section className="py-24 px-6 bg-zinc-900/30 border-y border-white/5 scroll-mt-24" id="montage">
          <div className="max-w-6xl mx-auto">
            <Reveal className="max-w-2xl mb-16">
              <p className="text-sm uppercase tracking-widest text-[#ff2d55] mb-3">Sept semaines</p>
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">
                Du premier trait <span className="gradient-text">au premier dessin</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                Du bois, de la colle, sept panneaux imprimés et une guirlande. Voici la maison, dans l&apos;ordre où
                elle a grandi.
              </p>
            </Reveal>

            <div className="space-y-16 md:space-y-24">
              {etapes.map((e, i) => (
                <Reveal key={e.n}>
                  <article className={`grid md:grid-cols-2 gap-8 md:gap-14 items-center ${i % 2 === 1 ? 'md:[&>*:first-child]:order-2' : ''}`}>
                    <div
                      className={`relative rounded-3xl overflow-hidden border border-white/10 ${e.contain ? 'aspect-[16/10]' : 'aspect-[4/5] max-w-md w-full mx-auto'}`}
                      style={{ backgroundColor: e.fond ?? '#0a0a0d' }}
                    >
                      <Image
                        src={`${A}/${e.image}`}
                        alt={e.alt}
                        fill
                        className={e.contain ? 'object-contain p-3' : 'object-cover'}
                        sizes="(max-width: 768px) 100vw, 45vw"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-4 mb-4">
                        <span className="text-6xl md:text-7xl font-bold gradient-text leading-none">{e.n}</span>
                        <span className="text-xs uppercase tracking-widest text-zinc-500">{e.quand}</span>
                      </div>
                      <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">{e.title}</h3>
                      <p className="text-zinc-400 leading-relaxed max-w-lg">{e.text}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Le plan de montage */}
        <section className="py-24 px-6 scroll-mt-24" id="plan">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
              <Reveal className="max-w-2xl">
                <p className="text-sm uppercase tracking-widest text-[#00d4ff] mb-3">Le plan</p>
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">
                  Douze étapes, <span className="gradient-text">une vis après l&apos;autre</span>
                </h2>
                <p className="text-zinc-400 leading-relaxed">
                  Avant de couper, on a monté la maison à l&apos;écran, pièce par pièce. À chaque étape : ce qu&apos;on
                  pose, où vont les vis, et l&apos;astuce qui évite de recommencer. C&apos;est le plan qu&apos;on a
                  suivi à l&apos;établi, tutoiement compris. Quelques cotes ont bougé une fois le mètre en main : on
                  vous le laisse tel quel.
                </p>
              </Reveal>
              <Reveal delay={120}>
                <a
                  href={PLAN_PDF}
                  target="_blank"
                  rel="noopener"
                  className="group inline-flex items-center gap-3 px-8 py-4 rounded-full gradient-bg font-medium text-white hover:shadow-lg hover:shadow-[#7928ca]/25 transition-all duration-300"
                >
                  <Icon icon="solar:file-download-linear" width={22} />
                  Ouvrir le plan en PDF
                  <span className="text-white/70 text-sm">12 pages · 3,6 Mo</span>
                </a>
              </Reveal>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-10">
              {planPages.map((p, i) => (
                <Reveal key={p.image} delay={(i % 4) * 90}>
                  <a
                    href={PLAN_PDF}
                    target="_blank"
                    rel="noopener"
                    className="group block rounded-2xl overflow-hidden border border-white/10 bg-[#eef1f3] hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#00d4ff]/10 transition-all duration-300"
                  >
                    <div className="relative aspect-[1400/970]">
                      <Image
                        src={`${A}/${p.image}`}
                        alt={`Plan de montage de l'urne de Noël, ${p.label.toLowerCase()}`}
                        fill
                        className="object-cover object-top"
                        sizes="(max-width: 1024px) 50vw, 25vw"
                      />
                    </div>
                    <p className="px-4 py-3 text-xs font-medium text-zinc-700 bg-white border-t border-zinc-200">{p.label}</p>
                  </a>
                </Reveal>
              ))}
            </div>

            <Reveal>
              <div className="rounded-3xl overflow-hidden border border-white/10 bg-[#12171c]">
                <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-white/10">
                  <p className="text-white font-semibold flex items-center gap-2">
                    <Icon icon="solar:box-minimalistic-linear" width={20} className="text-[#00d4ff]" />
                    Le plan en 3D : tournez la maison, avancez d&apos;étape en étape
                  </p>
                  <a
                    href={`${A}/plan-montage.html`}
                    target="_blank"
                    rel="noopener"
                    className="text-sm text-zinc-400 hover:text-white transition-colors inline-flex items-center gap-2"
                  >
                    L&apos;ouvrir en grand
                    <Icon icon="solar:arrow-right-up-linear" width={16} />
                  </a>
                </div>
                <iframe
                  src={`${A}/plan-montage.html`}
                  title="Plan de montage en 3D de la maison du père Noël, en douze étapes"
                  loading="lazy"
                  className="block w-full h-[1150px] md:h-[900px] lg:h-[820px]"
                />
              </div>
            </Reveal>
          </div>
        </section>

        {/* Les chiffres en direct */}
        <section className="py-24 px-6 bg-zinc-900/30 border-y border-white/5 scroll-mt-24" id="chiffres">
          <div className="max-w-6xl mx-auto">
            <Reveal className="max-w-2xl mb-12">
              <p className="text-sm uppercase tracking-widest mb-3 flex items-center gap-2" style={{ color: OR }}>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: OR }} />
                  <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: OR }} />
                </span>
                En direct de Belfort
              </p>
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">
                La maison <span className="gradient-text">tient ses comptes</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                Chaque dessin qui tombe s&apos;ajoute ici. Ces chiffres sont ceux que la banque peut consulter de son côté :
                ils disent quel jour renforcer l&apos;équipe du chalet, et à quelle heure le père Noël n&apos;a plus
                une minute à lui.
              </p>
            </Reveal>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {[
                { n: String(chiffres.total), label: 'dessins depuis le 28 novembre', icon: 'solar:gallery-wide-linear' },
                { n: String(record.nb), label: `le record, un ${JOURS_LONGS[recordLu.dow]}`, icon: 'solar:cup-star-linear' },
                { n: `${pointe.h} h`, label: "l'heure où ça se bouscule", icon: 'solar:clock-circle-linear' },
                { n: String(moyenne), label: "dessins par jour d'ouverture", icon: 'solar:calendar-linear' },
              ].map((t, i) => (
                <Reveal key={t.label} delay={i * 80} className="h-full">
                  <div className="h-full rounded-3xl bg-zinc-950 border border-white/10 p-6">
                    <Icon icon={t.icon} width={24} style={{ color: OR }} />
                    <p className="mt-4 text-4xl md:text-5xl font-bold text-white">{t.n}</p>
                    <p className="mt-2 text-sm text-zinc-500">{t.label}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <div className="grid lg:grid-cols-[1.35fr_0.65fr] gap-6">
              {/* Par jour */}
              <Reveal className="h-full">
                <div className="h-full rounded-3xl bg-zinc-950 border border-white/10 p-6 md:p-8">
                  <div className="flex items-baseline justify-between gap-4 mb-8">
                    <h3 className="text-xl font-semibold text-white">Jour après jour</h3>
                    <p className="text-xs text-zinc-500">
                      record : {JOURS_LONGS[recordLu.dow]} {recordLu.jour} {MOIS[recordLu.mois]}
                    </p>
                  </div>
                  <div className="flex items-end gap-1.5 md:gap-2 h-56" role="img" aria-label={`Dessins postés par jour, de ${jours[0].nb} le premier jour à un record de ${record.nb}`}>
                    {jours.map((j, i) => {
                      const lu = lireJour(j.jour);
                      const estRecord = j.jour === record.jour;
                      return (
                        <div key={j.jour} className="flex-1 min-w-0 h-full flex flex-col justify-end items-center gap-2">
                          <span className={`text-[11px] md:text-xs font-semibold ${estRecord ? 'text-white' : 'text-zinc-500'}`}>{j.nb || ''}</span>
                          <div
                            className={`${styles.barre} w-full rounded-t-lg`}
                            style={{
                              height: `${Math.max(j.nb ? 4 : 1, (j.nb / maxJour) * 78)}%`,
                              background: estRecord
                                ? 'linear-gradient(180deg, #ffd27a, #ff2d55)'
                                : j.nb
                                  ? 'linear-gradient(180deg, rgba(255,210,122,0.75), rgba(121,40,202,0.55))'
                                  : 'rgba(255,255,255,0.08)',
                              '--delai': `${i * 60}ms`,
                            } as React.CSSProperties}
                          />
                          <span className="text-[10px] md:text-[11px] text-zinc-500 leading-tight text-center">
                            {JOURS[lu.dow]}
                            <span className="block text-zinc-600">{lu.jour}</span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Reveal>

              {/* Par heure */}
              <Reveal delay={120} className="h-full">
                <div className="h-full rounded-3xl bg-zinc-950 border border-white/10 p-6 md:p-8">
                  <h3 className="text-xl font-semibold text-white mb-6">Heure par heure</h3>
                  <ul className="space-y-2.5">
                    {heures.map((h) => (
                      <li key={h.h} className="flex items-center gap-3">
                        <span className="w-9 text-xs text-zinc-500 text-right">{h.h} h</span>
                        <span className="flex-1 h-4 rounded-full bg-white/5 overflow-hidden">
                          <span
                            className="block h-full rounded-full"
                            style={{
                              width: `${(h.nb / maxHeure) * 100}%`,
                              background: h.h === pointe.h ? 'linear-gradient(90deg, #ff2d55, #ffd27a)' : 'linear-gradient(90deg, #7928ca, #00d4ff)',
                            }}
                          />
                        </span>
                        <span className={`w-7 text-xs font-semibold ${h.h === pointe.h ? 'text-white' : 'text-zinc-500'}`}>{h.nb}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 text-sm text-zinc-500 leading-relaxed">
                    L&apos;heure du goûter se lit toute seule.
                  </p>
                </div>
              </Reveal>
            </div>

            {dernier && (
              <p className="mt-6 text-sm text-zinc-500 text-center">
                Dernier dessin posté : {dernier}. Les chiffres se mettent à jour tout seuls.
              </p>
            )}
          </div>
        </section>

        {/* Et pour vous */}
        <section className="py-24 px-6">
          <Reveal>
            <div className="relative max-w-5xl mx-auto rounded-[2rem] p-10 md:p-16 overflow-hidden text-center border border-white/10 bg-zinc-950">
              <div
                className={`absolute -top-32 left-1/2 -translate-x-1/2 w-[720px] h-[420px] rounded-full blur-3xl ${machines.halo}`}
                style={{ background: 'radial-gradient(closest-side, rgba(255,196,92,0.24), rgba(255,45,85,0.16), transparent)' }}
              />
              <div className="relative">
                <div className="flex justify-center gap-2.5 mb-8" aria-hidden>
                  {Array.from({ length: 14 }).map((_, i) => (
                    <span key={i} className={styles.pointCascade} style={{ '--delai': `${i * 0.11}s` } as React.CSSProperties} />
                  ))}
                </div>
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">
                  Et la vôtre, <span className="gradient-text">elle dirait quoi ?</span>
                </h2>
                <p className="text-zinc-400 mb-8 max-w-2xl mx-auto leading-relaxed">
                  Une urne pour un jeu-concours, une boîte à idées qui remercie, une borne à vœux pour une cérémonie :
                  la forme, le décor, la voix et les phrases se décident avec vous. Racontez-nous la scène, on vous
                  montre l&apos;objet avant de le fabriquer.
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  <Link
                    prefetch={false}
                    href="/contact"
                    className="group px-8 py-4 rounded-full gradient-bg font-medium text-white hover:shadow-lg hover:shadow-[#7928ca]/25 transition-all duration-300 inline-flex items-center"
                  >
                    Parlons de la vôtre
                    <Icon icon="solar:arrow-right-linear" className="ml-2 group-hover:translate-x-1 transition-transform" width={20} />
                  </Link>
                  <Link
                    prefetch={false}
                    href="/atelier/machines"
                    className="px-8 py-4 rounded-full bg-white/5 border border-white/10 font-medium text-white hover:bg-white/10 transition-all duration-300 inline-flex items-center"
                  >
                    Voir les machines de l&apos;atelier
                  </Link>
                  <Link
                    prefetch={false}
                    href="/animations/village-givre"
                    className="px-8 py-4 rounded-full bg-white/5 border border-white/10 font-medium text-white hover:bg-white/10 transition-all duration-300 inline-flex items-center"
                  >
                    Le Village Givré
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
              { '@type': 'ListItem', position: 3, name: 'Urne de Noël', item: PAGE_URL },
            ],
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
            name: 'La maison du père Noël · un dessin glissé, le lutin répond',
            description:
              "À Belfort, dans le chalet du père Noël du Mois Givré, un dessin glissé dans le toit de la maison en pain d'épices : un lutin dit merci et la guirlande s'illumine.",
            thumbnailUrl: [`https://www.idkom.fr${A}/story-poster.webp`, OG_IMAGE],
            uploadDate: '2026-12-06',
            duration: 'PT11S',
            contentUrl: `https://www.idkom.fr${STORY}`,
            publisher: { '@id': 'https://www.idkom.fr/#localbusiness' },
          }),
        }}
      />

      <FooterServer site={data.site} social={data.social} />
    </>
  );
}
