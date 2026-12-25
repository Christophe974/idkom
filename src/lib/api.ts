import { supabase } from './supabase';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.idkom.fr';

export interface SiteSettings {
  name: string;
  tagline: string;
  description: string;
  email: string;
  phone: string;
  address: string;
}

export interface Stats {
  years: number;
  projects: number;
  clients: number;
  goodies: number;
  lines_of_code: number;
}

export interface Social {
  linkedin: string;
  instagram: string;
  facebook: string;
}

export interface Colors {
  primary: string;
  secondary: string;
  accent: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  color: string;
  icon?: string;
  count?: number;
}

export interface Projet {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content?: string;
  client_name: string;
  location: string;
  surface?: string;
  event_name?: string;
  project_date?: string;
  stats?: Record<string, number>;
  category?: Category;
  image?: { url: string; alt?: string };
  featured_image?: { url: string; alt?: string; width?: number; height?: number };
  gallery?: { url: string; alt?: string; width?: number; height?: number }[];
  testimonial?: {
    quote: string;
    author: string;
    role?: string;
    company?: string;
    image?: string;
    rating?: number;
  };
  meta_title?: string;
  meta_description?: string;
  published_at?: string;
  updated_at?: string;
}

export interface BlogArticle {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content?: string;
  reading_time: number;
  published_at: string;
  category?: { name: string; color: string };
  image?: { url: string; alt?: string };
  featured_image?: { url: string; alt?: string; width?: number; height?: number };
  author_name?: string;
  views_count?: number;
  meta_title?: string;
  meta_description?: string;
}

export interface Testimonial {
  id: number;
  quote: string;
  author: {
    name: string;
    role: string;
    company: string;
    avatar?: string;
  };
  rating?: number;
}

export interface HomepageData {
  site: SiteSettings;
  stats: Stats;
  social: Social;
  colors: Colors;
  featured_projets: Projet[];
  testimonials: Testimonial[];
  latest_blog: BlogArticle;
  categories: Category[];
}

export interface MenuItem {
  id: number;
  label: string;
  url: string;
  target: '_self' | '_blank';
  icon?: string;
  children?: MenuItem[];
}

export interface MenuData {
  header: MenuItem[];
  footer_services: MenuItem[];
  footer_legal: MenuItem[];
}

// API Response wrapper
interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    version: string;
    timestamp: string;
    pagination?: {
      page: number;
      per_page: number;
      total: number;
      total_pages: number;
      has_next: boolean;
      has_prev: boolean;
    };
  };
}

// Fetch helper with error handling and timeout
async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

  // Default: cache GET requests for 5min (mutations/POST opt out via cache: 'no-store')
  const isMutation = options?.method && options.method !== 'GET';
  const nextOptions = isMutation || options?.cache
    ? {}
    : { next: { revalidate: 300 } };

  try {
    const res = await fetch(`${API_URL}/${endpoint}`, {
      ...nextOptions,
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`API Error: ${res.status} ${res.statusText}`);
    }

    const json: ApiResponse<T> = await res.json();

    if (!json.success) {
      throw new Error('API returned unsuccessful response');
    }

    return json.data;
  } catch (error) {
    clearTimeout(timeoutId);
    console.error(`API fetch failed for ${endpoint}:`, error);
    throw error;
  }
}

