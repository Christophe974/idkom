import Link from 'next/link';
import Image from 'next/image';
import { getHomepageData, getCityPages } from '@/lib/api';
import { insecable } from '@/lib/typo';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import ProjetCard from '@/components/ProjetCard';
import CTASection from '@/components/CTASection';
import TestimonialCarousel from '@/components/TestimonialCarousel';
import LogoGeant from '@/components/home/LogoGeant';
import Nouveautes from '@/components/home/Nouveautes';
import Picto, { type NomPicto } from '@/components/home/Picto';
import Reveal from '@/components/home/Reveal';
import s from '@/components/home/home.module.css';
import Counter from '@/components/Counter';
import Bande, { Camion } from '@/components/mouvement/Bande';
import DuelBuzzer from '@/components/mouvement/DuelBuzzer';
import MontageStand from '@/components/mouvement/MontageStand';

export const revalidate = 300; // Revalidate every 5 minutes

const faqs: { q: string; a: string; lien?: { href: string; label: string } }[] = [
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
    lien: { href: '/animation-assemblee-generale', label: "L'animation d'assemblée générale" },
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

const formats: { label: string; href: string; picto: NomPicto; fond: string; encre: string }[] = [
  { label: 'Soirée à thème', href: '/animations/la-ruee-vers-l-or', picto: 'chapeau', fond: '#4a1942', encre: '#fff1dc' },
  { label: 'Team building', href: '/team-building', picto: 'equipe', fond: '#fff1dc', encre: '#4a1942' },
  { label: 'Blind test géant', href: '/animations/le-blind-test', picto: 'note', fond: '#f2a900', encre: '#4a1942' },
  { label: 'Bar à goodies', href: '/animations/le-bar-goodies', picto: 'cadeau', fond: '#1f7a5c', encre: '#fff1dc' },
];

const savoirFaire = [
  { titre: 'Événementiel', href: '/savoir-faire#events', teinte: '#ff7a59', texte: "De la scénographie à l'installation, on s'occupe de tout, du premier appel au dernier verre rangé." },
  { titre: 'Stands BeMatrix', href: '/bematrix', teinte: '#e8442e', texte: 'Des stands modulaires livrés et montés, du 9 m² au grand espace.' },
  { titre: 'Solutions digitales', href: '/savoir-faire#digital', teinte: '#f2a900', texte: 'Écrans interactifs, bornes tactiles et applications pour vos événements.' },
  { titre: 'Créations et print', href: '/realisations?category=creations-print', teinte: '#1f7a5c', texte: "Design graphique et signalétique, de l'idée à la pose." },
];

export default async function Home() {
  const [data, cities] = await Promise.all([
    getHomepageData(),
    getCityPages(),
  ]);

  const [une, ...suite] = data.featured_projets;
  const chiffres = [
    { fond: '#ff7a59', nombre: String(data.stats.years || 30), texte: 'ans de terrain' },
    { fond: '#f2a900', nombre: `${data.stats.projects || 600}+`, texte: 'projets réalisés' },
    { fond: '#fff1dc', nombre: (data.stats.goodies || 9389).toLocaleString('fr-FR'), texte: 'goodies distribués depuis 2025' },
    { fond: '#8fd3b6', nombre: '7', texte: 'machines à l’atelier', href: '/atelier/machines' },
  ];

  return (
    <>
      <NavbarServer />

      <main className="overflow-x-clip">
        {/* Haut de page : le logo se pose, pièce par pièce */}
        <section className="px-6 pt-28 md:pt-32">
          <div className="max-w-7xl mx-auto">
            <div className="grid gap-x-14 gap-y-6 lg:grid-cols-[1.25fr_1fr] lg:items-end">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.05] text-encre">
                Agence de communication événementielle à Montbéliard
              </h1>
              <div>
                <p className="text-lg leading-relaxed">
                  Animations de séminaires, soirées d&apos;entreprise, team building et assemblées générales, de Montbéliard
                  à Besançon et partout en France.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link prefetch={false} href="/seminaire-soiree-entreprise" className="bouton inline-flex items-center px-6 py-3.5">
                    Séminaires et soirées
                  </Link>
                  <Link prefetch={false} href="/realisations" className="bouton-2 inline-flex items-center px-6 py-3.5">
                    Nos réalisations
                  </Link>
                </div>
              </div>
            </div>
            <div className="mt-14 md:mt-20">
              <LogoGeant />
            </div>
          </div>
        </section>

        {/* La réalisation à la une, et les chiffres */}
        <section className="s-nuit relative z-10 px-6 py-20 md:py-28">
          <div className="max-w-7xl mx-auto">
            {une && (
              <Reveal>
                <Link prefetch={false} href={`/realisations/${une.slug}`} className="group grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-16">
                  {une.image?.url && (
                    <div className="relative aspect-[5/4] -rotate-2 overflow-hidden rounded-[1.75rem] transition-transform duration-500 group-hover:rotate-0">
                      <Image src={une.image.url} alt={une.image.alt || une.title} fill sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />
                    </div>
                  )}
                  <div>
                    <h2 className="text-3xl md:text-5xl font-bold leading-[1.08] text-encre">{insecable(une.title)}</h2>
                    {une.excerpt && <p className="mt-5 text-lg leading-relaxed line-clamp-5">{une.excerpt}</p>}
                    <span className="bouton mt-7 inline-flex items-center px-6 py-3.5">Voir la réalisation</span>
                  </div>
                </Link>
              </Reveal>
            )}
            <div className="mt-16 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {chiffres.map((c) => {
                const contenu = (
                  <>
                    <span className="titre block text-5xl lg:text-6xl font-bold leading-none"><Counter target={c.nombre} /></span>
                    <span className="mt-2 block font-semibold leading-snug">{c.texte}</span>
                  </>
                );
                const classe = `${s.bloc} block piece rounded-3xl p-5 md:p-6 text-aubergine`;
                return c.href ? (
                  <Link key={c.texte} prefetch={false} href={c.href} className={classe} style={{ background: c.fond }}>{contenu}</Link>
                ) : (
                  <div key={c.texte} className={classe} style={{ background: c.fond }}>{contenu}</div>
                );
              })}
            </div>
          </div>
        </section>

        <Nouveautes />

        {/* Séminaires et soirées */}
        <section id="seminaires" className="s-corail px-6 py-20 md:py-28 scroll-mt-16">
          <div className="max-w-7xl mx-auto grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-16">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold leading-[1.06] text-encre">Séminaires et soirées d&apos;entreprise</h2>
              <p className="mt-5 text-lg leading-relaxed">
                Deux jours de formation, puis un saloon à la place de la salle de réunion : roulette, duels,
                blind test, et des enchères à minuit. Soirées à thème, team building, <Link prefetch={false} href="/animation-assemblee-generale" className="underline decoration-2 underline-offset-4">assemblées générales</Link> :
                on écrit le déroulé, on apporte les écrans, le son et les jeux, et on anime jusqu&apos;au bout.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link prefetch={false} href="/seminaire-soiree-entreprise" className="bouton inline-flex items-center px-6 py-3.5">
                  Animer mon séminaire ou ma soirée
                </Link>
                <Link prefetch={false} href="/animations/pulse" className="inline-flex items-center px-2 py-3.5 font-semibold text-encre underline decoration-[3px] underline-offset-8 hover:decoration-creme">
                  PULSE, le jeu de toute la soirée
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {formats.map((f) => (
                <Link
                  key={f.href}
                  prefetch={false}
                  href={f.href}
                  className={`${s.bloc} piece titre flex min-h-40 md:min-h-48 flex-col justify-between gap-5 rounded-[1.75rem] p-5 md:p-7 text-xl md:text-2xl font-bold leading-tight`}
                  style={{ background: f.fond, color: f.encre }}
                >
                  <Picto nom={f.picto} className="h-12 md:h-16 w-auto self-start" />
                  {f.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <DuelBuzzer />

        {/* Réalisations et savoir-faire */}
        <section id="projets" className="s-blanc px-6 py-20 md:py-28 scroll-mt-16">
          <div className="max-w-7xl mx-auto">
            <Reveal>
              <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
                <h2 className="text-4xl md:text-5xl font-bold text-encre">Nos dernières réalisations</h2>
                <Link prefetch={false} href="/realisations" className="text-lg font-semibold text-encre underline decoration-tomate decoration-[3px] underline-offset-8">
                  Voir tous les projets
                </Link>
              </div>
            </Reveal>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* La première réalisation à la une est déjà plus haut : on montre les trois suivantes */}
              {suite.slice(0, 3).map((projet, index) => (
                <Reveal key={projet.id} delay={index * 90} className="grid">
                  <ProjetCard projet={projet} index={index} />
                </Reveal>
              ))}
            </div>

            <div className="mt-20 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {savoirFaire.map((f) => (
                <Link key={f.titre} prefetch={false} href={f.href} className="group block border-t-8 pt-5" style={{ borderColor: f.teinte }}>
                  <h3 className="text-2xl font-bold text-encre group-hover:underline decoration-[3px] underline-offset-4">{f.titre}</h3>
                  <p className="mt-2 leading-relaxed">{f.texte}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <Bande />
        <MontageStand />

        {/* Témoignages */}
        {data.testimonials.length > 0 && (
          <section className="px-6 py-20 md:py-28">
            <div className="max-w-4xl mx-auto">
              <TestimonialCarousel testimonials={data.testimonials} interval={9000} />
            </div>
          </section>
        )}

        {/* Villes */}
        {cities.length > 0 && (
          <section className="s-vert px-6 py-20 md:py-28">
            <div className="max-w-7xl mx-auto">
              <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
                <h2 className="text-3xl md:text-4xl font-bold text-encre">Animations d&apos;entreprise près de chez vous</h2>
                <Link prefetch={false} href="/animations-evenementielles" className="text-lg font-semibold text-encre underline decoration-moutarde decoration-[3px] underline-offset-8">
                  Toutes nos villes
                </Link>
              </div>
              <ul className="titre flex flex-wrap gap-x-9 gap-y-2 text-4xl md:text-6xl font-bold leading-[1.15]">
                {cities.slice(0, 6).map((city) => (
                  <li key={city.slug}>
                    <Link href={`/animations-evenementielles/${city.slug}`} prefetch={false} className="text-encre transition-colors hover:text-moutarde">
                      {city.city_name}
                      <span className="ml-1.5 align-super font-sans text-base font-semibold">{city.department_code}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <Camion />
          </section>
        )}

        {/* FAQ */}
        <section id="faq" className="px-6 py-20 md:py-28 scroll-mt-16">
          <div className="max-w-7xl mx-auto grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <h2 className="text-4xl md:text-5xl font-bold leading-[1.06] text-encre">Avant de nous appeler</h2>
            <div className="space-y-3">
              {faqs.map((f, i) => (
                <details key={f.q} open={i === 0} className={`${s.question} carte rounded-3xl`}>
                  <summary className="titre flex cursor-pointer items-center justify-between gap-5 px-6 py-5 text-xl font-bold leading-snug text-encre">{insecable(f.q)}</summary>
                  <p className="px-6 pb-6 leading-relaxed">
                    {f.a}
                    {f.lien && (
                      <Link prefetch={false} href={f.lien.href} className="mt-4 block font-semibold text-encre underline decoration-tomate decoration-[3px] underline-offset-8">
                        {f.lien.label}
                      </Link>
                    )}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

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
