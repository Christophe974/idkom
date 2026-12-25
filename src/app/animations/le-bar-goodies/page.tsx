import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import CTASection from '@/components/CTASection';
import Counter from '@/components/Counter';
import ProjetCard from '@/components/ProjetCard';
import DonneesStructurees from '@/components/DonneesStructurees';
import Essayage from '@/components/goodies/Essayage';
import CinqObjets from '@/components/goodies/CinqObjets';
import CoupDePresse from '@/components/goodies/CoupDePresse';
import { getHomepageData, getProjetBySlug, type Projet } from '@/lib/api';
import { filAriane } from '@/lib/seo';
import { insecable } from '@/lib/typo';

// Page « bar à goodies » (25 déc. 2026), sur le principe du rayon « Avec ta photo » de Lama en Pyjama :
// le visiteur met sa photo, son logo et le nom de sa soirée, et voit les cinq objets.
// Route statique : elle passe devant /animations/[slug] ; la ligne cms_animations « le-bar-goodies »
// ne sert plus qu'à la liste /animations et au sitemap. Aucun prix affiché.
// Pas encore proposé ici : commander son objet depuis son téléphone pendant la soirée (pas construit).

const CHEMIN = '/animations/le-bar-goodies';
const PAGE_URL = `https://www.idkom.fr${CHEMIN}`;
const PHOTO_BAR = 'https://olmcbqiojczhupspzedo.supabase.co/storage/v1/object/public/vitrine-assets/projets/ag-credit-mutuel-kinepolis-bar-a-goodies-hall.webp';
const TITRE = 'Bar à goodies : animation photo et objets personnalisés';
const DESCRIPTION =
  "Vos invités repartent avec leur photo sur un magnet, un décapsuleur ou un miroir, pressé devant eux en moins d'une minute. Essayez avec la vôtre.";

export const metadata: Metadata = {
  title: TITRE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL, languages: { fr: PAGE_URL } },
  openGraph: {
    title: TITRE,
    description: DESCRIPTION,
    url: PAGE_URL,
    siteName: 'iDkom',
    locale: 'fr_FR',
    type: 'website',
    images: [{ url: 'https://www.idkom.fr/images/goodies/partage.jpg', width: 1200, height: 630, alt: 'Un magnet et un porte-clés avec la photo des invités' }],
  },
};

export const revalidate = 3600;

const PROJETS = [
  'ag-credit-mutuel-belfort-centre-kinepolis-saynetes-quiz-bar-a-goodies',
  'la-fabrique-a-souvenirs-sied70-domaine-des-douze-ponts',
  'la-fabrique-a-souvenirs-connectee-pour-autocars-maron',
];

const pratique = [
  { nom: 'Pour quelles occasions', valeur: 'Soirée d’entreprise, assemblée générale, salon, inauguration, mariage' },
  { nom: 'La place', valeur: 'Un mètre de comptoir, ou un grand bar arrondi de trois mètres quand il y a du monde' },
  { nom: 'L’équipe', valeur: 'Trois personnes pour 200 à 250 objets : une à la photo, deux au bar' },
  { nom: 'L’habillage', valeur: 'Votre logo, vos couleurs et la date sur chaque objet. Vous validez avant le jour J' },
  { nom: 'Le réseau', valeur: 'On apporte le nôtre, pas besoin du Wi-Fi de la salle' },
  { nom: 'Pendant la soirée', valeur: 'Les photos peuvent défiler en direct sur un écran' },
  { nom: 'Le lendemain', valeur: 'Une galerie en ligne pour retrouver toutes les photos, avec un mot de passe si vous le souhaitez' },
  { nom: 'Où', valeur: 'Montbéliard, Belfort, Besançon, Mulhouse et partout en France' },
];

const faqs = [
  {
    question: 'Combien de temps faut-il pour fabriquer un objet ?',
    answer: "Moins d'une minute au bar, une fois la photo imprimée. Le plus souvent, l'objet est prêt quand l'invité arrive au comptoir.",
  },
  {
    question: 'Combien d’invités peuvent repartir avec un objet ?',
    answer:
      "Pour l'anniversaire d'un syndicat d'énergie, on a fabriqué 200 objets dans la journée, pour 120 visiteurs. Pour une assemblée générale, on en avait prévu 250 sur la soirée. On règle l'équipe et le nombre de coques sur votre liste d'invités.",
  },
  {
    question: 'Peut-on mettre notre logo sur les objets ?',
    answer:
      "Oui, c'est même l'idée. Votre logo, la date et vos couleurs sont placés sur chaque format, sans cacher les visages. Vous recevez la maquette avant l'événement et vous la validez.",
  },
  {
    question: 'Faut-il faire la queue pour la photo ?',
    answer:
      "Non. La personne qui prend les photos se déplace avec une tablette, de table en table ou de groupe en groupe. Elle peut aussi rester à un endroit précis, si vous voulez un beau fond derrière vos invités.",
  },
  {
    question: 'Que deviennent les photos des invités ?',
    answer:
      "Elles servent à fabriquer les objets et à remplir la galerie de votre soirée. Vous pouvez la protéger par un mot de passe. Un invité ne veut pas être photographié ? On passe au suivant, tout simplement.",
  },
  {
    question: 'Combien coûte un bar à goodies ?',
    answer: "Cela dépend du nombre d'objets, de la durée et de la taille du bar. Dites-nous combien vous êtes et où : on vous répond avec un chiffre.",
  },
];

