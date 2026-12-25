import Link from 'next/link';
import { Icon } from '@iconify/react';
import { getAnimations, getHomepageData, type Animation } from '@/lib/api';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';

export const revalidate = 300;

export const metadata = {
  title: "Animations pour séminaires, soirées d'entreprise et salons",
  description: "Soirée western, kermesse en équipes, blind test géant, bar à goodies : les animations iDkom pour vos séminaires, soirées d'entreprise, assemblées générales et salons, en Franche-Comté et partout en France.",
  alternates: { canonical: 'https://www.idkom.fr/animations' },
};

export default async function AnimationsPage() {
  let animations: Animation[] = [];
  try {
    animations = await getAnimations({ per_page: 12 });
  } catch {
    animations = [];
  }
  const homeData = await getHomepageData();

  return (
    <>
      <NavbarServer />

      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-28 pb-16">
        {/* Header */}
        <div className="mb-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 etiquette text-sm font-medium mb-6">
            <Icon icon="solar:mask-happly-linear" width={18} />
            Expériences uniques
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-encre mb-6">
            Animations pour <span className="titre-couleur">séminaires et soirées</span>
          </h1>
          <p className="text-encre-2 text-lg max-w-2xl mx-auto">
            Pour un séminaire, une soirée d&apos;entreprise, une assemblée générale ou un salon : chacun joue sur son
            téléphone, le classement tombe sur grand écran, et tout le monde repart avec une histoire à raconter.{' '}
            <Link href="/seminaire-soiree-entreprise" className="text-accent hover:underline">Organiser un séminaire ou une soirée</Link>
          </p>
        </div>

        {/* Animations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {animations.map((anim, index) => (
            <Link
              prefetch={false}
              key={anim.slug}
              href={`/animations/${anim.slug}`}
              className="group relative bento-card rounded-2xl overflow-hidden carte"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Image — ratio 16:9 conforme à l'admin (image à la une 1920×1080) */}
              <div className="aspect-video bg-voile relative overflow-hidden">
                {anim.image?.url ? (
                  <img
                    src={anim.image.url}
                    alt={anim.image.alt || anim.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                ) : (
                  <>
                    <div className="absolute inset-0 bg-grid opacity-30"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Icon icon="solar:mask-happly-linear" className="text-encre-3" width={64} />
                    </div>
                  </>
                )}
                {/* Gradient overlay on hover */}

                {/* Steps count badge (pas pour le bar à goodies : sa page dédiée n'affiche plus ces étapes) */}
                {anim.slug !== 'le-bar-goodies' && anim.steps_count && anim.steps_count > 0 && (
                  <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-voile backdrop-blur-sm text-xs font-medium text-accent-3 flex items-center gap-1.5">
                    <Icon icon="solar:play-circle-linear" width={14} />
                    {anim.steps_count} étape{anim.steps_count > 1 ? 's' : ''}
                  </div>
                )}

                {/* Featured badge */}
                {anim.is_featured && (
                  <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-tomate/20 backdrop-blur-sm text-xs font-medium text-accent flex items-center gap-1.5">
                    <Icon icon="solar:star-bold" width={14} />
                    Coup de coeur
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-6">
                <h2 className="text-xl font-bold text-encre mb-2 group-hover:text-accent transition-colors">
                  {anim.title}
                </h2>
                <p className="text-encre-2 text-sm mb-4 line-clamp-2">{anim.excerpt}</p>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-encre-3 text-xs">
                    {anim.published_at && new Date(anim.published_at).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                  </span>
                  <span className="text-accent-2 group-hover:translate-x-1 transition-transform flex items-center gap-1 font-medium">
                    Découvrir <Icon icon="solar:arrow-right-linear" width={16} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {animations.length === 0 && (
          <div className="text-center py-20">
            <Icon icon="solar:mask-happly-linear" className="text-encre-3 mx-auto mb-4" width={64} />
            <p className="text-encre-2 text-lg mb-2">Aucune animation pour le moment</p>
            <p className="text-encre-3 text-sm">Nos animations arrivent bientôt !</p>
          </div>
        )}

        {/* CTA Section */}
        {animations.length > 0 && (
          <div className="mt-16 text-center">
            <div className="encart rounded-2xl p-10">
              <h2 className="text-2xl font-bold text-encre mb-3">Une animation pour votre événement ?</h2>
              <p className="text-encre-2 mb-6 max-w-lg mx-auto">
                Chaque animation peut être personnalisée aux couleurs de votre marque. Parlons de votre projet !
              </p>
              <Link
                prefetch={false}
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 bouton font-medium rounded-lg transition-opacity"
              >
                <Icon icon="solar:chat-round-dots-linear" width={20} />
                Nous contacter
              </Link>
            </div>
          </div>
        )}
      </main>

      <FooterServer site={homeData.site} social={homeData.social} />
    </>
  );
}
