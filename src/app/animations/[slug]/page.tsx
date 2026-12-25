import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { getAnimationBySlug, getHomepageData } from '@/lib/api';
import { filAriane, pageTitle, partage } from '@/lib/seo';
import DonneesStructurees from '@/components/DonneesStructurees';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import GlowingImageFrame from '@/components/GlowingImageFrame';
import MarkdownContent from '@/components/MarkdownContent';
import AnimationSteps from '@/components/AnimationSteps';

export const revalidate = 300;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  try {
    const anim = await getAnimationBySlug(slug);
    const title = pageTitle(anim.seo?.title || anim.title);
    const description = anim.seo?.description || anim.excerpt;
    return {
      title,
      description,
      alternates: { canonical: `https://www.idkom.fr/animations/${slug}` },
      ...partage({ title, description, path: `/animations/${slug}`, image: anim.featured_image }),
    };
  } catch {
    return {
      title: 'Animation introuvable',
      robots: { index: false, follow: false },
    };
  }
}

export default async function AnimationDetailPage({ params }: PageProps) {
  const { slug } = await params;

  let anim;
  try {
    anim = await getAnimationBySlug(slug);
  } catch {
    notFound();
  }

  const homeData = await getHomepageData();

  return (
    <>
      <NavbarServer />

      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-28 pb-16">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-encre-2 mb-8">
          <Link prefetch={false} href="/" className="hover:text-encre transition-colors">Accueil</Link>
          <Icon icon="solar:arrow-right-linear" width={14} />
          <Link prefetch={false} href="/animations" className="hover:text-encre transition-colors">Animations</Link>
          <Icon icon="solar:arrow-right-linear" width={14} />
          <span className="text-encre">{anim.title}</span>
        </nav>

        {/* Hero Section */}
        <div className="mb-16">
          {/* Featured Image */}
          {anim.featured_image?.url && (
            <div className="relative mb-10">
              <GlowingImageFrame
                src={anim.featured_image.url}
                alt={anim.featured_image.alt || anim.title}
                fallbackIcon={<Icon icon="solar:mask-happly-linear" className="text-encre-3" width={64} />}
              />
            </div>
          )}

          {/* Title + Excerpt */}
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 etiquette text-sm font-medium mb-6">
              <Icon icon="solar:mask-happly-linear" width={18} />
              Animation événementielle
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-encre mb-6">
              <span className="titre-couleur">{anim.title}</span>
            </h1>
            {anim.excerpt && (
              <p className="text-xl text-encre-2 leading-relaxed">{anim.excerpt}</p>
            )}
          </div>
        </div>

        {/* Description */}
        {anim.description && (
          <div className="max-w-3xl mx-auto mb-20">
            <article className="prose prose-invert prose-zinc max-w-none">
              <MarkdownContent content={anim.description} />
            </article>
          </div>
        )}

        {/* Steps Section */}
        {anim.steps && anim.steps.length > 0 && (
          <div className="mb-20">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-encre mb-4">
                Comment ça <span className="titre-couleur">marche</span> ?
              </h2>
              <p className="text-encre-2 max-w-lg mx-auto">
                {anim.steps.length} étape{anim.steps.length > 1 ? 's' : ''} pour une expérience inoubliable
              </p>
            </div>
            <AnimationSteps steps={anim.steps} />
          </div>
        )}

        {/* CTA Section */}
        <div className="text-center">
          <div className="encart rounded-2xl p-10 max-w-2xl mx-auto">
            <Icon icon="solar:chat-round-dots-linear" className="text-accent-2 mx-auto mb-4" width={40} />
            <h2 className="text-2xl font-bold text-encre mb-3">Cette animation vous intéresse ?</h2>
            <p className="text-encre-2 mb-6">
              Chaque animation est personnalisable aux couleurs de votre marque.
              Parlons de votre événement !
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                prefetch={false}
                href="/contact"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bouton font-medium rounded-lg transition-opacity"
              >
                <Icon icon="solar:chat-round-dots-linear" width={20} />
                Nous contacter
              </Link>
              <Link
                prefetch={false}
                href="/animations"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-voile text-encre font-medium rounded-lg hover:bg-voile transition-colors"
              >
                <Icon icon="solar:arrow-left-linear" width={20} />
                Toutes les animations
              </Link>
            </div>
          </div>
        </div>
      </main>

      <DonneesStructurees
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            filAriane([{ nom: 'Animations', path: '/animations' }, { nom: anim.title, path: `/animations/${anim.slug}` }]),
            {
              '@type': 'Service',
              name: anim.title,
              serviceType: 'Animation événementielle',
              description: anim.seo?.description || anim.excerpt,
              image: anim.featured_image?.url,
              url: `https://www.idkom.fr/animations/${anim.slug}`,
              provider: { '@id': 'https://www.idkom.fr/#localbusiness' },
              areaServed: { '@type': 'Country', name: 'France' },
            },
          ],
        }}
      />

      <FooterServer site={homeData.site} social={homeData.social} />
    </>
  );
}
