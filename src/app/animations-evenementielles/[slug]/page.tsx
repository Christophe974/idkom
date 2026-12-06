import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import AmbientBackground from '@/components/AmbientBackground';
import { getHomepageData, getCityPageBySlug } from '@/lib/api';
import { pageTitle } from '@/lib/seo';
import type { CityPage as CityPageData, CityPageConcept } from '@/lib/api';

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ slug: string }>;
}

const defaultConcepts: CityPageConcept[] = [
  { name: 'PULSE', description: 'Le jeu de votre soirée sur le téléphone de chacun : équipes, duels, blind test, enchères et classement en direct sur grand écran.', icon: 'solar:gamepad-linear', link: '/animations/pulse' },
  { name: 'Team building', description: "Des équipes tirées au sort, des jeux d'un quart d'heure entre deux séances de travail, un classement qui bouge sur l'écran.", icon: 'solar:users-group-two-rounded-linear', link: '/team-building' },
  { name: 'Soirée à thème', description: 'Western, casino, années 90 : un décor, des tables de jeu, une monnaie sur le téléphone de chacun et une vente aux enchères pour finir.', icon: 'solar:moon-stars-linear', link: '/animations/la-ruee-vers-l-or' },
  { name: 'Blind test géant', description: 'Chacun joue sur son téléphone, puis un finaliste par équipe monte face à la salle.', icon: 'solar:music-notes-linear', link: '/animations/le-blind-test' },
  { name: 'Quiz en direct sur grand écran', description: "La salle répond en trente secondes, les réponses tombent à l'écran.", icon: 'solar:question-circle-linear', link: '/seminaire-soiree-entreprise' },
  { name: 'Bar à goodies', description: 'Chaque invité repart avec un souvenir fabriqué sous ses yeux, à son nom.', icon: 'solar:gift-linear', link: '/animations/le-bar-goodies' },
];

const CITY_ASSETS = 'https://olmcbqiojczhupspzedo.supabase.co/storage/v1/object/public/vitrine-assets/villes';

// Photos et récit d'une soirée réelle, pour les villes où l'on a de quoi montrer.
interface CityShowcase {
  kicker: string;
  title: string;
  paragraphs: string[];
  points: { icon: string; label: string; text: string }[];
  photos: { src: string; alt: string; width: number; height: number }[];
  caption: string;
}

const cityShowcases: Record<string, CityShowcase> = {
  mulhouse: {
    kicker: 'Cité du Train · Mulhouse',
    title: 'Le jeu, la lumière et le son ne font qu’un',
    paragraphs: [
      'Le long des locomotives, une rangée de tubes de lumière. Quand la question tombe, ils se remplissent comme une jauge. À cinq secondes de la fin, ils s’affolent. Puis le noir, et toute la salle retient son souffle.',
      'À la révélation, tout part ensemble : le morceau dans les enceintes, la réponse sur le grand écran, la lumière qui explose le long des quais. Au podium, la salle passe à l’or. Personne n’appuie sur trois boutons : chez nous, le blind test, l’écran, le son et la lumière sont reliés.',
    ],
    points: [
      { icon: 'solar:smartphone-linear', label: 'Sur les téléphones', text: 'Chacun répond depuis sa table, le classement bouge en direct sur le grand écran.' },
      { icon: 'solar:lightbulb-bolt-linear', label: 'Dans la lumière', text: 'Les tubes comptent les secondes, s’éteignent, puis fêtent la bonne réponse.' },
      { icon: 'solar:music-notes-linear', label: 'Dans les enceintes', text: 'L’extrait part avec la question, le morceau revient en grand à la révélation.' },
    ],
    photos: [
      { src: `${CITY_ASSETS}/mulhouse-cite-du-train-tables-tubes-lumiere.webp`, alt: 'Tables dressées pour une soirée d’entreprise à la Cité du Train de Mulhouse, tubes de lumière roses le long des voitures anciennes', width: 960, height: 1280 },
      { src: `${CITY_ASSETS}/mulhouse-cite-du-train-locomotive-tubes-lumiere.webp`, alt: 'Tubes de lumière iDkom alignés le long d’une locomotive à vapeur à la Cité du Train de Mulhouse', width: 721, height: 1280 },
    ],
    caption: 'Cité du Train, Mulhouse : nos tubes de lumière le long des quais, avant l’arrivée des invités. Soirée organisée par DAUDEY Organisation.',
  },
};

