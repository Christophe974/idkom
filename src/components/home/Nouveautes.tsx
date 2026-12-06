import Link from 'next/link';
import Image from 'next/image';
import { ArrowRightUpIcon } from '@/components/Icons';
import Reveal from './Reveal';
import SectionTitle from './SectionTitle';
import s from './home.module.css';

const ASSETS = 'https://olmcbqiojczhupspzedo.supabase.co/storage/v1/object/public/vitrine-assets';

type Famille = 'Animation' | 'Réalisation' | 'Atelier';

const couleurs: Record<Famille, string> = {
  Animation: '#ff2d55',
  Réalisation: '#00d4ff',
  Atelier: '#ff9500',
};

interface Nouveaute {
  href: string;
  famille: Famille;
  titre: string;
  texte: string;
  image: string;
  alt: string;
  /** Emplacement dans la grille (grand écran). */
  place: string;
  /** Cadrage de l'image. */
  cadrage?: string;
  sizes: string;
}

const nouveautes: Nouveaute[] = [
  {
    href: '/animations/le-blind-test',
    famille: 'Animation',
    titre: 'Le Blind Test',
    texte: 'Trois notes, et toute la salle se lève. Le clip passe sur l’écran géant, la lumière compte les secondes.',
    image: `${ASSETS}/projets/blind-test-grand-place-podium-ecran-geant.webp`,
    alt: 'Le podium d’un blind test sur l’écran géant, trois prénoms et leurs scores',
    place: 'lg:col-span-7 lg:row-span-2',
    cadrage: 'object-top',
    sizes: '(max-width: 1024px) 100vw, 58vw',
  },
  {
    href: '/realisations/quiz-party-noel-cite-du-train-mulhouse',
    famille: 'Réalisation',
    titre: 'Quiz Party de Noël à la Cité du Train',
    texte: 'Les tables appelées comme à la gare, la lumière qui passe au vert, 228 téléphones dans la même manche.',
    image: `${ASSETS}/villes/mulhouse-cite-du-train-tables-tubes-lumiere.webp`,
    alt: 'Les tables dressées à la Cité du Train de Mulhouse, entre les wagons, des tubes de lumière roses le long du quai',
    place: 'lg:col-span-5 lg:row-span-3',
    sizes: '(max-width: 1024px) 100vw, 42vw',
  },
  {
    href: '/animations/village-givre',
    famille: 'Animation',
    titre: 'Le Village Givré',
    texte: 'Quatre échoppes sous la glace : le goûter de l’arbre de Noël devient un village.',
    image: `${ASSETS}/animations/village-givre-echoppe.webp`,
    alt: 'Une échoppe du Village Givré, bleue, bordée de stalactites, son comptoir garni',
    place: 'lg:col-span-3 lg:row-span-3',
    sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw',
  },
  {
    href: '/atelier/urne-de-noel',
    famille: 'Atelier',
    titre: 'La maison du père Noël',
    texte: 'Un dessin glissé, un lutin qui répond, un toit qui s’illumine.',
    image: '/urne-noel/chalet.webp',
    alt: 'La maison en pain d’épices du père Noël, à hauteur d’enfant, avec sa fente pour les dessins sur le toit',
    place: 'lg:col-span-4 lg:row-span-3',
    cadrage: 'object-top',
    sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  },
];

const pieces = [
  { src: '/machines/planche-gravee.webp', alt: 'Une planche en bois gravée au laser : le Lion de Belfort sous la citadelle' },
  { src: '/machines/cartes-photo.webp', alt: 'Deux cartes en tilleul gravées, la Voyante et l’Illusionniste' },
  { src: '/machines/boite-photo.webp', alt: 'Le couvercle bleu et or d’une boîte imprimée à l’atelier' },
];

function Etiquette({ famille }: { famille: Famille }) {
  const couleur = couleurs[famille];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider backdrop-blur-sm"
      style={{ color: couleur, borderColor: `${couleur}55`, backgroundColor: 'rgba(9,9,11,0.55)' }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: couleur }} />
      {famille}
    </span>
  );
}

