/** Habillage et petites règles partagés par les formulaires publics (contact, rendez-vous). */
export const CHAMP =
  'w-full scroll-mt-40 rounded-xl border-2 border-trait bg-white px-4 py-3 text-base text-encre placeholder-encre-3 transition-colors focus:border-aubergine focus:outline-none';
export const LIBELLE = 'mb-1.5 block font-semibold text-encre';

/** « jean-pierre » → « Jean-Pierre » */
export const enPrenom = (v: string) => v.trim().toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_, a, l) => a + l.toUpperCase());

/** « 2026-12-28 » → « lundi 28 décembre » */
export function dateEnLettres(date: string, options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('fr-FR', options).replace(/\b1 (?=\p{L})/u, '1er ');
}
export const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