const conceptColors = ['#ff2d55', '#7928ca', '#00d4ff', '#22c55e', '#f59e0b', '#ec4899'];

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const city = await getCityPageBySlug(slug);
    // Fallback SEO : si le CMS ne renseigne pas title/description, on génère un défaut
    // propre (sinon le <title> ressort vide → « | iDkom »).
    const title =
      pageTitle(city.seo?.title) ||
      `Animation d'entreprise à ${city.city_name} : séminaires, soirées, team building`;
    const description =
      city.seo?.description?.trim() ||
      `Séminaire, soirée d'entreprise, team building à ${city.city_name} : soirées à thème, blind test, quiz en direct. On arrive avec les écrans, le son, les jeux et les animateurs.`;
    return {
      title,
      description,
      alternates: {
        canonical: `https://www.idkom.fr/animations-evenementielles/${slug}`,
        languages: { 'fr': `https://www.idkom.fr/animations-evenementielles/${slug}` },
      },
      openGraph: {
        title: `${title} | iDkom`,
        description,
        url: `https://www.idkom.fr/animations-evenementielles/${slug}`,
        siteName: 'iDkom',
        locale: 'fr_FR',
        type: 'website',
      },
    };
  } catch {
    return { title: 'Page non trouvée', robots: { index: false } };
  }
}

