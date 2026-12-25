// Titres SEO : le layout racine applique le gabarit « %s | iDkom ». Un titre qui
// porte déjà le suffixe (saisi dans le CMS, hérité de l'ancien site ou écrit en dur)
// ressortait en « … | iDkom | iDkom » dans Google. On retire le suffixe AVANT le gabarit.
const BRAND_SUFFIX = /\s*[|\-–—]\s*iDkom(?:\s*[|\-–—]\s*L['’]Atelier Phygital)?\s*$/i;

/** Nettoie un titre de page (CMS ou en dur) de tout suffixe de marque. */
export function pageTitle(raw: string | null | undefined): string {
  return (raw ?? '').trim().replace(BRAND_SUFFIX, '').trim();
}

/**
 * Image iDkom par défaut. À mettre dans tout `openGraph` écrit dans une page sans photo :
 * il remplace celui du layout racine, image comprise.
 */
export const IMAGE_PARTAGE = {
  url: 'https://www.idkom.fr/opengraph-image.png',
  width: 1200,
  height: 630,
  alt: 'iDkom, agence événementielle à Montbéliard',
};

type ImagePartage = { url: string; alt?: string; width?: number; height?: number } | null | undefined;

/**
 * Aperçu d'une page quand on partage son lien, avec sa propre photo.
 * Sans photo, on ne renvoie rien : la page garde l'aperçu du layout racine
 * (son titre, sa description, son adresse et l'image iDkom).
 */
export function partage({ title, description, path, image }: {
  title: string;
  description?: string | null;
  path: string;
  image: ImagePartage;
}) {
  if (!image?.url) return {};
  return {
    openGraph: {
      title,
      description: description || undefined,
      url: `https://www.idkom.fr${path}`,
      siteName: 'iDkom',
      locale: 'fr_FR',
      type: 'article' as const,
      images: [{ url: image.url, width: image.width, height: image.height, alt: image.alt || title }],
    },
  };
}

const SITE = 'https://www.idkom.fr';
const ORGANISATION = { '@id': `${SITE}/#organization` };

/** Fil d'Ariane pour Google : l'accueil, puis les étapes données dans l'ordre. */
export function filAriane(etapes: { nom: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ nom: 'Accueil', path: '' }, ...etapes].map((e, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: e.nom,
      item: `${SITE}${e.path}`,
    })),
  };
}

/** Un article ou une réalisation, avec sa photo et ses dates. */
export function ficheArticle({ type, title, description, path, image, publie, modifie, auteur }: {
  type: 'BlogPosting' | 'Article';
  title: string;
  description?: string | null;
  path: string;
  image?: ImagePartage;
  publie?: string;
  modifie?: string;
  auteur?: string;
}) {
  return {
    '@type': type,
    headline: title,
    description: description || undefined,
    mainEntityOfPage: `${SITE}${path}`,
    image: image?.url || undefined,
    datePublished: publie || undefined,
    dateModified: modifie || undefined,
    author: auteur ? { '@type': 'Person', name: auteur, worksFor: ORGANISATION } : ORGANISATION,
    publisher: ORGANISATION,
    inLanguage: 'fr',
  };
}
