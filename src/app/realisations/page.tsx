import { Fragment } from 'react';
import { couleurEtiquette } from '@/lib/couleurs';
import Link from 'next/link';
import Image from 'next/image';
import Counter from '@/components/Counter';
import CTASection from '@/components/CTASection';
import s from '@/components/realisation/realisation.module.css';
import { Icon } from '@iconify/react';
import { getProjets, getHomepageData } from '@/lib/api';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';

export const revalidate = 300;

export const metadata = {
  title: '600+ Projets événementiels — Stands, Digital & Salons',
  description: 'Découvrez nos réalisations : stands BeMatrix pour salons professionnels, solutions digitales et événements d\'entreprise. La Poste, EDF, Crédit Mutuel nous font confiance.',
  alternates: { canonical: 'https://www.idkom.fr/realisations' },
};

export default async function RealisationsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const params = await searchParams;
  const activeCategory = params.category || null;

  const [projets, homeData] = await Promise.all([
    getProjets(activeCategory ? { category: activeCategory } : undefined),
    getHomepageData(),
  ]);

  const categories = homeData.categories;

  return (
    <>
      <NavbarServer />

      <main className="relative z-10">
        <section className="s-nuit overflow-clip pt-32 pb-16">
          <div className="mx-auto mb-14 flex max-w-7xl flex-wrap items-end justify-between gap-x-12 gap-y-6 px-6">
          <h1 className="text-6xl md:text-8xl font-bold leading-none text-encre">
            Nos <span className="titre-couleur">réalisations</span>
          </h1>
          <p className="text-lg md:text-xl max-w-md leading-relaxed">
            Chaque projet est une histoire unique. Découvrez comment nous transformons les idées en expériences mémorables.
          </p>
          </div>
          {/* Les photos passent, deux fois de suite pour boucler sans couture */}
          <div className={s.defile} aria-hidden="true">
            {[...projets, ...projets].map((p, i) => p.image?.url && (
              <span key={i}><Image src={p.image.url} alt="" fill sizes="320px" className="object-cover" /></span>
            ))}
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-6 pt-12 pb-20">

        {/* Categories Filter */}
        <div className="flex flex-wrap gap-3 mb-10">
          <Link
            prefetch={false}
            href="/realisations"
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              !activeCategory
                ? 'pave'
                : 'bg-voile text-encre-2 hover:bg-voile hover:text-encre'
            }`}
          >
            Tous
          </Link>
          {categories.map((cat) => (
            <Link
              prefetch={false}
              key={cat.id}
              href={`/realisations?category=${cat.slug}`}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                activeCategory === cat.slug
                  ? 'font-semibold'
                  : 'bg-voile text-encre-2 hover:bg-voile hover:text-encre'
              }`}
              style={activeCategory === cat.slug ? couleurEtiquette(cat.color) : {}}
            >
              {cat.name}
              {cat.count ? <span className="ml-2 opacity-75">({cat.count})</span> : null}
            </Link>
          ))}
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projets.map((projet, i) => {
            const year = projet.project_date ? new Date(projet.project_date).getFullYear() : null;
            const prev = i > 0 ? projets[i - 1] : null;
            const prevYear = prev?.project_date ? new Date(prev.project_date).getFullYear() : null;
            const showYear = i === 0 || year !== prevYear;
            return (
            <Fragment key={projet.slug}>
            {showYear && (
              <div className="col-span-full flex items-center gap-6 pt-12 first:pt-4">
                <span className="titre text-5xl md:text-7xl font-bold leading-none titre-couleur">{year ? <Counter target={String(year)} /> : 'Sans date'}</span>
                <span className="h-px flex-1 bg-voile" aria-hidden="true" />
              </div>
            )}
            <Link
              prefetch={false}
              href={`/realisations/${projet.slug}`}
              className={`group bento-card rounded-3xl overflow-hidden carte ${i === 0 ? 'md:col-span-2 lg:row-span-2' : ''}`}
            >
              {/* Image */}
              <div className="aspect-video bg-voile relative overflow-hidden">
                {projet.image?.url ? (
                  <img
                    src={projet.image.url}
                    alt={projet.image.alt || projet.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <>
                    <div className="absolute inset-0 bg-grid opacity-30"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Icon icon="solar:gallery-wide-linear" className="text-encre-3" width={48} />
                    </div>
                  </>
                )}
                {/* Category badge */}
                {projet.category && (
                  <div
                    className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm"
                    style={couleurEtiquette(projet.category.color)}
                  >
                    {projet.category.name}
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-6">
                <h2 className={`${i === 0 ? 'text-2xl md:text-4xl' : 'text-xl'} font-bold leading-tight text-encre mb-3 decoration-tomate decoration-[3px] underline-offset-4 group-hover:underline`}>
                  {projet.title}
                </h2>
                <p className={`text-encre-2 mb-4 ${i === 0 ? 'text-lg' : 'text-sm line-clamp-2'}`}>{projet.excerpt}</p>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4 text-encre-2">
                    {projet.location && (
                      <span className="flex items-center gap-1">
                        <Icon icon="solar:map-point-linear" width={16} />
                        {projet.location}
                      </span>
                    )}
                    {projet.project_date && (
                      <span className="flex items-center gap-1">
                        <Icon icon="solar:calendar-linear" width={16} />
                        {new Date(projet.project_date).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}
                      </span>
                    )}
                  </div>
                  <span className="text-accent-2 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                    Voir <Icon icon="solar:arrow-right-linear" width={16} />
                  </span>
                </div>
              </div>
            </Link>
            </Fragment>
            );
          })}
        </div>

        {projets.length === 0 && (
          <div className="text-center py-16">
            <Icon icon="solar:folder-open-linear" className="text-encre-3 mx-auto mb-4" width={64} />
            <p className="text-encre-2">Aucun projet pour le moment</p>
          </div>
        )}
        </div>
        <CTASection />
      </main>

      <FooterServer site={homeData.site} social={homeData.social} />
    </>
  );
}