// Homepage — assemblé depuis Supabase (réglages + vedettes + témoignages + dernier article + catégories).
// Forme identique à homepage.php → tous les composants (dont les footers de chaque page) restent inchangés.
const num = (v: string | undefined) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export async function getHomepageData(): Promise<HomepageData> {
  const [settingsRes, featuredRes, testiRes, latestRes, catRes, projCatRes] = await Promise.all([
    supabase.from('cms_settings').select('setting_key,setting_value'),
    supabase
      .from('cms_projets')
      .select(PROJET_BASE_FIELDS + ',stats')
      .eq('status', 'published')
      .eq('is_featured', true)
      .order('featured_order')
      .order('published_at', { ascending: false }),
    supabase
      .from('cms_testimonials')
      .select('legacy_id,quote,author_name,author_role,author_company,rating,is_featured,sort_order')
      .eq('is_active', true)
      .order('is_featured', { ascending: false })
      .order('sort_order'),
    supabase.from('cms_blog').select(BLOG_SELECT).eq('status', 'published').order('published_at', { ascending: false }).limit(1),
    supabase.from('cms_categories').select('id,legacy_id,name,slug,color,icon,type'),
    supabase.from('cms_projets').select('category_id').eq('status', 'published'),
  ]);

  const s: Record<string, string> = Object.fromEntries(
    ((settingsRes.data ?? []) as any[]).map((r) => [r.setting_key, r.setting_value ?? ''])
  );

  const site: SiteSettings = {
    name: s.site_name || 'iDkom',
    tagline: s.site_tagline || '',
    description: s.site_description || '',
    email: s.site_email || '',
    phone: s.site_phone || '',
    address: s.site_address || '',
  };
  const stats: Stats = {
    years: num(s.stat_years),
    projects: num(s.stat_projects),
    clients: num(s.stat_clients),
    goodies: num(s.stat_goodies),
    lines_of_code: num(s.stat_lines_of_code),
  };
  const social: Social = { linkedin: s.social_linkedin || '', instagram: s.social_instagram || '', facebook: s.social_facebook || '' };
  const colors: Colors = {
    primary: s.color_primary || '#ff2d55',
    secondary: s.color_secondary || '#7928ca',
    accent: s.color_accent || '#00d4ff',
  };

  const featured_projets = ((featuredRes.data ?? []) as any[]).map((r) => {
    const p = mapProjetBase(r);
    p.stats = r.stats && typeof r.stats === 'object' ? r.stats : undefined;
    return p;
  });

  const testimonials: Testimonial[] = ((testiRes.data ?? []) as any[]).map((t) => ({
    id: t.legacy_id ?? 0,
    quote: t.quote,
    author: { name: t.author_name, role: t.author_role ?? '', company: t.author_company ?? '' },
    rating: t.rating ?? undefined,
  }));

  const latestRow = (latestRes.data ?? [])[0];
  const latest_blog = latestRow ? mapBlog(latestRow) : ({} as BlogArticle);

  // Comptage des réalisations publiées par catégorie (pour les filtres /realisations + la home)
  const counts = new Map<string, number>();
  for (const r of (projCatRes.data ?? []) as any[]) {
    if (r.category_id) counts.set(r.category_id, (counts.get(r.category_id) ?? 0) + 1);
  }
  const categories: Category[] = ((catRes.data ?? []) as any[])
    .map((c, idx) => ({ id: c.legacy_id ?? idx + 1, name: c.name, slug: c.slug, color: c.color, icon: c.icon ?? undefined, count: counts.get(c.id) ?? 0 }))
    .filter((c) => (c.count ?? 0) > 0);

  return { site, stats, social, colors, featured_projets, testimonials, latest_blog, categories };
}

// Projets / Réalisations — servi depuis Supabase (cms_projets). Forme identique à l'API PHP.
const PROJET_BASE_FIELDS =
  'legacy_id,title,slug,excerpt,client_name,location,surface,event_name,project_date,meta_title,meta_description,is_featured,published_at,updated_at,' +
  'category:cms_categories(id,name,color,slug,icon),' +
  'media:cms_medias!cms_projets_featured_image_id_fkey(url,alt_text,width,height)';
const PROJET_DETAIL_SELECT =
  PROJET_BASE_FIELDS + ',content,stats,gallery,testimonial_text,testimonial_author,testimonial_role';

function mapProjetBase(r: any): Projet {
  const m = one<any>(r.media);
  const c = one<any>(r.category);
  const image = m ? { url: m.url, alt: m.alt_text || undefined } : undefined;
  return {
    id: r.legacy_id ?? 0,
    title: r.title,
    slug: r.slug,
    excerpt: r.excerpt ?? '',
    client_name: r.client_name ?? '',
    location: r.location ?? '',
    surface: r.surface ?? undefined,
    event_name: r.event_name ?? undefined,
    project_date: r.project_date ?? undefined,
    category: c ? { id: 0, name: c.name, slug: c.slug, color: c.color, icon: c.icon ?? undefined } : undefined,
    image,
    featured_image: m
      ? { url: m.url, alt: m.alt_text || undefined, width: m.width ?? undefined, height: m.height ?? undefined }
      : undefined,
    meta_title: r.meta_title ?? undefined,
    meta_description: r.meta_description ?? undefined,
    published_at: r.published_at ?? undefined,
    updated_at: r.updated_at ?? undefined,
  };
}

