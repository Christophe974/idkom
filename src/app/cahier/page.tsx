import { Metadata } from 'next';
import Link from 'next/link';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import { getHomepageData } from '@/lib/api';
import { insecable } from '@/lib/typo';
import MachineIdees from './MachineIdees';

// Page du QR code imprimé au dos des cahiers offerts en 2027 (« Cahier d'idées pas très sages »).
// L'adresse /cahier est sur le papier : elle doit rester en ligne, même si le contenu change.
// Hors de Google et du plan du site : on y arrive par le cahier.

export const metadata: Metadata = {
  title: 'La machine à idées pas très sages',
  description: "Panne d'idée ? La machine en a une, plus ou moins raisonnable.",
  alternates: { canonical: 'https://www.idkom.fr/cahier' },
  robots: { index: false, follow: true },
};

export const revalidate = 3600;

export default async function PageCahier() {
  const { site, social } = await getHomepageData();

  return (
    <>
      <NavbarServer />
      <main>
        <section className="s-vert px-5 pt-24 pb-16">
          <div className="mx-auto max-w-2xl">
            <h1 className="text-center text-4xl sm:text-5xl font-extrabold text-encre">
              La machine à idées <span className="titre-couleur">pas très sages</span>
            </h1>
            <p className="mt-3 mb-7 text-center text-lg text-encre-2">
              {insecable("Recopiez-la dans votre cahier, personne ne saura.")}
            </p>
            <MachineIdees />
          </div>
        </section>

        <section className="s-moutarde px-5 py-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-encre">{insecable('Et la vôtre, elle dit quoi ?')}</h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-encre-2">
              {insecable("Une soirée, un séminaire, un stand, un objet à offrir : racontez-moi celle que vous n'osez pas montrer au chef. Les pas très sages sont mes préférées.")}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link href="/contact" className="bouton px-7 py-4 text-lg">Raconter mon idée</Link>
              <Link href="/" className="bouton-2 px-7 py-4 text-lg">Voir le site</Link>
            </div>
          </div>
        </section>
      </main>
      <FooterServer site={site} social={social} />
    </>
  );
}
