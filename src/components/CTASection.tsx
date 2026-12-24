import Link from 'next/link';
import PluieBadges from '@/components/mouvement/PluieBadges';

interface CTASectionProps {
  phone?: string;
}

/** Bande moutarde de fin de page : le rendez-vous et le téléphone, en grand. */
export default function CTASection({ phone = '06 37 75 40 64' }: CTASectionProps) {
  return (
    <section id="contact" className="s-moutarde px-6 py-20 md:py-28">
        <PluieBadges />
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-10">
        <div>
          <h2 className="text-5xl md:text-7xl font-bold leading-none text-encre">Un projet en tête ?</h2>
          <p className="mt-5 max-w-lg text-xl leading-relaxed">
            Discutons de votre prochain événement. Pas de blabla commercial, juste des solutions concrètes.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={`tel:${phone.replace(/\s/g, '')}`} className="bouton inline-flex items-center px-7 py-4 text-xl">
            {phone}
          </a>
          <Link prefetch={false} href="/rendez-vous" className="bouton-2 inline-flex items-center px-7 py-4 text-xl">
            Prendre rendez-vous
          </Link>
        </div>
      </div>
    </section>
  );
}