export async function getProjets(options?: {
  featured?: boolean;
  category?: string;
  limit?: number;
  page?: number;
  per_page?: number;
}): Promise<Projet[]> {
  let q = supabase
    .from('cms_projets')
    .select(PROJET_BASE_FIELDS)
    .eq('status', 'published')
    // Chronologie : date de l'événement d'abord (les plus récents en tête), sans date en fin
    .order('project_date', { ascending: false, nullsFirst: false })
    .order('published_at', { ascending: false });

  if (options?.featured) q = q.eq('is_featured', true);
  const limit = options?.per_page ?? options?.limit;
  if (limit) q = q.limit(limit);

  const { data, error } = await q;
  if (error) throw error;
  let raw = (data ?? []) as any[];
  if (options?.category) {
    raw = raw.filter((r) => one<any>(r.category)?.slug === options.category);
  }
  return raw.map(mapProjetBase);
}

export async function getProjetBySlug(slug: string): Promise<Projet> {
  const { data, error } = await supabase
    .from('cms_projets')
    .select(PROJET_DETAIL_SELECT)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error(`Réalisation introuvable: ${slug}`);

  const projet = mapProjetBase(data);
  const r = data as any;
  projet.content = r.content ?? undefined;
  projet.stats = r.stats && typeof r.stats === 'object' ? r.stats : undefined;
  if (r.testimonial_text) {
    projet.testimonial = {
      quote: r.testimonial_text,
      author: r.testimonial_author ?? '',
      role: r.testimonial_role ?? undefined,
    };
  }
  // Galerie : tableau d'UUID de médias -> [{url, alt}] en préservant l'ordre
  const gids: string[] = Array.isArray(r.gallery) ? r.gallery : [];
  if (gids.length) {
    const { data: gm } = await supabase.from('cms_medias').select('id,url,alt_text,width,height').in('id', gids);
    const byId = new Map((gm ?? []).map((x: any) => [x.id, x]));
    projet.gallery = gids
      .map((id) => byId.get(id))
      .filter(Boolean)
      .map((x: any) => ({ url: x.url, alt: x.alt_text || undefined, width: x.width ?? undefined, height: x.height ?? undefined }));
  }
  return projet;
}

// Blog — servi depuis Supabase (cms_blog). Forme identique à l'ancienne API PHP.
const BLOG_SELECT =
  'legacy_id,title,slug,excerpt,content,reading_time,published_at,author_name,views_count,meta_title,meta_description,' +
  'category:cms_categories(name,color,slug),' +
  'media:cms_medias!cms_blog_featured_image_id_fkey(url,alt_text,width,height)';

function one<T>(v: T | T[] | null | undefined): T | undefined {
  return Array.isArray(v) ? v[0] : (v ?? undefined);
}

function mapBlog(r: any): BlogArticle {
  const m = one<any>(r.media);
  const c = one<any>(r.category);
  const image = m ? { url: m.url, alt: m.alt_text || undefined } : undefined;
  return {
    id: r.legacy_id ?? 0,
    title: r.title,
    slug: r.slug,
    excerpt: r.excerpt ?? '',
    content: r.content ?? undefined,
    reading_time: r.reading_time ?? 0,
    published_at: r.published_at ?? '',
    category: c ? { name: c.name, color: c.color } : undefined,
    image,
    featured_image: m
      ? { url: m.url, alt: m.alt_text || undefined, width: m.width ?? undefined, height: m.height ?? undefined }
      : undefined,
    author_name: r.author_name ?? undefined,
    views_count: r.views_count ?? 0,
    meta_title: r.meta_title ?? undefined,
    meta_description: r.meta_description ?? undefined,
  };
}

