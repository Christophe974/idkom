import Link from 'next/link';
import { Icon } from '@iconify/react';
import { getHomepageData } from '@/lib/api';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import CTASection from '@/components/CTASection';

export const revalidate = 300;

export const metadata = {
  title: "Événementiel, Digital, Stands BeMatrix & Créations Print",
  description: "Événementiel sur-mesure, solutions digitales interactives, stands modulaires BeMatrix et créations print. 4 expertises complémentaires depuis 1994 en Franche-Comté.",
  alternates: { canonical: "https://www.idkom.fr/savoir-faire" },
};

const expertises = [
  {
    icon: 'solar:calendar-mark-linear',
    title: 'Événementiel',
    subtitle: 'De A à Z',
    description: 'Organisation complète de vos événements corporate : séminaires, lancements produits, soirées d\'entreprise, team building.',
    features: ['Conception créative', 'Gestion de projet', 'Production technique', 'Coordination jour J'],
    categorySlug: 'evenementiel',
  },
  {
    icon: 'solar:monitor-smartphone-linear',
    title: 'Solutions Digitales',
    subtitle: 'Expériences interactives',
    description: 'Intégration de technologies digitales pour créer des expériences mémorables : écrans tactiles, réalité augmentée, applications sur-mesure.',
    features: ['Bornes interactives', 'Affichage dynamique', 'Applications événementielles', 'Réalité augmentée'],
    categorySlug: 'solutions-digitales',
  },
  {
    icon: 'solar:buildings-3-linear',
    title: 'Stands Modulaires',
    subtitle: 'BeMatrix Partner',
    description: 'Conception et réalisation de stands d\'exposition modulaires, réutilisables et éco-responsables. Du design 3D au montage clé en main.',
    features: ['Design sur-mesure', 'Système BeMatrix', 'Montage & démontage', 'Stockage & logistique'],
    categorySlug: 'stands-bematrix',
  },
  {
    icon: 'solar:palette-linear',
    title: 'Créations & Print',
    subtitle: 'Design graphique',
    description: 'Conception graphique et impression pour vos supports de communication : signalétique, kakémonos, bâches, PLV et habillage de stands.',
    features: ['Signalétique & PLV', 'Kakémonos & bâches', 'Habillage de stands', 'Supports print'],
    categorySlug: 'creations-print',
  },
];

const process = [
  {
    step: '01',
    title: 'Brief & Conseil',
    description: 'On écoute vos besoins, vos contraintes, vos ambitions. On vous conseille sur les meilleures solutions.',
  },
  {
    step: '02',
    title: 'Conception',
    description: 'Notre équipe créative imagine et conçoit votre projet en 3D. Vous validez chaque étape.',
  },
  {
    step: '03',
    title: 'Production',
    description: 'Fabrication dans nos ateliers, intégration des éléments digitaux, tests qualité.',
  },
  {
    step: '04',
    title: 'Installation',
    description: 'Montage sur site par nos équipes. On gère tout, vous n\'avez qu\'à arriver.',
  },
];