const lien = 'font-semibold text-encre underline decoration-tomate decoration-2 underline-offset-4';

export default async function BarGoodiesPage() {
  const [data, trouves] = await Promise.all([
    getHomepageData(),
    Promise.all(PROJETS.map((slug) => getProjetBySlug(slug).catch(() => null))),
  ]);
  const projets = trouves.filter((p): p is Projet => p !== null);

  return (
    <>
      <NavbarServer />

      <main className="relative z-10">
        <Essayage />
        <CinqObjets />
        <CoupDePresse />

        <section className="s-blanc px-6 py-20 md:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
            <figure>
              <div className="piece relative aspect-[1600/1112] overflow-hidden rounded-3xl">
                <Image src={PHOTO_BAR} alt="Le bar à goodies monté dans un hall de cinéma, avec les presses posées sur le comptoir" fill sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />
              </div>
              <figcaption className="mt-6">Avril 2026, dans le hall d’un cinéma de Belfort, avant l’arrivée des invités.</figcaption>
            </figure>
            <div>
              <h2 className="text-4xl font-bold leading-[1.06] text-encre md:text-5xl">Un vrai comptoir, habillé pour vous</h2>
              <p className="mt-6 text-lg leading-relaxed">
                Il se monte à la taille du lieu et porte vos couleurs. Les presses sont devant, à la vue de tous&nbsp;: on vient pour son objet, on reste pour regarder celui du voisin.
              </p>
              <p className="mt-5 text-lg leading-relaxed">Derrière, on peut poser un écran géant pour vos images, ou pour faire défiler les photos de la soirée.</p>
              <p className="mt-9 text-encre">
                <Counter target={data.stats.goodies || 9389} className="titre text-6xl font-bold md:text-7xl" />
                <span className="mt-2 block text-lg">goodies distribués depuis 2025</span>
              </p>
            </div>
          </div>
        </section>

        <section className="s-corail px-6 py-20 md:py-28">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <h2 className="text-4xl font-bold leading-[1.06] text-encre md:text-5xl">Ce qu’il faut savoir avant de nous appeler</h2>
            <dl>
              {pratique.map((p) => (
                <div key={p.nom} className="grid gap-1 border-b border-trait py-5 sm:grid-cols-[13rem_1fr] sm:gap-6">
                  <dt>{p.nom}</dt>
                  <dd className="text-lg font-semibold leading-snug text-encre">{insecable(p.valeur)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {projets.length > 0 && (
          <section className="s-creme px-6 py-20 md:py-28">
            <div className="mx-auto max-w-7xl">
              <h2 className="text-4xl font-bold leading-[1.06] text-encre md:text-5xl">Ils sont repartis avec le leur</h2>
              <div className="mt-12 grid gap-6 md:grid-cols-3">
                {projets.map((projet, index) => <ProjetCard key={projet.slug} projet={projet} index={index} />)}
              </div>
              <p className="mt-12 max-w-3xl text-lg leading-relaxed">
                Le bar se pose aussi au milieu d’une soirée plus grande&nbsp;: une{' '}
                <Link prefetch={false} href="/animation-assemblee-generale" className={lien}>assemblée générale</Link>, un{' '}
                <Link prefetch={false} href="/seminaire-soiree-entreprise" className={lien}>séminaire</Link> ou un{' '}
                <Link prefetch={false} href="/animations/le-blind-test" className={lien}>blind test géant</Link>.
              </p>
            </div>
          </section>
        )}

        <section className="s-blanc px-6 py-20 md:py-28">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <h2 className="text-4xl font-bold leading-[1.06] text-encre md:text-5xl">Vos questions sur le bar</h2>
            <div className="space-y-3">
              {faqs.map((f, i) => (
                <details key={f.question} open={i === 0} className="group carte rounded-3xl">
                  <summary className="titre flex cursor-pointer list-none items-center justify-between gap-5 px-6 py-5 text-xl font-bold leading-snug text-encre [&::-webkit-details-marker]:hidden">
                    {insecable(f.question)}
                    <span aria-hidden="true" className="text-3xl leading-none transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="px-6 pb-6 leading-relaxed">{insecable(f.answer)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <CTASection phone={data.site.phone} />
      </main>

      <DonneesStructurees
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            filAriane([{ nom: 'Animations', path: '/animations' }, { nom: 'Le bar à goodies', path: CHEMIN }]),
            {
              '@type': 'Service',
              name: 'Bar à goodies',
              serviceType: 'Animation événementielle',
              description: DESCRIPTION,
              image: PHOTO_BAR,
              url: PAGE_URL,
              provider: { '@id': 'https://www.idkom.fr/#localbusiness' },
              areaServed: { '@type': 'Country', name: 'France' },
            },
            {
              '@type': 'FAQPage',
              mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
            },
          ],
        }}
      />

      <FooterServer site={data.site} social={data.social} />
    </>
  );
}
