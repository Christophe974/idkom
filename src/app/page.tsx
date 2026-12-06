import Link from 'next/link';
import { Icon } from '@iconify/react';
import { ArrowRightIcon } from '@/components/Icons';
import { getHomepageData, getCityPages } from '@/lib/api';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import AmbientBackground from '@/components/AmbientBackground';
import BentoGrid from '@/components/BentoGrid';
import ProjetCard from '@/components/ProjetCard';
import CTASection from '@/components/CTASection';
import Nouveautes from '@/components/home/Nouveautes';
import Marquee from '@/components/home/Marquee';
import Reveal from '@/components/home/Reveal';
import SectionTitle from '@/components/home/SectionTitle';

export const revalidate = 300; // Revalidate every 5 minutes

const faqs = [
  {
    q: 'Où intervient iDkom ?',
    a: "Notre atelier est à Brevilliers, entre Belfort et Montbéliard. Nous animons des séminaires et des soirées d'entreprise à Montbéliard, Belfort, Besançon, Mulhouse, dans toute la Franche-Comté et l'Alsace, et partout en France quand l'événement l'exige.",
  },
  {
    q: "Quelles animations proposez-vous pour un séminaire ou une soirée d'entreprise ?",
    a: "Soirées à thème (western, casino, années 90), team building en équipes mélangées, blind test géant, quiz en direct sur grand écran, escape game écrit pour votre entreprise, bar à goodies où chacun repart avec un cadeau fabriqué sur place.",
  },
  {
    q: 'Animez-vous les assemblées générales ?',
    a: "Oui : quiz en direct sur téléphone, collaborateurs filmés pour jouer les réponses, vote en salle, bar à goodies dans le hall. Nous l'avons fait pour plusieurs caisses du Crédit Mutuel, à Audincourt et au Kinépolis de Belfort.",
  },
  {
    q: 'Quels sont les délais ?',
    a: "Trois à six semaines pour une soirée ou un stand sur mesure, davantage pour les fêtes de fin d'année. Pour une date déjà fixée, parlez-nous-en au plus tôt.",
  },
  {
    q: 'Faites-vous aussi les stands de salon ?',
    a: 'Oui, des stands modulaires BeMatrix livrés et montés, du 9 m² au grand espace, à Montbéliard, Belfort et partout en France.',
  },
];