export default async function SavoirFairePage() {
  const homeData = await getHomepageData();

  return (
    <>
      <NavbarServer />

      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-28 pb-16">
        {/* Hero */}
        <div className="max-w-4xl mb-20">
          <h1 className="text-4xl md:text-6xl font-bold text-encre mb-6 leading-tight">
            Notre <span className="titre-couleur">Savoir-Faire</span>
          </h1>
          <p className="text-xl text-encre-2 leading-relaxed">
            Quatre expertises complémentaires pour donner vie à vos projets.
            <strong className="text-encre"> De l'événement à l'expérience digitale</strong>,
            on maîtrise toute la chaîne.
          </p>
        </div>

        {/* Expertises */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-24">
          {expertises.map((expertise, index) => (
            <div
              key={index}
              className="bento-card rounded-2xl p-8 carte group transition-all flex flex-col"
            >
              <div
                className="pave w-16 h-16 rounded-2xl flex items-center justify-center mb-6"
              >
                <Icon
                  icon={expertise.icon}
                  width={32}
                />
              </div>

              <span
                className="text-xs uppercase tracking-widest mb-2 block text-accent"
              >
                {expertise.subtitle}
              </span>
              <h2 className="text-2xl font-bold text-encre mb-4">{expertise.title}</h2>
              <p className="text-encre-2 mb-6 leading-relaxed">{expertise.description}</p>

              <ul className="space-y-2 mb-6">
                {expertise.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-encre-2">
                    <Icon
                      icon="solar:check-circle-linear"
                      width={18}
                      className="text-accent shrink-0"
                    />
                    {feature}
                  </li>
                ))}
              </ul>

              <Link
                href={`/realisations?category=${expertise.categorySlug}`}
                className="mt-auto inline-flex items-center gap-2 text-sm font-medium text-encre transition-all hover:gap-3"
              >
                Voir nos réalisations
                <Icon icon="solar:arrow-right-linear" width={16} />
              </Link>
            </div>
          ))}
        </div>

        {/* Process */}
        <div className="mb-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-encre mb-4">Notre méthode</h2>
            <p className="text-encre-2 max-w-2xl mx-auto">
              Un processus éprouvé pour des projets réussis. De la première idée à l'installation finale.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {process.map((item, index) => (
              <div key={index} className="relative">
                <div className="bento-card rounded-2xl p-6 carte h-full">
                  <span className="text-5xl font-bold titre-couleur opacity-50 mb-4 block">
                    {item.step}
                  </span>
                  <h3 className="text-xl font-semibold text-encre mb-3">{item.title}</h3>
                  <p className="text-encre-2 text-sm">{item.description}</p>
                </div>
                {index < process.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-3 transform -translate-y-1/2 z-10">
                    <Icon icon="solar:arrow-right-linear" className="text-encre-3" width={24} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Why Us */}
        <div className="carte rounded-2xl p-8 md:p-12 mb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-encre mb-6">
                Pourquoi nous choisir ?
              </h2>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="pave w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Icon icon="solar:users-group-rounded-linear" className="text-accent" width={24} />
                  </div>
                  <div>
                    <h3 className="text-encre font-semibold mb-1">Équipe intégrée</h3>
                    <p className="text-encre-2 text-sm">Designers, techniciens, monteurs — tout est fait en interne. Pas de sous-traitance.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="pave w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Icon icon="solar:box-linear" className="text-accent-2" width={24} />
                  </div>
                  <div>
                    <h3 className="text-encre font-semibold mb-1">Stock & Logistique</h3>
                    <p className="text-encre-2 text-sm">2000m² d'entrepôt. On stocke vos stands entre deux salons.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="pave w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Icon icon="solar:leaf-linear" className="text-accent-3" width={24} />
                  </div>
                  <div>
                    <h3 className="text-encre font-semibold mb-1">Éco-responsable</h3>
                    <p className="text-encre-2 text-sm">Stands modulaires réutilisables, matériaux durables, impact réduit.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="aspect-square rounded-2xl s-corail -rotate-1 flex items-center justify-center">
                <div className="text-center">
                  <span className="text-4xl font-bold titre-couleur">30+</span>
                  <p className="text-encre-2 text-sm mt-1">ans d'expérience</p>
                </div>
              </div>
              <div className="aspect-square rounded-2xl s-moutarde rotate-1 flex items-center justify-center">
                <div className="text-center">
                  <span className="text-4xl font-bold titre-couleur">500+</span>
                  <p className="text-encre-2 text-sm mt-1">projets réalisés</p>
                </div>
              </div>
              <div className="aspect-square rounded-2xl s-vert rotate-1 flex items-center justify-center">
                <div className="text-center">
                  <span className="text-4xl font-bold titre-couleur">100%</span>
                  <p className="text-encre-2 text-sm mt-1">sur-mesure</p>
                </div>
              </div>
              <div className="aspect-square rounded-2xl s-nuit -rotate-1 flex items-center justify-center">
                <div className="text-center">
                  <span className="text-4xl font-bold titre-couleur">24h</span>
                  <p className="text-encre-2 text-sm mt-1">réponse garantie</p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </main>

      <CTASection phone={homeData.site.phone} />

      <FooterServer site={homeData.site} social={homeData.social} />
    </>
  );
}
