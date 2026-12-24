import Link from 'next/link';
import { Icon } from '@iconify/react';
import { getHomepageData } from '@/lib/api';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import Counter from '@/components/Counter';
import CTASection from '@/components/CTASection';
import TimelineSection from '@/components/TimelineSection';

export const revalidate = 300;

export const metadata = {
  title: "Notre Atelier Phygital — Agence événementielle depuis 1996",
  description: "Depuis 1996, iDkom conçoit stands BeMatrix, signalétique et expériences digitales à Besançon. De CARECO 120 m² à BIO360 : 30 ans de créativité événementielle.",
  alternates: { canonical: "https://www.idkom.fr/atelier" },
};

export default async function AtelierPage() {
  const homeData = await getHomepageData();
  const { stats } = homeData;

  return (
    <>
      <NavbarServer />

      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-28 pb-16">
        {/* Hero */}
        <div className="max-w-4xl mb-20">
          <h1 className="text-4xl md:text-6xl font-bold text-encre mb-6 leading-tight">
            L'Atelier <span className="titre-couleur">Phygital</span>
          </h1>
          <p className="text-xl text-encre-2 leading-relaxed">
            Depuis 1996, nous créons des expériences qui marquent les esprits.
            <strong className="text-encre"> Stands modulaires, solutions digitales, événements sur-mesure</strong> —
            notre métier, c'est de donner vie à vos idées.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          <div className="bento-card rounded-2xl p-8 carte text-center">
            <Counter target={stats.years} className="text-6xl font-bold titre-couleur" />
            <span className="text-2xl titre-couleur font-bold">+</span>
            <p className="text-encre-2 mt-2">années d'expérience</p>
          </div>
          <div className="bento-card rounded-2xl p-8 carte text-center">
            <Counter target={stats.projects} className="text-6xl font-bold titre-couleur" />
            <span className="text-2xl titre-couleur font-bold">+</span>
            <p className="text-encre-2 mt-2">projets réalisés</p>
          </div>
          <div className="bento-card rounded-2xl p-8 carte text-center">
            <Counter target={stats.clients} className="text-6xl font-bold titre-couleur" />
            <span className="text-2xl titre-couleur font-bold">+</span>
            <p className="text-encre-2 mt-2">clients fidèles</p>
          </div>
        </div>

        {/* Fondateur + intro */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
          <div>
            <h2 className="text-3xl font-bold text-encre mb-6">Notre histoire</h2>
            <div className="space-y-4 text-encre-2 leading-relaxed">
              <p>
                L&apos;aventure démarre en 1996 à Besançon avec la création de Krystal Communication.
                Dès le départ, une conviction nous guide : <strong className="text-encre">chaque marque mérite une présence remarquable.</strong>
              </p>
              <p>
                Au fil des années, nous avons évolué avec notre industrie. Des premiers supports graphiques
                aux systèmes modulaires BeMatrix, des plateformes SMS aux expériences digitales interactives.
              </p>
              <p>
                Aujourd&apos;hui, nous sommes un <strong className="text-encre">atelier phygital</strong> —
                un pont entre le physique et le digital, entre l&apos;artisanat et la technologie.
              </p>
            </div>
          </div>
          <div className="aspect-square rounded-2xl carte relative overflow-hidden">
            <img
              src="/images/Christophe-Bracchini-Idkom.webp"
              alt="Christophe Bracchini - Fondateur d'iDkom"
              className="absolute inset-0 w-full h-full object-cover rounded-2xl"
            />
          </div>
        </div>

        {/* Timeline / Fresque historique */}
        <TimelineSection />

        {/* Marques clients */}
        <div className="mb-20 text-center">
          <h2 className="text-3xl font-bold text-encre mb-4">Des marques qui font partie de l&apos;aventure</h2>
          <p className="text-encre-2 mb-10 max-w-2xl mx-auto">
            Chaque projet nourrit notre moteur : fabriquer des dispositifs solides, efficaces et mémorables.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {['EDF', 'La Poste', 'Crédit Mutuel', 'CARECO', 'ENGIE', 'Dalkia', 'Néolia', 'Idéha', 'Casino JOA', 'NRJ Global Régions', 'BAT', 'La Vie Claire', 'Manpower'].map((brand) => (
              <span key={brand} className="px-4 py-2 rounded-full bg-voile border border-trait text-encre-2 text-sm hover:border-trait hover:text-encre transition-colors">
                {brand}
              </span>
            ))}
          </div>
        </div>

        {/* Galerie Atelier */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-20">
          <div className="aspect-video rounded-2xl overflow-hidden relative">
            <img
              src="/images/atelier-exterieur.webp"
              alt="Bâtiment iDkom - Vue extérieure"
              className="absolute inset-0 w-full h-full object-cover rounded-2xl"
            />
            <div className="absolute bottom-4 left-4 px-3 py-1.5 nuit bg-nuit/50 backdrop-blur-sm rounded-lg z-10">
              <span className="text-encre text-sm font-medium">Notre atelier</span>
            </div>
          </div>
          <div className="aspect-video rounded-2xl overflow-hidden relative">
            <img
              src="/images/stock-bematrix.webp"
              alt="Stock BeMatrix - Intérieur de l'atelier"
              className="absolute inset-0 w-full h-full object-cover rounded-2xl"
            />
            <div className="absolute bottom-4 left-4 px-3 py-1.5 nuit bg-nuit/50 backdrop-blur-sm rounded-lg z-10">
              <span className="text-encre text-sm font-medium">Notre stock BeMatrix</span>
            </div>
          </div>
        </div>

        {/* Nos machines */}
        <Link href="/atelier/machines" className="block carte rounded-2xl p-8 md:p-12 mb-20 group hover:border-tomate/30 transition-colors">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <span className="text-xs uppercase tracking-widest text-encre-2 mb-2 block">Fabriqué ici</span>
              <h3 className="text-3xl font-bold text-encre mb-4">Nos machines</h3>
              <p className="text-encre-2 max-w-lg">
                Trois imprimantes 3D, deux lasers, une imprimante couleur et une presse textile.
                Porte-clés, accessoires de jeu, décors de buffet : une idée le matin, une pièce le soir.
              </p>
              <span className="inline-flex items-center gap-2 text-accent text-sm font-medium mt-4 group-hover:gap-3 transition-all">
                Voir les machines et les pièces
                <Icon icon="solar:arrow-right-linear" width={16} />
              </span>
            </div>
            <div className="w-32 h-32 rounded-2xl carte flex items-center justify-center group-hover:bg-tomate/10 transition-colors">
              <Icon icon="solar:settings-minimalistic-linear" className="text-encre-2 group-hover:text-accent transition-colors" width={56} />
            </div>
          </div>
        </Link>

        {/* Urne de Noël */}
        <Link href="/atelier/urne-de-noel" className="block carte rounded-2xl p-8 md:p-12 mb-20 -mt-12 group hover:border-moutarde/40 transition-colors">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <span className="text-xs uppercase tracking-widest text-encre-2 mb-2 block">Sorti de l&apos;atelier</span>
              <h3 className="text-3xl font-bold text-encre mb-4">La maison du père Noël</h3>
              <p className="text-encre-2 max-w-lg">
                À Belfort, pour le Mois Givré, une boîte aux dessins à hauteur d&apos;enfant : on glisse sa feuille dans le toit, un lutin dit merci
                et la maison s&apos;illumine. Le montage, la carte électronique, les voix et les chiffres.
              </p>
              <span className="inline-flex items-center gap-2 text-ambre text-sm font-medium mt-4 group-hover:gap-3 transition-all">
                Voir comment elle est née
                <Icon icon="solar:arrow-right-linear" width={16} />
              </span>
            </div>
            <div className="w-32 h-32 rounded-2xl carte flex items-center justify-center group-hover:bg-moutarde/10 transition-colors">
              <Icon icon="solar:home-smile-linear" className="text-encre-2 group-hover:text-ambre transition-colors" width={56} />
            </div>
          </div>
        </Link>

        {/* Values */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-encre mb-10 text-center">Nos valeurs</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bento-card rounded-2xl p-8 carte group">
              <div className="pave w-14 h-14 rounded-xl flex items-center justify-center mb-6 transition-colors">
                <Icon icon="solar:hand-shake-linear" className="text-accent group-hover:text-encre transition-colors" width={28} />
              </div>
              <h3 className="text-xl font-semibold text-encre mb-3">Proximité</h3>
              <p className="text-encre-2">
                Un interlocuteur unique, de la conception au montage. Pas de sous-traitance,
                pas de distance — juste une équipe engagée.
              </p>
            </div>

            <div className="bento-card rounded-2xl p-8 carte group">
              <div className="pave w-14 h-14 rounded-xl flex items-center justify-center mb-6 transition-colors">
                <Icon icon="solar:lightbulb-bolt-linear" className="text-accent-2 group-hover:text-encre transition-colors" width={28} />
              </div>
              <h3 className="text-xl font-semibold text-encre mb-3">Curiosité</h3>
              <p className="text-encre-2">
                Toujours en veille, toujours curieux. Nous explorons les nouvelles technologies
                pour créer des expériences qui surprennent.
              </p>
            </div>

            <div className="bento-card rounded-2xl p-8 carte group">
              <div className="pave w-14 h-14 rounded-xl flex items-center justify-center mb-6 transition-colors">
                <Icon icon="solar:shield-check-linear" className="text-accent-3 group-hover:text-encre transition-colors" width={28} />
              </div>
              <h3 className="text-xl font-semibold text-encre mb-3">Fiabilité</h3>
              <p className="text-encre-2">
                Les délais serrés, on connaît. Notre force : livrer à temps,
                sans compromis sur la qualité.
              </p>
            </div>
          </div>
        </div>

        {/* Partner */}
        <Link href="/bematrix" className="block carte rounded-2xl p-8 md:p-12 mb-20 group hover:border-aubergine/30 transition-colors">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <span className="text-xs uppercase tracking-widest text-encre-2 mb-2 block">Partenaire</span>
              <h3 className="text-3xl font-bold text-encre mb-4">BeMatrix</h3>
              <p className="text-encre-2 max-w-lg">
                Nous sommes partenaire du système modulaire BeMatrix,
                leader mondial des solutions de stands réutilisables.
                Qualité premium, flexibilité maximale, impact environnemental réduit.
              </p>
              <span className="inline-flex items-center gap-2 text-accent-2 text-sm font-medium mt-4 group-hover:gap-3 transition-all">
                Découvrir BeMatrix
                <Icon icon="solar:arrow-right-linear" width={16} />
              </span>
            </div>
            <div className="w-32 h-32 rounded-2xl pave flex items-center justify-center">
              <span className="titre text-xl font-bold">BeMatrix</span>
            </div>
          </div>
        </Link>

      </main>

      <CTASection phone={homeData.site.phone} />

      <FooterServer site={homeData.site} social={homeData.social} />
    </>
  );
}
