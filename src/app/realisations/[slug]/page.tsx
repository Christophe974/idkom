import { notFound } from 'next/navigation';
import { couleurEtiquette } from '@/lib/couleurs';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import { getProjetBySlug, getProjets, getHomepageData } from '@/lib/api';
import { ficheArticle, filAriane, pageTitle, partage } from '@/lib/seo';
import DonneesStructurees from '@/components/DonneesStructurees';
import NavbarServer from '@/components/NavbarServer';
import FooterServer from '@/components/FooterServer';
import Counter from '@/components/Counter';
import CTASection from '@/components/CTASection';
import ProjectGallery from '@/components/ProjectGallery';
import Recit from '@/components/realisation/Recit';
import Journee from '@/components/realisation/Journee';
import OrVrai from '@/components/realisation/OrVrai';
import Clip from '@/components/realisation/Clip';
import s from '@/components/realisation/realisation.module.css';
import { REALISATIONS_PLUS } from '@/lib/realisations-plus';
import { insecable } from '@/lib/typo';

export const revalidate = 300;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  try {
    const projet = await getProjetBySlug(slug);
    const title = pageTitle(projet.meta_title || projet.title);
    const description = projet.excerpt || projet.meta_description;
    return {
      title,
      description,
      alternates: { canonical: `https://www.idkom.fr/realisations/${slug}` },
      ...partage({ title, description, path: `/realisations/${slug}`, image: projet.featured_image }),
    };
  } catch {
    return {
      title: 'Projet introuvable',
      robots: { index: false, follow: false },
    };
  }
}

const FONDS = ['#ff7a59', '#f2a900', '#ffffff', '#8fd3b6'];

/** Un chiffre roule ; un texte (« 2 sept. 2026 ») se lit tel quel. */
function Valeur({ valeur }: { valeur: number | string }) {
  const texte = typeof valeur === 'number' ? valeur.toLocaleString('fr-FR') : valeur;
  const taille = texte.length > 8 ? 'text-2xl md:text-4xl' : texte.length > 4 ? 'text-4xl md:text-6xl' : 'text-5xl md:text-6xl';
  return (
    <span className={`titre block font-bold leading-none ${taille}`}>
      {/[a-zà-ÿ]{3}/i.test(texte) ? texte : <Counter target={texte} />}
    </span>
  );
}