export async function getBlogArticles(options?: {
  featured?: boolean;
  category?: string;
  limit?: number;
  page?: number;
  per_page?: number;
}): Promise<BlogArticle[]> {
  let q = supabase
    .from('cms_blog')
    .select(BLOG_SELECT)
    .eq('status', 'published')
    // NB : pas de project_date ici (colonne propre à cms_projets) — PostgREST renverrait un 400 et le blog serait vide.
    .order('published_at', { ascending: false });

  if (options?.featured) q = q.eq('is_featured', true);
  const limit = options?.per_page ?? options?.limit;
  if (limit) q = q.limit(limit);

  const { data, error } = await q;
  if (error) throw error;
  let raw = (data ?? []) as any[];
  if (options?.category) {
    raw = raw.filter((r) => one<any>(r.category)?.slug === options.category);
  }
  return raw.map(mapBlog);
}

export async function getBlogArticleBySlug(slug: string, options?: { notrack?: boolean }): Promise<BlogArticle> {
  const { data, error } = await supabase
    .from('cms_blog')
    .select(BLOG_SELECT)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error(`Article introuvable: ${slug}`);
  if (!options?.notrack) {
    // Incrément des vues (fire-and-forget, ne bloque pas le rendu)
    supabase.rpc('cms_blog_increment_views', { p_slug: slug }).then(undefined, () => {});
  }
  return mapBlog(data);
}

// Menus
// Menus (header + footer) — servis depuis Supabase (cms_menus), plus depuis menus.php (OVH).
// Même forme que l'API PHP ; le back-office /vitrine et les inserts SQL sont donc pris en compte.
export async function getMenus(): Promise<MenuData> {
  const { data, error } = await supabase
    .from('cms_menus')
    .select('legacy_id,location,label,url,target,icon,sort_order')
    .eq('is_active', true)
    .order('sort_order')
    .order('legacy_id');
  if (error) throw error;
  const rows = (data ?? []) as any[];
  const at = (location: string): MenuItem[] =>
    rows
      .filter((r) => r.location === location)
      .map((r) => ({ id: r.legacy_id ?? 0, label: r.label, url: r.url, target: r.target ?? '_self', icon: r.icon ?? undefined }));
  return { header: at('header'), footer_services: at('footer_services'), footer_legal: at('footer_legal') };
}

// Navigation (dynamic navbar from CMS)
export interface NavItem {
  label: string;
  url: string;
}

export async function getNavigation(): Promise<NavItem[]> {
  return fetchApi<NavItem[]>('pages.php?nav=1');
}

// Settings
export async function getSettings(group?: string): Promise<Record<string, unknown>> {
  const query = group ? `?group=${group}` : '';
  return fetchApi<Record<string, unknown>>(`settings.php${query}`);
}

// Contact form
export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  subject?: string;
  message: string;
  source?: string;
}

