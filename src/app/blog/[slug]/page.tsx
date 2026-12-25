import { notFound } from 'next/navigation';
import { surfaceCategorie } from '@/lib/couleurs';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { getBlogArticleBySlug, getBlogArticles, getHomepageData } from '@/lib/api';
import { sommaire, typo } from '@/lib/article';
import { ficheArticle, filAriane, pageTitle } from '@/lib/seo';
import DonneesStructurees from '@/components/DonneesStructurees';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import ArticleContent from '@/components/article/ArticleContent';
import Sommaire from '@/components/article/Sommaire';
import BlogViewTracker from '@/components/BlogViewTracker';
import '../../article.css';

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

const jour = (date: string) =>
  new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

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

  const [homeData, tous] = await Promise.all([getHomepageData(), getBlogArticles().catch(() => [])]);

  const contenu = article.content ?? '';
  const chapitres = sommaire(contenu);
  const avecSommaire = chapitres.length > 2;
  // La suite : d'abord la même catégorie, puis les plus récents.
  const autres = tous.filter((a) => a.slug !== article.slug);
  const proche = (a: (typeof autres)[number]) => a.category?.name === article.category?.name;
  const suite = [...autres.filter(proche), ...autres.filter((a) => !proche(a))].slice(0, 3);

  const adresse = encodeURIComponent(`https://www.idkom.fr/blog/${article.slug}`);
  const partages = [
    { nom: 'LinkedIn', icone: 'mdi:linkedin', href: `https://www.linkedin.com/sharing/share-offsite/?url=${adresse}` },
    { nom: 'Facebook', icone: 'mdi:facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${adresse}` },
    { nom: 'X', icone: 'ri:twitter-x-fill', href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${adresse}` },
  ];

  return (
    <>
      <BlogViewTracker slug={article.slug} />
      <NavbarServer />

      <main className="relative z-10">
        <header className={`${surfaceCategorie(article.category?.color)} px-6 pt-28 pb-14 md:pb-20`}>
          <div className="max-w-6xl mx-auto grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-10 lg:gap-14 items-center" data-immobile>
            <div>
              <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 text-sm text-encre-2 mb-6">
                <Link prefetch={false} href="/" className="hover:text-encre transition-colors">Accueil</Link>
                <Icon icon="solar:arrow-right-linear" width={14} />
                <Link prefetch={false} href="/blog" className="hover:text-encre transition-colors">Blog</Link>
              </nav>
              {article.category && (
                <p className="etiquette inline-block px-3 py-1 mb-5 text-sm">{article.category.name}</p>
              )}
              <h1 className="text-4xl md:text-5xl font-extrabold text-encre leading-[1.08]">{typo(article.title)}</h1>
              {article.excerpt && article.excerpt.trim() !== article.title.trim() && (
                <p className="mt-6 text-lg md:text-xl text-encre-2 leading-relaxed">{typo(article.excerpt)}</p>
              )}
              <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-encre-2">
                {article.reading_time > 0 && (
                  <span className="flex items-center gap-2 font-semibold text-encre">
                    <Icon icon="solar:clock-circle-linear" width={18} />
                    {article.reading_time} min de lecture
                  </span>
                )}
                {article.published_at && <time dateTime={article.published_at}>{jour(article.published_at)}</time>}
              </p>
            </div>
            {article.featured_image?.url && (
              <div className="piece relative aspect-video rounded-3xl overflow-hidden lg:rotate-[1.5deg]">
                <Image
                  src={article.featured_image.url}
                  alt={article.featured_image.alt || article.title}
                  fill
                  priority
                  sizes="(max-width: 1023px) 100vw, 33rem"
                  className="object-cover"
                />
              </div>
            )}
          </div>
        </header>

        <div className="s-creme px-6 pt-12 md:pt-16 pb-20">
          <div className={`article-page ${avecSommaire ? 'avec-sommaire' : ''}`} data-immobile>
            {avecSommaire && <Sommaire entrees={chapitres} />}
            <div className="min-w-0">
              <article className="texte">
                <ArticleContent contenu={contenu} />
              </article>

              <footer className="mt-14 pt-8 border-t border-trait flex flex-wrap items-center justify-between gap-6">
                {article.author_name && (
                  <p className="text-encre-2">
                    Écrit par <span className="text-encre font-semibold">{article.author_name}</span>
                  </p>
                )}
                <div className="flex items-center gap-3">
                  <span className="text-encre-2">Partager</span>
                  {partages.map((p) => (
                    <a
                      key={p.nom}
                      href={p.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Partager sur ${p.nom}`}
                      className="p-3 bg-voile text-encre rounded-xl hover:text-creme hover:bg-aubergine transition-colors"
                    >
                      <Icon icon={p.icone} width={20} />
                    </a>
                  ))}
                </div>
              </footer>
            </div>
          </div>
        </div>

        {suite.length > 0 && (
          <section className="s-blanc px-6 py-20">
            <div className="max-w-6xl mx-auto">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
                <h2 className="text-3xl md:text-4xl font-extrabold text-encre">À lire ensuite</h2>
                <Link prefetch={false} href="/blog" className="font-semibold text-encre underline decoration-tomate decoration-2 underline-offset-4 hover:decoration-4">
                  Tous les articles
                </Link>
              </div>
              <div className="grid md:grid-cols-3 gap-8">
                {suite.map((a) => (
                  <Link prefetch={false} key={a.slug} href={`/blog/${a.slug}`} className="group carte rounded-3xl flex flex-col">
                    {a.image?.url && (
                      <div className="relative aspect-video rounded-t-3xl overflow-hidden">
                        <Image src={a.image.url} alt="" fill sizes="(max-width: 767px) 100vw, 24rem" className="object-cover" />
                      </div>
                    )}
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-encre leading-snug">{typo(a.title)}</h3>
                      {a.reading_time > 0 && <p className="mt-3 text-encre-2">{a.reading_time} min de lecture</p>}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <DonneesStructurees
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            filAriane([{ nom: 'Blog', path: '/blog' }, { nom: article.title, path: `/blog/${article.slug}` }]),
            // Pas de date de modification : `updated_at` bouge à chaque lecture comptée.
            ficheArticle({
              type: 'BlogPosting',
              title: article.title,
              description: article.meta_description || article.excerpt,
              path: `/blog/${article.slug}`,
              image: article.featured_image,
              publie: article.published_at,
              auteur: article.author_name?.startsWith('Christophe') ? 'Christophe Bracchini' : undefined,
            }),
          ],
        }}
      />

      <FooterServer site={homeData.site} social={homeData.social} />
    </>
  );
}
