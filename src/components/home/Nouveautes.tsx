import Link from 'next/link';
import Image from 'next/image';
import Reveal from './Reveal';
import s from './home.module.css';

const ASSETS = 'https://olmcbqiojczhupspzedo.supabase.co/storage/v1/object/public/vitrine-assets';

interface Nouveaute {
  href: string;
  titre: string;
  texte: string;
  image?: string;
  alt?: string;
  cadrage?: string;
  /** Grande carte : la moitié de la largeur, sinon un tiers. */
  grande?: boolean;
}

// À tenir à jour : la plus récente en tête, retirer la plus ancienne (et changer le mois plus bas).
const nouveautes: Nouveaute[] = [
  {
    href: '/animations/le-blind-test',
    titre: 'Le blind test',
    texte: 'Trois notes, et toute la salle se lève. Le clip passe sur l’écran géant, la lumière compte les secondes.',
    image: `${ASSETS}/projets/blind-test-grand-place-podium-ecran-geant.webp`,
    alt: 'Le podium d’un blind test sur l’écran géant, trois prénoms et leurs scores',
    cadrage: 'object-top',
    grande: true,
  },
  {
    href: '/animations/show-lumiere-pix-tube',
    titre: 'Le show de lumière',
    texte: 'Le noir. Un battement. Puis douze tubes de lumière qui racontent la même histoire, à la seconde près.',
    grande: true,
  },
  {
    href: '/animations/village-givre',
    titre: 'Le Village Givré',
    texte: 'Quatre échoppes sous la glace : le goûter de l’arbre de Noël devient un village.',
    image: `${ASSETS}/animations/village-givre-echoppe.webp`,
    alt: 'Une échoppe du Village Givré, bleue, bordée de stalactites, son comptoir garni',
  },
  {
    href: '/atelier/urne-de-noel',
    titre: 'La maison du père Noël',
    texte: 'Un dessin glissé, un lutin qui répond, un toit qui s’illumine.',
    image: '/urne-noel/chalet.webp',
    alt: 'La maison en pain d’épices du père Noël, à hauteur d’enfant, avec sa fente pour les dessins sur le toit',
    cadrage: 'object-top',
  },
  {
    href: '/atelier/machines',
    titre: 'Nos machines',
    texte: 'Une idée le matin, une pièce dans la main le soir. Bois gravé, pièces imprimées, textile : tout sort de l’atelier.',
    image: '/machines/planche-gravee.webp',
    alt: 'Une planche en bois gravée au laser : le Lion de Belfort sous la citadelle',
  },
];

/** Les pages les plus récentes du site. */
export default function Nouveautes() {
  return (
    <section id="nouveautes" className="py-20 md:py-28 px-6 scroll-mt-16">
      <div className="max-w-7xl mx-auto">
        <Reveal>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
            <h2 className="text-4xl md:text-5xl font-bold text-encre">Tout frais, tout chaud</h2>
            <p className="text-lg">Ce qu’on vient de jouer, de monter et d’allumer en décembre 2026.</p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-5">
          {nouveautes.map((n, i) => (
            <Reveal
              key={n.href}
              delay={(i % 3) * 80}
              className={n.grande ? 'lg:col-span-3' : `lg:col-span-2 ${i === nouveautes.length - 1 ? 'sm:col-span-2' : ''}`}
            >
              <Link prefetch={false} href={n.href} className={`${s.carteNouveaute} carte piece group`}>
                <div className={`relative overflow-hidden ${n.grande ? 'h-60 md:h-72' : 'h-60'}`}>
                  {n.image ? (
                    <Image
                      src={n.image}
                      alt={n.alt ?? ''}
                      fill
                      sizes={n.grande ? '(max-width: 640px) 100vw, 50vw' : '(max-width: 640px) 100vw, 33vw'}
                      className={`object-cover ${n.cadrage ?? ''} transition-transform duration-700 group-hover:scale-105`}
                    />
                  ) : (
                    <div className={s.tubes} aria-hidden="true">
                      {Array.from({ length: 12 }, (_, t) => (
                        <span key={t} className={s.tube} style={{ animationDelay: `${t * 0.18}s` }} />
                      ))}
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-2xl font-bold text-encre">{n.titre}</h3>
                  <p className="mt-2 leading-relaxed">{n.texte}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
