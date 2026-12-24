import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import type { SiteSettings, Social } from '@/lib/api';
import FormulaireContact from './FormulaireContact';
import s from './contact.module.css';

interface ContactPageProps {
  site: SiteSettings;
  social: Social;
}

const ITINERAIRE = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent('iDkom, ZA de la Preusse, 70400 Brevilliers')}`;

const SUITE = [
  { titre: 'Je vous lis', fond: '#e8442e', encre: '#ffffff', texte: 'Et je vous réponds sous 48 h, avec mes premières questions.' },
  { titre: 'On en parle', fond: '#f2a900', encre: '#4a1942', texte: 'Une demi-heure en visio, au téléphone ou à l’atelier.' },
  { titre: 'Vous recevez notre proposition', fond: '#1f7a5c', encre: '#ffffff', texte: 'Le déroulé, le matériel et le prix, noir sur blanc.' },
];

export default function ContactPage({ site, social }: ContactPageProps) {
  const tel = `tel:${site.phone.replace(/\s/g, '')}`;

  return (
    <>
      <Navbar />

      <main>
        <section className="s-creme px-6 pb-20 pt-28 md:pt-32">
          <div className="mx-auto grid max-w-7xl gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:grid-rows-[auto_1fr]">
            <div data-immobile>
              <h1 className="text-5xl font-bold leading-[1.02] text-encre md:text-6xl">
                Parlons de votre <span className="titre-couleur">projet</span>
              </h1>

              <div className="mt-8 flex items-start gap-5">
                <img
                  src="/images/christophe-portrait.webp"
                  alt="Christophe Bracchini, fondateur d’iDkom"
                  width={480}
                  height={480}
                  className="h-24 w-24 shrink-0 -rotate-3 rounded-3xl object-cover sm:h-32 sm:w-32"
                />
                <p className={`${s.bulle} carte rounded-xl px-5 py-4 leading-relaxed sm:text-lg`}>
                  Bonjour, moi c’est <strong className="text-encre">Christophe</strong>. Dites-moi en deux mots ce que vous avez en tête,
                  c’est moi qui vous réponds.
                </p>
              </div>

              <ul className="mt-8 grid grid-cols-2 gap-3">
                <li>
                  <a href={tel} className="bouton flex h-full flex-col px-3.5 py-3.5 sm:px-5 sm:py-4">
                    <span className="text-sm font-medium opacity-90">Au téléphone</span>
                    <span className="sm:text-xl">{site.phone}</span>
                  </a>
                </li>
                <li>
                  <Link prefetch={false} href="/rendez-vous" className="bouton-2 flex h-full flex-col px-3.5 py-3.5 sm:px-5 sm:py-4">
                    <span className="text-sm font-medium">En visio, 30 minutes</span>
                    <span className="sm:text-xl">Choisir un créneau</span>
                  </Link>
                </li>
              </ul>
              <p className="mt-4">
                Ou par e-mail :{' '}
                <a href={`mailto:${site.email}`} className="font-semibold text-encre underline decoration-tomate decoration-2 underline-offset-4">
                  {site.email}
                </a>
              </p>
            </div>

            <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <FormulaireContact telephone={site.phone} email={site.email} />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-encre md:text-3xl">Et après ?</h2>
              <ol className="mt-5 grid gap-5">
                {SUITE.map((e, i) => (
                  <li key={e.titre} className="flex gap-4">
                    <span className="pave titre grid h-11 w-11 shrink-0 place-items-center rounded-xl text-xl font-bold" style={{ background: e.fond, color: e.encre }} aria-hidden="true">{i + 1}</span>
                    <div>
                      <h3 className="text-lg font-bold text-encre">{e.titre}</h3>
                      <p className="leading-relaxed">{e.texte}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="s-vert px-6 py-16 md:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
            <div className="piece overflow-hidden rounded-3xl">
              <img
                src="/images/atelier-exterieur.webp"
                alt="Le bâtiment de l’atelier iDkom, à Brevilliers"
                loading="lazy"
                width={1536}
                height={1024}
                className="aspect-[3/2] w-full object-cover"
              />
            </div>
            <div>
              <h2 className="text-4xl font-bold leading-tight text-encre md:text-5xl">Vous passez dans le coin ?</h2>
              <p className="mt-5 text-lg leading-relaxed">
                L’atelier est à Brevilliers, entre Belfort et Montbéliard. Un petit coup de fil avant, pour être sûr qu’on ne soit pas
                partis monter un stand.
              </p>
              <address className="mt-5 text-lg font-semibold not-italic text-encre">{site.address}</address>
              <a href={ITINERAIRE} target="_blank" rel="noopener noreferrer" className="bouton mt-7 inline-flex px-6 py-3.5 text-lg">
                Voir l’itinéraire
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer site={site} social={social} />
    </>
  );
}