function Fleche() {
  return (
    <span className={s.fleche} aria-hidden="true">
      <ArrowRightUpIcon size={18} />
    </span>
  );
}

function Carte({ n, delay }: { n: Nouveaute; delay: number }) {
  return (
    <Reveal className={n.place} delay={delay}>
      <Link prefetch={false} href={n.href} className={`${s.carte} group`}>
        <Image
          src={n.image}
          alt={n.alt}
          fill
          sizes={n.sizes}
          className={`object-cover ${n.cadrage ?? ''} transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]`}
        />
        <div className={s.voile} />
        <div className="absolute left-5 top-5 z-10">
          <Etiquette famille={n.famille} />
        </div>
        <Fleche />
        <div className="absolute inset-x-0 bottom-0 z-10 p-5 md:p-6">
          <h3 className="text-xl md:text-2xl font-bold text-white leading-tight">{n.titre}</h3>
          <p className="mt-2 max-w-md text-sm text-zinc-300 leading-relaxed">{n.texte}</p>
        </div>
      </Link>
    </Reveal>
  );
}

/** Les pages les plus récentes du site, en mosaïque. */
export default function Nouveautes() {
  return (
    <section id="nouveautes" className="mt-24 scroll-mt-24">
      <Reveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <SectionTitle
            surtitre="Nouveau · décembre 2026"
            titre={<>Tout frais, <span className="gradient-text">tout chaud</span></>}
            texte="Ce qu’on vient de jouer, de monter et d’allumer : six pages à ouvrir."
          />
        </div>
      </Reveal>

      <div className={s.mosaique}>
        <Carte n={nouveautes[0]} delay={0} />
        <Carte n={nouveautes[1]} delay={90} />

        {/* Show de lumière : douze tubes qui battent, dessinés en CSS */}
        <Reveal className="lg:col-span-7 lg:row-span-1" delay={0}>
          <Link prefetch={false} href="/animations/show-lumiere-pix-tube" className={`${s.carte} ${s.carteLumiere} group`}>
            <div className={s.tubes} aria-hidden="true">
              {Array.from({ length: 12 }, (_, i) => (
                <span key={i} className={s.tube} style={{ animationDelay: `${i * 0.18}s` }} />
              ))}
            </div>
            <div className={s.voileLumiere} />
            <Fleche />
            <div className="relative z-10 flex flex-1 flex-col justify-end p-5 md:p-6 lg:max-w-[62%]">
              <div><Etiquette famille="Animation" /></div>
              <h3 className="mt-3 text-xl md:text-2xl font-bold text-white leading-tight">Le show de lumière</h3>
              <p className="mt-2 text-sm text-zinc-300 leading-relaxed">
                Le noir. Un battement. Puis douze tubes de lumière qui racontent la même histoire, à la seconde près.
              </p>
            </div>
          </Link>
        </Reveal>

        <Carte n={nouveautes[2]} delay={0} />
        <Carte n={nouveautes[3]} delay={90} />

        {/* Nos machines : trois pièces sorties de l'atelier */}
        <Reveal className="lg:col-span-5 lg:row-span-3" delay={180}>
          <Link prefetch={false} href="/atelier/machines" className={`${s.carte} ${s.carteAtelier} group`}>
            <Fleche />
            <div className="relative z-10 flex flex-1 flex-col p-5 md:p-6">
              <div><Etiquette famille="Atelier" /></div>
              <h3 className="mt-3 text-xl md:text-2xl font-bold text-white leading-tight">Nos machines</h3>
              <p className="mt-2 max-w-sm text-sm text-zinc-300 leading-relaxed">
                Une idée le matin, une pièce dans la main le soir. Bois gravé, pièces imprimées, textile : tout sort de l’atelier.
              </p>
              <div className={s.pieces}>
                {pieces.map((p, i) => (
                  <div key={p.src} className={s.piece} style={{ ['--i' as string]: i }}>
                    <Image src={p.src} alt={p.alt} fill sizes="(max-width: 1024px) 33vw, 14vw" className="object-cover" />
                  </div>
                ))}
              </div>
            </div>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
