import type { MetadataRoute } from "next";
import { getAnimations, getBlogArticles, getCityPages, getProjets } from "@/lib/api";

const BASE_URL = "https://www.idkom.fr";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Pages statiques — lastModified reflète la dernière mise à jour réelle du contenu
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date("2026-12-25"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/seminaire-soiree-entreprise`,
      lastModified: new Date("2026-12-25"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/team-building`,
      lastModified: new Date("2026-12-25"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/animation-assemblee-generale`,
      lastModified: new Date("2026-12-25"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/noel-en-bande-organisee`,
      lastModified: new Date("2026-09-28"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/mariage`,
      lastModified: new Date("2026-12-25"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/atelier`,
      lastModified: new Date("2026-12-24"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/atelier/machines`,
      lastModified: new Date("2026-12-25"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/atelier/urne-de-noel`,
      lastModified: new Date("2026-12-24"),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/savoir-faire`,
      lastModified: new Date("2026-12-24"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/realisations`,
      lastModified: new Date("2026-12-25"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/animations`,
      lastModified: new Date("2026-12-24"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/blog`,
      lastModified: new Date("2026-12-24"),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/catalogue`,
      lastModified: new Date("2026-12-24"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/bematrix`,
      lastModified: new Date("2026-12-24"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/location-stand-montbeliard-belfort`,
      lastModified: new Date("2026-12-24"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/porte-cles-nfc`,
      lastModified: new Date("2026-12-24"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    // /boutique retiré : redirigé en 301 vers boutique.idkom.fr (voir next.config.ts).
    {
      url: `${BASE_URL}/contact`,
      lastModified: new Date("2026-12-24"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/rendez-vous`,
      lastModified: new Date("2026-12-25"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/mentions-legales`,
      lastModified: new Date("2025-12-01"),
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: `${BASE_URL}/confidentialite`,
      lastModified: new Date("2025-12-01"),
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];

  // Pages dynamiques : tout est lu depuis Supabase (source réelle). Les anciens endpoints
  // PHP (projets.php, animations.php, city-pages.php) ne voyaient pas les contenus créés
  // depuis la migration : la Ruée vers l'Or, le blind test, l'AG au Kinépolis… manquaient.
  const [projets, blogArticles, animations, cityPages] = await Promise.all([
    getProjets().catch((error) => {
      console.error('sitemap: réalisations indisponibles', error);
      return [];
    }),
    getBlogArticles().catch((error) => {
      console.error('sitemap: articles de blog indisponibles', error);
      return [];
    }),
    getAnimations().catch((error) => {
      console.error('sitemap: animations indisponibles', error);
      return [];
    }),
    getCityPages(),
  ]);
  // Une date du jour à chaque lecture apprend à Google à ignorer nos dates : on donne la
  // vraie, ou rien. Blog : date de publication, car `updated_at` bouge à chaque vue comptée.
  const date = (valeur?: string) => (valeur ? new Date(valeur) : undefined);

  const projetPages: MetadataRoute.Sitemap = projets.filter((p) => p.slug).map((p) => ({
    url: `${BASE_URL}/realisations/${p.slug}`,
    lastModified: date(p.updated_at ?? p.published_at),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const blogPages: MetadataRoute.Sitemap = blogArticles.map((article) => ({
    url: `${BASE_URL}/blog/${article.slug}`,
    lastModified: date(article.published_at),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  const animationPages: MetadataRoute.Sitemap = animations.filter((a) => a.slug).map((a) => ({
    url: `${BASE_URL}/animations/${a.slug}`,
    lastModified: date(a.updated_at ?? a.published_at),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  // Page index des villes
  const cityIndexPage: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/animations-evenementielles`,
      lastModified: new Date("2026-12-25"),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
  ];

  // Pages villes individuelles
  const cityDetailPages: MetadataRoute.Sitemap = cityPages.map((city) => ({
    url: `${BASE_URL}/animations-evenementielles/${city.slug}`,
    lastModified: date(city.updated_at),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticPages, ...projetPages, ...blogPages, ...animationPages, ...cityIndexPage, ...cityDetailPages];
}