export default async function ProjetPage({ params }: PageProps) {
  const { slug } = await params;

  let projet;
  try {
    projet = await getProjetBySlug(slug);
  } catch {
    notFound();
  }

  const [homeData, projets] = await Promise.all([getHomepageData(), getProjets()]);
  const plus = REALISATIONS_PLUS[slug] ?? {};
  const rang = projets.findIndex((p) => p.slug === slug);
  const suivante = projets.length > 1 ? projets[(rang + 1) % projets.length] : null;
  const photos = [...(plus.photos ?? []), ...(projet.gallery ?? [])];
  const stats = Object.entries(projet.stats ?? {});
  const infos = [
    { label: 'Client', valeur: projet.client_name },
    { label: 'Lieu', valeur: projet.location },
    { label: 'Événement', valeur: projet.event_name },
    { label: 'Surface', valeur: projet.surface },
    {
      label: 'Date',
      valeur: projet.project_date && new Date(projet.project_date).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
    },
    ...(plus.infos ?? []),
  ].filter((x) => x.valeur);

  return (
    <>
      <NavbarServer />

      <main className="relative z-10">
        <section className={`s-nuit px-6 pt-28 ${stats.length ? 'pb-32 md:pb-40' : 'pb-20'}`}>
          <div className="mx-auto max-w-7xl">
            <nav className="mb-10 flex flex-wrap items-center gap-2 text-sm" aria-label="Fil d’Ariane">
              <Link prefetch={false} href="/" className="hover:text-encre">Accueil</Link>
              <Icon icon="solar:arrow-right-linear" width={14} />
              <Link prefetch={false} href="/realisations" className="hover:text-encre">Réalisations</Link>
            </nav>
            <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
              <div>
                {projet.category && (
                  <p className="mb-6 inline-block -rotate-2 rounded-xl px-4 py-1.5 font-semibold" style={couleurEtiquette(projet.category.color)}>
                    {projet.category.name}
                  </p>
                )}
                <h1 className="text-4xl font-bold leading-[1.04] text-encre md:text-5xl xl:text-6xl">{insecable(projet.title)}</h1>
                {projet.excerpt && <p className="mt-6 text-lg leading-relaxed md:text-xl">{projet.excerpt}</p>}
              </div>
              {projet.featured_image?.url && (
                <div className="piece relative aspect-video rotate-2 overflow-hidden rounded-3xl transition-transform duration-500 hover:rotate-0">
                  <Image
                    src={projet.featured_image.url}
                    alt={projet.featured_image.alt || projet.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              )}
            </div>
            {infos.length > 0 && (
              <dl className="mt-14 flex flex-wrap gap-x-12 gap-y-5">
                {infos.map((x) => (
                  <div key={x.label} className="max-w-xs">
                    <dt className="text-sm">{x.label}</dt>
                    <dd className="text-lg font-semibold leading-snug text-encre">{insecable(x.valeur!)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>

        {stats.length > 0 && (
          <div className="relative z-10 -mt-20 px-6 md:-mt-24">
            <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 lg:grid-cols-4">
              {stats.map(([label, valeur], i) => (
                <div
                  key={label}
                  className={`piece rounded-3xl p-5 text-aubergine transition-transform md:p-7 ${i % 2 ? 'rotate-1' : '-rotate-1'} hover:rotate-0`}
                  style={{ background: FONDS[i % 4] }}
                >
                  <Valeur valeur={valeur} />
                  <span className="mt-2 block font-semibold leading-snug first-letter:uppercase">{label.replace(/_/g, ' ')}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {plus.journee && <Journee titre={plus.journee.titre} moments={plus.journee.moments} />}
        {plus.or && <OrVrai {...plus.or} />}
        {plus.clip && <Clip {...plus.clip} />}
        {projet.content && <Recit texte={projet.content} sauf={plus.journee?.remplace} />}

        {photos.length > 0 && (
          <section
            className={`s-nuit ${photos.length > 3 ? s.pelliculeFixe : ''}`}
            style={{ '--pas': Math.min(photos.length, 12) } as React.CSSProperties}
          >
            <div className="py-20">
              <h2 className="mx-auto mb-8 w-full max-w-7xl px-6 text-4xl font-bold leading-none text-encre md:text-6xl">En images</h2>
              <ProjectGallery images={photos} />
            </div>
          </section>
        )}

        {plus.rapport && (
          <section className="s-vert px-6 py-20 md:py-28">
            <div className="mx-auto max-w-7xl items-center gap-20 lg:grid lg:grid-cols-2">
              <div className="mb-14 lg:mb-0">
                <h2 className="text-4xl font-bold leading-none text-encre md:text-6xl">{plus.rapport.titre}</h2>
                <p className="mt-6 max-w-lg text-lg leading-relaxed md:text-xl">{plus.rapport.texte}</p>
                <a href={plus.rapport.url} target="_blank" rel="noopener nofollow" className="bouton mt-8 inline-flex items-center px-7 py-4 text-xl">
                  {plus.rapport.bouton}
                </a>
              </div>
              <a href={plus.rapport.url} target="_blank" rel="noopener nofollow" className={s.journal} aria-hidden="true" tabIndex={-1}>
                <Image src={plus.rapport.image} alt="" width={794} height={611} />
              </a>
            </div>
          </section>
        )}

        {projet.testimonial && (
          <section className="s-corail px-6 py-20 md:py-28">
            <figure className="mx-auto max-w-4xl">
              <blockquote className="titre text-3xl font-bold leading-tight text-encre md:text-5xl">«&nbsp;{projet.testimonial.quote}&nbsp;»</blockquote>
              <figcaption className="mt-8 text-lg">
                {projet.testimonial.author && <strong className="block text-encre">{projet.testimonial.author}</strong>}
                {[projet.testimonial.role, projet.testimonial.company].filter(Boolean).join(', ')}
              </figcaption>
            </figure>
          </section>
        )}

        {suivante && suivante.slug !== slug && (
          <section className="s-creme px-6 py-16 md:py-24">
            <Link prefetch={false} href={`/realisations/${suivante.slug}`} className="carte piece group mx-auto grid max-w-7xl overflow-hidden rounded-3xl md:grid-cols-2">
              <div className="relative aspect-video overflow-hidden md:aspect-auto md:min-h-80">
                {suivante.image?.url && (
                  <Image src={suivante.image.url} alt={suivante.image.alt || suivante.title} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
                )}
              </div>
              <div className="flex flex-col justify-center p-7 md:p-12">
                <p className="font-semibold">La réalisation suivante</p>
                <h2 className="mt-3 text-2xl font-bold leading-tight text-encre decoration-tomate decoration-[3px] underline-offset-4 group-hover:underline md:text-4xl">{insecable(suivante.title)}</h2>
                {suivante.location && <p className="mt-4">{suivante.location}</p>}
              </div>
            </Link>
            <p className="mx-auto mt-8 max-w-7xl">
              <Link prefetch={false} href="/realisations" className="font-semibold text-encre underline decoration-tomate decoration-[3px] underline-offset-8">Toutes nos réalisations</Link>
              {slug.startsWith('ag-') && (
                <Link prefetch={false} href="/animation-assemblee-generale" className="ml-8 font-semibold text-encre underline decoration-tomate decoration-[3px] underline-offset-8">L’animation d’assemblée générale</Link>
              )}
            </p>
          </section>
        )}

        <CTASection />
      </main>

      <DonneesStructurees
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            filAriane([{ nom: 'Réalisations', path: '/realisations' }, { nom: projet.title, path: `/realisations/${slug}` }]),
            ficheArticle({
              type: 'Article',
              title: projet.title,
              description: projet.excerpt || projet.meta_description,
              path: `/realisations/${slug}`,
              image: projet.featured_image,
              publie: projet.published_at,
              modifie: projet.updated_at,
            }),
          ],
        }}
      />

      <FooterServer site={homeData.site} social={homeData.social} />
    </>
  );
}
