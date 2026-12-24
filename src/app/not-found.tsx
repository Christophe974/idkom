import Link from 'next/link';
import type { Metadata } from 'next';
import NavbarServer from '@/components/NavbarServer';

export const metadata: Metadata = {
  title: 'Page introuvable',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <>
      <NavbarServer />
      <main className="s-creme min-h-screen flex items-center justify-center px-6 pt-24 pb-16">
        <div className="text-center max-w-md">
          <p className="titre flex justify-center gap-2 text-[9rem] leading-none font-black" aria-label="Erreur 404">
            <span className="inline-block -rotate-6 text-tomate">4</span>
            <span className="inline-block rotate-3 text-moutarde">0</span>
            <span className="inline-block rotate-6 text-vert">4</span>
          </p>
          <h1 className="mt-6 text-3xl font-bold text-encre">Page introuvable</h1>
          <p className="mt-3 text-lg text-encre-2">
            La page que vous recherchez n&apos;existe pas ou a été déplacée.
          </p>
          <Link href="/" className="mt-8 bouton inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold">
            Retour à l&apos;accueil
          </Link>
        </div>
      </main>
    </>
  );
}