export async function submitContactForm(data: ContactFormData): Promise<void> {
  // Posté vers l'endpoint public du CRM (insert Supabase + notification Brevo).
  const res = await fetch(`/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    cache: 'no-store',
  });
  const json = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
  if (!res.ok || !json?.ok) {
    throw new Error(json?.error || `Contact API ${res.status}`);
  }
}

// ============================================================
// Animations événementielles
// ============================================================
export interface AnimationStep {
  id: number;
  order: number;
  title: string;
  description: string;
  photos: { url: string; alt: string }[];
}

export interface Animation {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  description?: string;
  featured_image?: { url: string; alt: string; width?: number; height?: number } | null;
  image?: { url: string; alt: string } | null;
  steps?: AnimationStep[];
  steps_count?: number;
  seo?: { title: string; description: string };
  is_featured: boolean;
  published_at: string;
  updated_at?: string;
}

// Animations — servies depuis Supabase (cms_animations). Forme identique à l'ancienne API PHP.
const ANIM_SELECT =
  'legacy_id,title,slug,excerpt,description,is_featured,published_at,updated_at,meta_title,meta_description,' +
  'media:cms_medias!cms_animations_featured_image_id_fkey(url,alt_text,width,height),' +
  'steps:cms_animation_steps(id,step_order,title,description,photos)';

function mapAnimation(r: any, withSteps: boolean): Animation {
  const m = one<any>(r.media);
  const image = m ? { url: m.url, alt: m.alt_text || r.title } : null;
  const steps: AnimationStep[] = (r.steps ?? [])
    .slice()
    .sort((a: any, b: any) => (a.step_order ?? 0) - (b.step_order ?? 0))
    .map((s: any) => ({
      id: s.id,
      order: s.step_order,
      title: s.title,
      description: s.description ?? '',
      photos: Array.isArray(s.photos)
        ? s.photos.map((p: any) => ({ url: p.url, alt: p.alt || s.title }))
        : [],
    }));
  return {
    id: r.legacy_id ?? 0,
    title: r.title,
    slug: r.slug,
    excerpt: r.excerpt ?? '',
    description: r.description ?? undefined,
    featured_image: m
      ? { url: m.url, alt: m.alt_text || r.title, width: m.width ?? undefined, height: m.height ?? undefined }
      : null,
    image,
    steps: withSteps ? steps : undefined,
    steps_count: (r.steps ?? []).length,
    seo: { title: r.meta_title || `${r.title} | iDkom`, description: r.meta_description || r.excerpt || '' },
    is_featured: !!r.is_featured,
    published_at: r.published_at ?? '',
    updated_at: r.updated_at ?? undefined,
  };
}

export async function getAnimations(options?: {
  featured?: boolean;
  limit?: number;
  page?: number;
  per_page?: number;
}): Promise<Animation[]> {
  let q = supabase
    .from('cms_animations')
    .select(ANIM_SELECT)
    .eq('status', 'published')
    .order('sort_order', { ascending: true })
    .order('published_at', { ascending: false });

  if (options?.featured) q = q.eq('is_featured', true);
  const limit = options?.per_page ?? options?.limit;
  if (limit) q = q.limit(limit);

  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []).map((r) => mapAnimation(r, false));
}

export async function getAnimationBySlug(slug: string): Promise<Animation> {
  const { data, error } = await supabase
    .from('cms_animations')
    .select(ANIM_SELECT)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error(`Animation introuvable: ${slug}`);
  return mapAnimation(data, true);
}

// ============================================================
// Booking / Rendez-vous
// ============================================================
export interface BookingSettings {
  enabled: boolean;
  hours_start: string;
  hours_end: string;
  duration: number;
  advance_hours: number;
  max_advance_days: number;
  blocked_dates: string[];
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

export interface DateAvailability {
  date: string;
  available: boolean;
  slots_count: number;
}

export interface BookingFormData {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company?: string;
  date: string;
  time: string;
  website?: string;
  subject?: string; // motif (ex. « Démo porte-clés NFC ») → admin_notes côté CRM
}

export interface BookingResult {
  id: number;
  message: string;
  booking: {
    date: string;
    time: string;
    duration: number;
    meeting_link: string;
  };
}

// Rendez-vous — servi par l'endpoint CRM (Supabase + iCal + Brevo).
export async function getBookingSettings(): Promise<BookingSettings> {
  const res = await fetch(`/api/booking?action=settings`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Booking settings indisponibles');
  return res.json();
}

export async function getAvailableDates(month: string): Promise<{ month: string; dates: DateAvailability[] }> {
  const res = await fetch(`/api/booking?action=available_dates&month=${month}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Dates indisponibles');
  return res.json();
}

export async function getAvailableSlots(date: string): Promise<{ date: string; slots: TimeSlot[] }> {
  const res = await fetch(`/api/booking?action=availability&date=${date}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Créneaux indisponibles');
  return res.json();
}

export async function submitBooking(data: BookingFormData): Promise<BookingResult> {
  const res = await fetch(`/api/booking`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    cache: 'no-store',
  });
  const json = (await res.json().catch(() => null)) as (BookingResult & { error?: string }) | null;
  if (!res.ok || !json) throw new Error(json?.error || `Booking API ${res.status}`);
  return json;
}

export async function cancelBooking(token: string): Promise<{ message: string }> {
  const res = await fetch(`/api/booking?action=cancel&token=${encodeURIComponent(token)}`, { cache: 'no-store' });
  const json = (await res.json().catch(() => null)) as { ok?: boolean; message?: string; error?: string } | null;
  if (!res.ok || !json?.ok) throw new Error(json?.error || 'Annulation impossible');
  return { message: json.message || 'Rendez-vous annulé.' };
}

// ============================================================
// Audit / Prospection Salon
// ============================================================
export interface AuditDetail {
  label: string;
  value: string;
  score: number;
  severity: 'good' | 'warning' | 'critical';
  description: string;
  recommendation?: string;
  disabled?: boolean;
}

export interface AuditPublic {
  company_name: string;
  website_url: string;
  salon: {
    name: string | null;
    date: string | null;
    location: string | null;
  };
  score_total: number;
  scores: {
    performance: number;
    seo: number;
    mobile: number;
    security: number;
    accessibility: number;
    google: number;
    content: number;
  };
  results: {
    performance: AuditDetail[];
    seo: AuditDetail[];
    mobile: AuditDetail[];
    security: AuditDetail[];
    accessibility: AuditDetail[];
    google: AuditDetail[];
    content: AuditDetail[];
  };
  technologies: string[];
  screenshot_url: string | null;
  stand_photo_url: string | null;
  stand_simulation_url: string | null;
  manager_notes: string | null;
  ai_summary: string | null;
  commercial: {
    first_name: string;
    last_name: string;
    photo_url: string | null;
    bio: string | null;
  };
  qr_porte_cle_available?: boolean;
  created_at: string;
}

export async function getAuditByToken(token: string): Promise<AuditPublic> {
  return fetchApi<AuditPublic>(`audits.php?action=public&token=${token}`);
}

// ============================================================
// Propositions commerciales B2B
// ============================================================
export interface PropositionSection {
  id: number;
  order: number;
  icon: string | null;
  title: string;
  description: string;
  photos: { url: string; alt: string }[];
  sub_items: { title: string; description: string }[] | null;
}

export interface PropositionOption {
  id: number;
  order: number;
  title: string;
  description: string | null;
  image: { url: string; alt: string } | null;
  price: number | null;
}

export interface PropositionRecapItem {
  label: string;
  amount_label?: string | null;
  amount?: number | null;
}

export interface PropositionTimelineStep {
  title: string;
  description: string;
}

export interface Proposition {
  title: string;
  slug: string;
  proposal_ref: string | null;
  issue_city: string | null;
  issue_date: string | null;
  validity_days: number;
  /** true = propale revendeur (marque blanche) : on masque toute mention iDkom/Brévilliers */
  is_reseller: boolean;
  reseller: {
    company: string;
    contact: string;
    email: string;
    phone: string | null;
    logo: { url: string; alt: string } | null;
    avatar: { url: string; alt: string } | null;
  };
  client: {
    company: string;
    contact: string | null;
    baseline: string | null;
    logo: { url: string; alt: string } | null;
  };
  presentation: string | null;
  intro_message: string | null;
  featured_image: { url: string; alt: string; width?: number; height?: number } | null;
  sections: PropositionSection[];
  options: PropositionOption[];
  exclusions: string[] | null;
  recap: {
    items: PropositionRecapItem[] | null;
    total_ht: number | null;
    reduction_percent: number | null;
    reduction_ht: number | null;
    tva_rate: number;
    total_ttc: number | null;
  };
  timeline: PropositionTimelineStep[] | null;
  sellsy: {
    quote_number: string | null;
    quickpay_url: string | null;
  };
  media: {
    music_url: string | null;
    audio_message_url: string | null;
    video_url: string | null;
  };
  cta: {
    text: string;
    enabled: boolean;
  };
  views_count: number;
}

export async function getPropositionBySlug(
  slug: string,
  code?: string,
  preview?: string,
  options?: { notrack?: boolean }
): Promise<Proposition> {
  const params = new URLSearchParams({ slug });
  if (code) params.set('code', code);
  if (preview) params.set('preview', preview);
  // notrack=1 : used by generateMetadata so the metadata fetch doesn't
  // double-count the visitor's view.
  if (options?.notrack) params.set('notrack', '1');

  // Next.js ISR cache : 5 min de TTL au niveau fetch.
  // Les vues sont incrémentées une fois par revalidation (pas à chaque chargement),
  // ce qui est déjà le comportement de la page avec revalidate=300 côté layout.
  // Invalidable à la demande via `revalidateTag('proposition-<slug>')`.
  return fetchApi<Proposition>(`propositions.php?${params.toString()}`, {
    next: {
      revalidate: 300,
      tags: [`proposition-${slug}`],
    },
  } as RequestInit);
}

export async function trackPropositionEvent(slug: string, event: string): Promise<void> {
  await fetchApi<{ tracked: boolean }>(`propositions.php?slug=${encodeURIComponent(slug)}&action=track`, {
    method: 'POST',
    body: JSON.stringify({ event }),
  });
}

// ============================================================
// Cartes de visite digitales (vCards)
// ============================================================
export interface VCardPartner {
  name: string;
  logo: string | null;
  color_primary: string;
  color_secondary: string;
  agency: string | null;
  welcome_text: string | null;
}

export interface VCardData {
  slug: string;
  first_name: string;
  last_name: string;
  job_title: string | null;
  company: string;
  email: string | null;
  phone: string | null;
  phone_secondary: string | null;
  address: string | null;
  website: string | null;
  linkedin: string | null;
  instagram: string | null;
  facebook: string | null;
  photo: string | null;
  accent_color: string;
  bio: string | null;
  whatsapp?: string | null;
  source?: string;
  partner?: VCardPartner | null;
}

export async function getVCard(slug: string): Promise<VCardData> {
  return fetchApi<VCardData>(`vcards.php?action=get&slug=${encodeURIComponent(slug)}`);
}

// ============================================================
// CITY PAGES (SEO local)
// ============================================================

export interface CityPageConcept {
  name: string;
  description: string;
  icon: string;
  link: string;
}

export interface CityPageVenue {
  name: string;
  description: string;
}

export interface CityPageFaq {
  question: string;
  answer: string;
}

export interface CityPageListItem {
  slug: string;
  city_name: string;
  department: string;
  department_code: string;
  region: string;
  description: string | null;
  updated_at: string;
}

export interface CityPage {
  id: number;
  slug: string;
  city_name: string;
  department: string;
  department_code: string;
  region: string;
  intro_text: string | null;
  concepts: CityPageConcept[] | null;
  venues: CityPageVenue[] | null;
  local_clients: string | null;
  transport_info: string | null;
  faq: CityPageFaq[] | null;
  seo: {
    title: string;
    description: string;
  };
  updated_at: string;
  other_cities: {
    slug: string;
    city_name: string;
    department: string;
    department_code: string;
  }[];
}

// Villes (SEO local) — servi depuis Supabase (cms_city_pages). Forme identique à city-pages.php.
export async function getCityPages(): Promise<CityPageListItem[]> {
  const { data, error } = await supabase
    .from('cms_city_pages')
    .select('slug,city_name,department,department_code,region,meta_description,updated_at')
    .eq('status', 'published')
    .order('sort_order');
  if (error) return [];
  return ((data ?? []) as any[]).map((c) => ({
    slug: c.slug,
    city_name: c.city_name,
    department: c.department ?? '',
    department_code: c.department_code ?? '',
    region: c.region ?? '',
    description: c.meta_description ?? null,
    updated_at: c.updated_at ?? '',
  }));
}

export async function getCityPageBySlug(slug: string): Promise<CityPage> {
  const { data, error } = await supabase
    .from('cms_city_pages')
    .select(
      'legacy_id,slug,city_name,department,department_code,region,intro_text,concepts,venues,local_clients,transport_info,faq,meta_title,meta_description,updated_at'
    )
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error(`Ville introuvable: ${slug}`);
  const r = data as any;

  const { data: others } = await supabase
    .from('cms_city_pages')
    .select('slug,city_name,department,department_code')
    .eq('status', 'published')
    .neq('slug', slug)
    .order('sort_order');

  return {
    id: r.legacy_id ?? 0,
    slug: r.slug,
    city_name: r.city_name,
    department: r.department ?? '',
    department_code: r.department_code ?? '',
    region: r.region ?? '',
    intro_text: r.intro_text ?? null,
    concepts: Array.isArray(r.concepts) ? r.concepts : null,
    venues: Array.isArray(r.venues) ? r.venues : null,
    local_clients: r.local_clients ?? null,
    transport_info: r.transport_info ?? null,
    faq: Array.isArray(r.faq) ? r.faq : null,
    seo: { title: r.meta_title ?? '', description: r.meta_description ?? '' },
    updated_at: r.updated_at ?? '',
    other_cities: ((others ?? []) as any[]).map((o) => ({
      slug: o.slug,
      city_name: o.city_name,
      department: o.department ?? '',
      department_code: o.department_code ?? '',
    })),
  };
}

// ============================================================
// Gravure événementielle
// ============================================================
export interface GravureEvent {
  event_name: string;
  client_name: string;
  logo_url: string | null;
  max_chars_line1: number;
  max_chars_line2: number;
  slots_remaining: number;
}

export interface GravureSubmitResult {
  queue_number: number;
  message: string;
}

export async function getGravureEvent(code: string): Promise<GravureEvent> {
  return fetchApi<GravureEvent>(`gravure.php?action=event&code=${encodeURIComponent(code)}`);
}

export async function submitGravure(data: {
  event_code: string;
  line_1: string;
  line_2: string;
}): Promise<GravureSubmitResult> {
  return fetchApi<GravureSubmitResult>('gravure.php?action=submit', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// ============================================================
// BAT (Bon À Tirer) — pages publiques de validation maquette
// ============================================================
export interface BatVisual {
  id: number;
  sort_order: number;
  url: string;
  mime_type: string;
  is_pdf: boolean;
  is_3d: boolean;
  file_size: number;
  width: number | null;
  height: number | null;
  pages_count: number | null;
  dim_width_mm: number | null;
  dim_height_mm: number | null;
  dim_depth_mm: number | null;
  dim_unit: 'mm' | 'cm';
  title: string | null;
  caption: string | null;
}

export interface BatComment {
  id: number;
  visual_id: number | null;
  parent_id: number | null;
  author_type: 'client' | 'admin';
  author_name: string | null;
  body: string;
  pin_x: number | null;
  pin_y: number | null;
  pin_page: number | null;
  is_resolved: boolean;
  created_at: string;
}

export interface BatSender {
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
}

export interface BatPublic {
  token: string;
  title: string;
  project_ref: string | null;
  client: {
    company: string;
    contact_name: string;
  };
  intro_message: string | null;
  sender: BatSender | null;
  config: {
    require_signature: boolean;
    allow_comments: boolean;
    allow_download: boolean;
  };
  status:
    | 'draft'
    | 'sent'
    | 'viewed'
    | 'commented'
    | 'signed'
    | 'revision_requested'
    | 'expired'
    | 'archived';
  current_version: number;
  expiry_date: string | null;
  sent_at: string | null;
  visuals: BatVisual[];
  comments: BatComment[];
  has_signed: boolean;
  is_preview: boolean;
}

export async function getBatByToken(token: string, preview?: string): Promise<BatPublic> {
  const previewParam = preview ? `&preview=${encodeURIComponent(preview)}` : '';
  return fetchApi<BatPublic>(`bat.php?action=get&token=${encodeURIComponent(token)}${previewParam}`);
}

export async function trackBatEvent(
  token: string,
  type: 'email_opened' | 'visual_zoomed',
  visualId?: number,
): Promise<{ logged: boolean }> {
  return fetchApi<{ logged: boolean }>(
    `bat.php?action=track&token=${encodeURIComponent(token)}`,
    {
      method: 'POST',
      body: JSON.stringify({ type, visual_id: visualId ?? null }),
    },
  );
}

export interface BatSignPayload {
  signer_name: string;
  signer_email: string;
  signer_role?: string | null;
  signature_data: string; // dataURL PNG
  accepted_terms: boolean;
}

export interface BatSignResult {
  signed: boolean;
  signature_id: number;
  signed_at: string;
}

export async function signBat(token: string, payload: BatSignPayload): Promise<BatSignResult> {
  return fetchApi<BatSignResult>(`bat.php?action=sign&token=${encodeURIComponent(token)}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export interface BatCommentInput {
  body: string;
  visual_id?: number | null;
  pin_x?: number | null;
  pin_y?: number | null;
  pin_page?: number | null;
}

export async function submitBatComment(token: string, payload: BatCommentInput): Promise<BatComment> {
  return fetchApi<BatComment>(`bat.php?action=comment&token=${encodeURIComponent(token)}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function requestBatRevision(
  token: string,
  message: string,
): Promise<{ status: string }> {
  return fetchApi<{ status: string }>(
    `bat.php?action=request_revision&token=${encodeURIComponent(token)}`,
    {
      method: 'POST',
      body: JSON.stringify({ message }),
    },
  );
}