export default async function CityPage({ params }: PageProps) {
  const { slug } = await params;

  let city: CityPageData;
  try {
    city = await getCityPageBySlug(slug);
  } catch {
    notFound();
  }

  const data = await getHomepageData();
  const concepts = city.concepts && city.concepts.length > 0 ? city.concepts : defaultConcepts;
  const faq = city.faq || [];
  const venues = city.venues || [];
  const showcase = cityShowcases[city.slug];

  return (
    <>
      <AmbientBackground />
      <NavbarServer />

      <main className="relative z-10 min-h-screen">
        {/* Breadcrumbs */}
        <nav className="pt-28 px-6" aria-label="Fil d'Ariane">
          <div className="max-w-7xl mx-auto">
            <ol className="flex items-center gap-2 text-sm text-zinc-500">
              <li><Link href="/" className="hover:text-white transition-colors">Accueil</Link></li>
              <li><Icon icon="solar:alt-arrow-right-linear" width={14} /></li>
              <li><Link href="/animations-evenementielles" className="hover:text-white transition-colors">Animations événementielles</Link></li>
              <li><Icon icon="solar:alt-arrow-right-linear" width={14} /></li>
              <li className="text-white">{city.city_name}</li>
            </ol>
          </div>
        </nav>

        {/* Hero */}
        <section className="pt-8 pb-20 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-4xl">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#ff2d55]/10 border border-[#ff2d55]/20 text-sm text-[#ff2d55] mb-6">
                <Icon icon="solar:map-point-linear" width={18} />
                {city.department} ({city.department_code}) — {city.region}
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-6">
                Animations <span className="gradient-text">événementielles</span>
                <br />
                à {city.city_name}
              </h1>
              {city.intro_text && (
                <p className="text-lg text-zinc-400 leading-relaxed max-w-3xl">
                  {city.intro_text}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Une soirée réelle : photos + le jeu, la lumière et le son reliés */}
        {showcase && (
          <section className="pb-20 px-6">
            <div className="max-w-7xl mx-auto grid gap-12 lg:grid-cols-2 lg:items-center">
              <div>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-zinc-300 mb-6">
                  <Icon icon="solar:camera-linear" width={18} className="text-[#ff2d55]" />
                  {showcase.kicker}
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-white leading-tight mb-6">
                  {showcase.title}
                </h2>
                {showcase.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)} className="text-zinc-400 leading-relaxed mb-4">
                    {paragraph}
                  </p>
                ))}
                <ul className="mt-8 space-y-4">
                  {showcase.points.map((point) => (
                    <li key={point.label} className="flex items-start gap-4">
                      <span className="flex-shrink-0 w-11 h-11 rounded-xl bg-[#ff2d55]/10 border border-[#ff2d55]/20 flex items-center justify-center">
                        <Icon icon={point.icon} className="text-[#ff2d55]" width={22} />
                      </span>
                      <span>
                        <span className="block font-semibold text-white">{point.label}</span>
                        <span className="block text-sm text-zinc-500 leading-relaxed">{point.text}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <figure>
                <div className="grid grid-cols-2 gap-4">
                  {showcase.photos.map((photo, index) => (
                    <div
                      key={photo.src}
                      className={`relative aspect-[3/4] rounded-3xl overflow-hidden border border-white/10 bg-zinc-900 ${index % 2 === 1 ? 'mt-10' : ''}`}
                    >
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        className="object-cover"
                        sizes="(max-width: 1024px) 50vw, 25vw"
                      />
                    </div>
                  ))}
                </div>
                <figcaption className="mt-5 text-sm text-zinc-500">{showcase.caption}</figcaption>
              </figure>
            </div>
          </section>
        )}

        {/* Concepts */}
        <section className="py-20 px-6 bg-zinc-900/30">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Nos <span className="gradient-text">concepts</span> à {city.city_name}
              </h2>
              <p className="text-zinc-400 max-w-2xl mx-auto">
                Pour vos séminaires, soirées d&apos;entreprise, assemblées générales et salons.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {concepts.map((concept, index) => (
                <Link
                  key={concept.name}
                  href={concept.link || '/animations'}
                  prefetch={false}
                  className="group p-6 rounded-3xl bg-zinc-900/50 backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all duration-500 hover:-translate-y-2"
                >
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                    style={{ backgroundColor: `${conceptColors[index % conceptColors.length]}15` }}
                  >
                    <Icon
                      icon={concept.icon || 'solar:star-shine-linear'}
                      style={{ color: conceptColors[index % conceptColors.length] }}
                      width={28}
                    />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-[#ff2d55] transition-colors">
                    {concept.name}
                  </h3>
                  <p className="text-zinc-500 text-sm leading-relaxed">
                    {concept.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Venues */}
        {venues.length > 0 && (
          <section className="py-20 px-6">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                  Lieux <span className="gradient-text">événementiels</span> à {city.city_name}
                </h2>
                <p className="text-zinc-400 max-w-2xl mx-auto">
                  On s&apos;installe là où vous recevez : une grande salle, un domaine au vert ou vos propres locaux.
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {venues.map((venue) => (
                  <div
                    key={venue.name}
                    className="p-6 rounded-2xl bg-zinc-900/50 border border-white/10"
                  >
                    <div className="w-12 h-12 rounded-xl bg-[#7928ca]/10 flex items-center justify-center mb-4">
                      <Icon icon="solar:buildings-linear" className="text-[#7928ca]" width={24} />
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">{venue.name}</h3>
                    <p className="text-zinc-500 text-sm">{venue.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Local clients + Transport */}
        {(city.local_clients || city.transport_info) && (
          <section className="py-20 px-6 bg-zinc-900/30">
            <div className="max-w-7xl mx-auto">
              <div className="grid md:grid-cols-2 gap-8">
                {city.local_clients && (
                  <div className="p-8 rounded-3xl bg-zinc-900/50 border border-white/10">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-[#ff2d55]/10 flex items-center justify-center">
                        <Icon icon="solar:users-group-rounded-linear" className="text-[#ff2d55]" width={24} />
                      </div>
                      <h2 className="text-2xl font-bold text-white">Références locales</h2>
                    </div>
                    <p className="text-zinc-400 leading-relaxed">{city.local_clients}</p>
                  </div>
                )}
                {city.transport_info && (
                  <div className="p-8 rounded-3xl bg-zinc-900/50 border border-white/10">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-[#00d4ff]/10 flex items-center justify-center">
                        <Icon icon="solar:routing-linear" className="text-[#00d4ff]" width={24} />
                      </div>
                      <h2 className="text-2xl font-bold text-white">Accès & Transport</h2>
                    </div>
                    <p className="text-zinc-400 leading-relaxed">{city.transport_info}</p>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* FAQ */}
        {faq.length > 0 && (
          <section className="py-20 px-6">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                  Questions fréquentes — <span className="gradient-text">{city.city_name}</span>
                </h2>
              </div>

              <div className="space-y-4">
                {faq.map((item, index) => (
                  <details
                    key={index}
                    className="group rounded-2xl bg-zinc-900/50 border border-white/10 overflow-hidden"
                  >
                    <summary className="flex items-center justify-between cursor-pointer p-6 text-white font-medium hover:bg-white/5 transition-colors">
                      <span className="pr-4">{item.question}</span>
                      <Icon
                        icon="solar:alt-arrow-down-linear"
                        className="flex-shrink-0 transition-transform duration-300 group-open:rotate-180 text-zinc-500"
                        width={20}
                      />
                    </summary>
                    <div className="px-6 pb-6 text-zinc-400 leading-relaxed">
                      {item.answer}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Séminaires et soirées d'entreprise : la page pilier, depuis chaque ville */}
        <section className="py-16 px-6">
          <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-br from-[#ff2d55]/10 via-[#7928ca]/10 to-transparent border border-white/10 p-8 md:p-12 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
              Un séminaire ou une soirée d&apos;entreprise à {city.city_name} ?
            </h2>
            <p className="text-zinc-400 max-w-2xl mx-auto mb-6">
              Soirée à thème, team building, blind test, quiz en direct pour une assemblée générale :
              on écrit le déroulé, on apporte les écrans, le son et les jeux, et on anime jusqu&apos;au bout.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                prefetch={false}
                href="/seminaire-soiree-entreprise"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full gradient-bg font-medium text-white hover:shadow-lg hover:shadow-[#7928ca]/25 transition-all"
              >
                Animation de séminaire et soirée d&apos;entreprise
                <Icon icon="solar:arrow-right-linear" width={18} />
              </Link>
              <Link
                prefetch={false}
                href="/team-building"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-white/10 font-medium text-white hover:bg-white/10 transition-all"
              >
                Team building à {city.city_name}
                <Icon icon="solar:arrow-right-linear" width={18} />
              </Link>
              <Link
                prefetch={false}
                href="/animations/village-givre"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-white/10 font-medium text-white hover:bg-white/10 transition-all"
              >
                Arbre de Noël : le Village Givré
                <Icon icon="solar:arrow-right-linear" width={18} />
              </Link>
            </div>
          </div>
        </section>

        {/* Location de stand et de matériel (villes du Nord Franche-Comté) */}
        {['montbeliard', 'belfort'].includes(city.slug) && (
          <section className="py-16 px-6">
            <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-br from-[#ff2d55]/10 via-[#7928ca]/10 to-transparent border border-white/10 p-8 md:p-12 text-center">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
                Louer un stand ou du matériel à {city.city_name} ?
              </h2>
              <p className="text-zinc-400 max-w-2xl mx-auto mb-6">
                Stands BeMatrix, écrans LED, éclairage, mobilier et animations partent de notre atelier de Brevilliers,
                à un quart d&apos;heure de {city.city_name}. Livrés, montés, démontés.
              </p>
              <Link
                prefetch={false}
                href="/location-stand-montbeliard-belfort"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full gradient-bg font-medium text-white hover:shadow-lg hover:shadow-[#7928ca]/25 transition-all"
              >
                Location de stand et de matériel à Montbéliard et Belfort
                <Icon icon="solar:arrow-right-linear" width={18} />
              </Link>
            </div>
          </section>
        )}

        {/* Other Cities */}
        {city.other_cities.length > 0 && (
          <section className="py-20 px-6 bg-zinc-900/30">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-12">
                <h2 className="text-2xl font-bold text-white mb-2">
                  Nous intervenons aussi à
                </h2>
              </div>
              <div className="flex flex-wrap justify-center gap-4">
                {city.other_cities.map((other) => (
                  <Link
                    key={other.slug}
                    href={`/animations-evenementielles/${other.slug}`}
                    prefetch={false}
                    className="px-5 py-3 rounded-full bg-zinc-900/50 border border-white/10 text-white hover:border-[#ff2d55]/30 hover:text-[#ff2d55] transition-all"
                  >
                    {other.city_name} ({other.department_code})
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="py-24 px-6 border-t border-white/5">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Un projet événementiel à <span className="gradient-text">{city.city_name}</span> ?
            </h2>
            <p className="text-zinc-400 mb-8 max-w-2xl mx-auto">
              Parlons de votre événement. Notre équipe vous accompagne de la conception
              au démontage, avec des animations qui font la différence.
            </p>
            <Link
              prefetch={false}
              href="/contact"
              className="group px-10 py-5 rounded-full gradient-bg font-semibold text-lg text-white hover:shadow-xl hover:shadow-[#7928ca]/30 transition-all duration-300 inline-flex items-center"
            >
              Parlons de votre projet
              <Icon icon="solar:arrow-right-linear" className="ml-3 group-hover:translate-x-2 transition-transform" width={24} />
            </Link>
          </div>
        </section>
      </main>

      {/* BreadcrumbList Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Accueil', item: 'https://www.idkom.fr' },
              { '@type': 'ListItem', position: 2, name: 'Animations événementielles', item: 'https://www.idkom.fr/animations-evenementielles' },
              { '@type': 'ListItem', position: 3, name: city.city_name, item: `https://www.idkom.fr/animations-evenementielles/${city.slug}` },
            ],
          }),
        }}
      />

      {/* FAQPage Schema */}
      {faq.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: faq.map((item) => ({
                '@type': 'Question',
                name: item.question,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: item.answer,
                },
              })),
            }),
          }}
        />
      )}

      {/* Service Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: `Animations événementielles à ${city.city_name}`,
            description: city.seo.description,
            provider: {
              '@type': 'LocalBusiness',
              name: 'iDkom',
              url: 'https://www.idkom.fr',
              address: {
                '@type': 'PostalAddress',
                addressLocality: 'Brevilliers',
                addressRegion: 'Franche-Comté',
                postalCode: '70400',
                addressCountry: 'FR',
              },
            },
            url: `https://www.idkom.fr/animations-evenementielles/${city.slug}`,
            serviceType: 'Animations événementielles',
            areaServed: {
              '@type': 'City',
              name: city.city_name,
              containedInPlace: {
                '@type': 'AdministrativeArea',
                name: `${city.department} (${city.department_code})`,
              },
            },
          }),
        }}
      />

      <FooterServer site={data.site} social={data.social} />
    </>
  );
}