export default async function Home() {
  const [data, cities] = await Promise.all([
    getHomepageData(),
    getCityPages(),
  ]);

  return (
    <>
      <AmbientBackground />
      <NavbarServer />

      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-28 pb-16">
        {/* Bento Grid Hero */}
        <BentoGrid data={data} />

        {/* Bandeau défilant */}
        <Marquee />

        {/* Nouveautés */}
        <Nouveautes />

        {/* Section Séminaires & soirées d'entreprise */}
        <section id="seminaires" className="mt-24 scroll-mt-24">
          <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#ff2d55]/10 via-[#7928ca]/10 to-transparent p-8 md:p-12">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#ff2d55]/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-[#7928ca]/15 blur-3xl" />
            <div className="relative grid gap-10 md:grid-cols-2 md:items-center">
              <div>
                <SectionTitle surtitre="Ce qu'on fait le mieux" titre={<>Séminaires et soirées d&apos;entreprise</>} />
                <p className="mt-4 text-zinc-400 leading-relaxed">
                  Deux jours de formation, puis un saloon à la place de la salle de réunion : roulette, duels,
                  blind test, et des enchères à minuit. Soirées à thème, team building, assemblées générales :
                  on écrit le déroulé, on apporte les écrans, le son et les jeux, et on anime jusqu&apos;au bout.
                </p>
                <Link
                  prefetch={false}
                  href="/seminaire-soiree-entreprise"
                  className="group mt-7 inline-flex items-center gap-2 rounded-full gradient-bg px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.03]"
                >
                  Animer mon séminaire ou ma soirée
                  <ArrowRightIcon className="group-hover:translate-x-1 transition-transform" size={16} />
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Link
                  prefetch={false}
                  href="/animations/pulse"
                  className="group col-span-2 rounded-2xl border border-[#ff2d55]/30 bg-[#ff2d55]/[0.06] p-5 transition-all hover:border-[#ff2d55]/60 hover:bg-[#ff2d55]/10"
                >
                  <Icon icon="solar:gamepad-linear" className="text-[#ff2d55]" width={26} />
                  <p className="mt-3 font-semibold text-white group-hover:text-[#ff2d55] transition-colors">PULSE, le jeu de toute la soirée</p>
                  <p className="mt-1 text-sm text-zinc-400">Chacun joue sur son téléphone, jusqu&apos;aux enchères. Partout en France.</p>
                </Link>
                {[
                  { icon: 'solar:moon-stars-linear', label: 'Soirée à thème', href: '/animations/la-ruee-vers-l-or' },
                  { icon: 'solar:users-group-two-rounded-linear', label: 'Team building', href: '/team-building' },
                  { icon: 'solar:music-notes-linear', label: 'Blind test géant', href: '/animations/le-blind-test' },
                  { icon: 'solar:gift-linear', label: 'Bar à goodies', href: '/animations/le-bar-goodies' },
                ].map((f) => (
                  <Link
                    key={f.href}
                    prefetch={false}
                    href={f.href}
                    className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-all hover:border-[#ff2d55]/40 hover:bg-white/[0.06]"
                  >
                    <Icon icon={f.icon} className="text-[#ff2d55]" width={26} />
                    <p className="mt-3 font-semibold text-white group-hover:text-[#ff2d55] transition-colors">{f.label}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          </Reveal>
        </section>

        {/* Section Projets */}
        <section id="projets" className="mt-24 scroll-mt-24">
          <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <SectionTitle
              surtitre="Sur le terrain"
              titre="Nos dernières réalisations"
              texte={<>Soirées, séminaires, assemblées générales et stands : ce qui s&apos;y est passé</>}
            />
            <Link
              prefetch={false}
              href="/realisations"
              className="text-sm text-zinc-400 hover:text-white transition-colors duration-300 flex items-center gap-2 group"
            >
              Voir tous les projets
              <ArrowRightIcon className="group-hover:translate-x-1 transition-transform" size={16} />
            </Link>
          </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* La première réalisation à la une est déjà dans le haut de page : on montre les trois suivantes */}
            {data.featured_projets.slice(1, 4).map((projet, index) => (
              <Reveal key={projet.id} delay={index * 90} className="grid">
                <ProjetCard projet={projet} index={index} />
              </Reveal>
            ))}
          </div>
        </section>

        {/* Section Animations par ville */}
        {cities.length > 0 && (
          <section className="mt-24">
            <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
              <SectionTitle
                surtitre="Sur la route"
                titre={<>Animations d&apos;entreprise près de chez vous</>}
                texte="Soirées, team building, blind test, bar à goodies : de Montbéliard à Strasbourg"
              />
              <Link
                prefetch={false}
                href="/animations-evenementielles"
                className="text-sm text-zinc-400 hover:text-white transition-colors duration-300 flex items-center gap-2 group"
              >
                Toutes nos villes
                <ArrowRightIcon className="group-hover:translate-x-1 transition-transform" size={16} />
              </Link>
            </div>
            </Reveal>

            <Reveal>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {cities.slice(0, 6).map((city) => (
                <Link
                  key={city.slug}
                  href={`/animations-evenementielles/${city.slug}`}
                  prefetch={false}
                  className="group p-4 rounded-2xl bg-zinc-900/50 border border-white/10 hover:border-[#ff2d55]/40 hover:-translate-y-1 hover:bg-[#ff2d55]/[0.05] transition-all duration-300 text-center"
                >
                  <Icon icon="solar:map-point-linear" className="text-[#ff2d55] mx-auto mb-2" width={24} />
                  <p className="text-white font-medium text-sm group-hover:text-[#ff2d55] transition-colors">{city.city_name}</p>
                  <p className="text-zinc-600 text-xs">{city.department_code}</p>
                </Link>
              ))}
            </div>
            </Reveal>
          </section>
        )}

        {/* FAQ */}
        <section id="faq" className="mt-24 max-w-3xl mx-auto">
          <div className="mb-10">
            <SectionTitle
              centre
              surtitre="Avant de nous appeler"
              titre="Questions fréquentes"
              texte={<>Animations, séminaires, délais, zone d&apos;intervention : l&apos;essentiel en quelques réponses</>}
            />
          </div>
          <div className="space-y-3">
            {faqs.map((f, i) => (
              <details
                key={i}
                className="group rounded-2xl bg-zinc-900/50 border border-white/10 p-5 transition-colors duration-300 hover:border-white/20 open:border-[#ff2d55]/30 open:bg-[#ff2d55]/[0.04] [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex items-center justify-between cursor-pointer list-none text-white font-medium">
                  {f.q}
                  <Icon
                    icon="solar:alt-arrow-down-linear"
                    width={20}
                    className="text-zinc-500 transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="text-zinc-400 mt-3 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA Final */}
        <CTASection phone={data.site.phone} />
      </main>

      {/* WebSite Schema — aide Google à afficher les sitelinks */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'iDkom',
            alternateName: 'iDkom — Agence Événementielle & Solutions Digitales',
            url: 'https://www.idkom.fr',
          }),
        }}
      />

      {/* ItemList Schema — pages principales */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'Services iDkom',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: "Séminaires et soirées d'entreprise", url: 'https://www.idkom.fr/seminaire-soiree-entreprise' },
              { '@type': 'ListItem', position: 2, name: 'Animations événementielles', url: 'https://www.idkom.fr/animations' },
              { '@type': 'ListItem', position: 3, name: 'Réalisations', url: 'https://www.idkom.fr/realisations' },
              { '@type': 'ListItem', position: 4, name: 'Animations par ville', url: 'https://www.idkom.fr/animations-evenementielles' },
              { '@type': 'ListItem', position: 5, name: 'Stands BeMatrix', url: 'https://www.idkom.fr/bematrix' },
              { '@type': 'ListItem', position: 6, name: 'Contact', url: 'https://www.idkom.fr/contact' },
            ],
          }),
        }}
      />

      {/* FAQPage Schema — réponses citables par Google et les IA
          (LocalBusiness/Organization déjà déclarés dans layout.tsx) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          }),
        }}
      />

      <FooterServer site={data.site} social={data.social} />
    </>
  );
}
