import { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import { getHomepageData, getCityPages } from '@/lib/api';
import { IMAGE_PARTAGE } from '@/lib/seo';

export const metadata: Metadata = {
  title: "Animation d'entreprise par ville : séminaires, soirées, team building",
  description: "Séminaires, soirées d'entreprise, team building et assemblées générales animés à Montbéliard, Belfort, Besançon, Mulhouse, Strasbourg et Lyon : soirée à thème, blind test, quiz en direct, bar à goodies.",
  alternates: {
    canonical: 'https://www.idkom.fr/animations-evenementielles',
    languages: { 'fr': 'https://www.idkom.fr/animations-evenementielles' },
  },
  openGraph: {
    title: "Animation d'entreprise par ville : séminaires, soirées, team building | iDkom",
    description: "Séminaires, soirées d'entreprise et team building animés près de chez vous : soirée à thème, blind test, quiz en direct, bar à goodies.",
    url: 'https://www.idkom.fr/animations-evenementielles',
    siteName: 'iDkom',
    locale: 'fr_FR',
    type: 'website',
    images: [IMAGE_PARTAGE],
  },
};

export const revalidate = 3600;

const defaultConcepts = [
  { name: 'Bar Goodies', icon: 'solar:gift-linear' },
  { name: 'Photobooth IA', icon: 'solar:camera-linear' },
  { name: 'Kermesse 2.0', icon: 'solar:gamepad-linear' },
  { name: 'Stands BeMatrix', icon: 'solar:widget-linear' },
  { name: 'Roue des Avis', icon: 'solar:star-shine-linear' },
  { name: 'Quiz Interactif', icon: 'solar:question-circle-linear' },
];

export default async function AnimationsEvenementiellesPage() {
  const [data, cities] = await Promise.all([
    getHomepageData(),
    getCityPages(),
  ]);

  return (
    <>
      <NavbarServer />

      <main className="relative z-10 min-h-screen">
        {/* Hero */}
        <section className="pt-32 pb-20 px-6">
          <div className="max-w-7xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 etiquette text-sm mb-6">
              <Icon icon="solar:map-point-linear" width={18} />
              Nos implantations en France
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-encre leading-tight mb-6">
              Animations <span className="titre-couleur">événementielles</span>
              <br />
              <span className="text-encre-2 text-3xl md:text-4xl">partout en France</span>
            </h1>
            <p className="text-lg text-encre-2 max-w-3xl mx-auto mb-12 leading-relaxed">
              Notre atelier est entre Belfort et Montbéliard. De là partent les soirées à thème,
              les team buildings, les blind tests et les bars à goodies qui animent vos séminaires
              et soirées d&apos;entreprise, dans votre ville.{' '}
              <Link href="/seminaire-soiree-entreprise" className="text-accent hover:underline">Voir les formats de séminaire et de soirée</Link>
            </p>
          </div>
        </section>

        {/* Concepts */}
        <section className="pb-20 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {defaultConcepts.map((concept) => (
                <div
                  key={concept.name}
                  className="p-4 rounded-2xl carte text-center transition-all"
                >
                  <div
                    className="pave w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3"
                  >
                    <Icon icon={concept.icon} width={24} />
                  </div>
                  <p className="text-encre text-sm font-medium">{concept.name}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Cities Grid */}
        <section className="s-blanc py-20 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-encre mb-4">
                Nos <span className="titre-couleur">villes d'intervention</span>
              </h2>
              <p className="text-encre-2 max-w-2xl mx-auto">
                Cliquez sur une ville pour découvrir nos animations et références locales.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cities.map((city) => (
                <Link
                  key={city.slug}
                  href={`/animations-evenementielles/${city.slug}`}
                  prefetch={false}
                  className="group p-6 rounded-3xl carte hover:border-tomate/30 transition-all duration-500 hover:-translate-y-2"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-encre group-hover:text-accent transition-colors">
                        {city.city_name}
                      </h3>
                      <p className="text-encre-2 text-sm">
                        {city.department} ({city.department_code})
                      </p>
                    </div>
                    <div className="pave w-10 h-10 rounded-xl flex items-center justify-center transition-colors">
                      <Icon icon="solar:map-point-linear" className="text-accent" width={20} />
                    </div>
                  </div>
                  {city.description && (
                    <p className="text-encre-2 text-sm line-clamp-2 mb-4">{city.description}</p>
                  )}
                  <div className="flex items-center text-sm text-accent group-hover:gap-2 transition-all">
                    Découvrir
                    <Icon icon="solar:arrow-right-linear" className="ml-1 group-hover:translate-x-1 transition-transform" width={16} />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-encre mb-6">
              Votre ville n'est pas listée ?
            </h2>
            <p className="text-encre-2 mb-8 max-w-2xl mx-auto">
              Nous intervenons dans toute la France. Contactez-nous pour discuter
              de votre projet événementiel, où que vous soyez.
            </p>
            <Link
              prefetch={false}
              href="/contact"
              className="group px-10 py-5 rounded-full bouton font-semibold text-lg transition-all duration-300 inline-flex items-center"
            >
              Parlons de votre projet
              <Icon icon="solar:arrow-right-linear" className="ml-3 group-hover:translate-x-2 transition-transform" width={24} />
            </Link>
          </div>
        </section>
      </main>

      {/* ItemList Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'Animations événementielles iDkom en France',
            numberOfItems: cities.length,
            itemListElement: cities.map((city, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: `Animations événementielles à ${city.city_name}`,
              url: `https://www.idkom.fr/animations-evenementielles/${city.slug}`,
            })),
          }),
        }}
      />

      <FooterServer site={data.site} social={data.social} />
    </>
  );
}
