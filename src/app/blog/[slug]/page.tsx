import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { getBlogArticleBySlug, getHomepageData } from '@/lib/api';
import { pageTitle } from '@/lib/seo';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import AmbientBackground from '@/components/AmbientBackground';
import GlowingImageFrame from '@/components/GlowingImageFrame';
import MarkdownContent from '@/components/MarkdownContent';
import BlogViewTracker from '@/components/BlogViewTracker';

export const revalidate = 300;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  try {
    // notrack=true : évite de compter 2 vues par chargement (metadata + render).
    const article = await getBlogArticleBySlug(slug, { notrack: true });
    const url = `https://www.idkom.fr/blog/${slug}`;
    const shareTitle = article.meta_title || article.title;
    const description = article.meta_description || article.excerpt;
    const img = article.featured_image;
    // Sans ce bloc, WhatsApp, LinkedIn et Facebook reprennent le titre, la description,
    // l'adresse et l'image de la page d'accueil (openGraph du layout racine).
    const images = img?.url
      ? [{ url: img.url, width: img.width, height: img.height, alt: img.alt || article.title }]
      : undefined;
    return {
      // Titre simple : le template racine ajoute « | iDkom » (évite le double « | iDkom »).
      // Priorité au meta_title CMS s'il est renseigné.
      title: pageTitle(shareTitle),
      description,
      alternates: { canonical: url },
      openGraph: {
        title: shareTitle,
        description,
        url,
        siteName: 'iDkom',
        locale: 'fr_FR',
        type: 'article',
        publishedTime: article.published_at || undefined,
        authors: article.author_name ? [article.author_name] : undefined,
        ...(images ? { images } : {}),
      },
      twitter: {
        card: 'summary_large_image',
        title: shareTitle,
        description,
        ...(images ? { images: images.map((i) => i.url) } : {}),
      },
    };
  } catch {
    return {
      title: 'Article introuvable',
      robots: { index: false, follow: false },
    };
  }
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;

  let article;
  try {
    // notrack : la page est en cache ISR (revalidate 300), donc un comptage
    // serveur ici compterait les régénérations de cache, pas les visiteurs.
    // Le comptage réel se fait côté navigateur via <BlogViewTracker />.
    article = await getBlogArticleBySlug(slug, { notrack: true });
  } catch {
    notFound();
  }

  const homeData = await getHomepageData();

  return (
    <>
      <BlogViewTracker slug={article.slug} />
      <AmbientBackground />
      <NavbarServer />

      <main className="relative z-10 max-w-4xl mx-auto px-6 pt-28 pb-16">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-zinc-500 mb-8">
          <Link prefetch={false} href="/" className="hover:text-white transition-colors">Accueil</Link>
          <Icon icon="solar:arrow-right-linear" width={14} />
          <Link prefetch={false} href="/blog" className="hover:text-white transition-colors">Blog</Link>
          <Icon icon="solar:arrow-right-linear" width={14} />
          <span className="text-zinc-300 truncate max-w-[200px]">{article.title}</span>
        </nav>

        {/* Category & Meta */}
        <div className="flex flex-wrap items-center gap-4 mb-6">
          {article.category && (
            <span
              className="px-3 py-1 rounded-full text-sm font-medium"
              style={{ backgroundColor: `${article.category.color}20`, color: article.category.color }}
            >
              {article.category.name}
            </span>
          )}
          <div className="flex items-center gap-4 text-sm text-zinc-500">
            {article.reading_time && (
              <span className="flex items-center gap-1">
                <Icon icon="solar:clock-circle-linear" width={16} />
                {article.reading_time} min de lecture
              </span>
            )}
            {article.published_at && (
              <span>
                {new Date(article.published_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            )}
          </div>
        </div>

        {/* Title */}
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
          {article.title}
        </h1>

        {/* Excerpt */}
        {article.excerpt && (
          <p className="text-xl text-zinc-400 mb-10 leading-relaxed">
            {article.excerpt}
          </p>
        )}

        {/* Featured Image avec effet lumineux */}
        <div className="mb-12">
          <GlowingImageFrame
            src={article.featured_image?.url}
            alt={article.featured_image?.alt || article.title}
            fallbackIcon={<Icon icon="solar:gallery-wide-linear" className="text-zinc-700" width={64} />}
          />
        </div>

        {/* Content avec support Markdown */}
        {article.content && (
          <article className="prose prose-invert prose-zinc prose-lg max-w-none">
            <MarkdownContent content={article.content} />
          </article>
        )}

        {/* Author */}
        {article.author_name && (
          <div className="mt-12 pt-8 border-t border-zinc-800">
            <p className="text-zinc-500">
              Écrit par <span className="text-white font-medium">{article.author_name}</span>
            </p>
          </div>
        )}

        {/* Share & Navigation */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-zinc-800">
          <Link
            prefetch={false}
            href="/blog"
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
          >
            <Icon icon="solar:arrow-left-linear" width={16} />
            Retour au blog
          </Link>

          <div className="flex items-center gap-3">
            <span className="text-zinc-500 text-sm">Partager</span>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`https://www.idkom.fr/blog/${article.slug}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 bg-zinc-800 text-zinc-400 rounded-lg hover:text-white hover:bg-[#1877f2] transition-colors"
              title="Partager sur Facebook"
            >
              <Icon icon="mdi:facebook" width={18} />
            </a>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(`https://www.idkom.fr/blog/${article.slug}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 bg-zinc-800 text-zinc-400 rounded-lg hover:text-white hover:bg-black transition-colors"
              title="Partager sur X"
            >
              <Icon icon="ri:twitter-x-fill" width={18} />
            </a>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`https://www.idkom.fr/blog/${article.slug}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 bg-zinc-800 text-zinc-400 rounded-lg hover:text-white hover:bg-[#0077b5] transition-colors"
              title="Partager sur LinkedIn"
            >
              <Icon icon="mdi:linkedin" width={18} />
            </a>
          </div>
        </div>
      </main>

      <FooterServer site={homeData.site} social={homeData.social} />
    </>
  );
}
