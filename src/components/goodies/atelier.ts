'use client';

import { useSyncExternalStore } from 'react';

// L'essai du bar à goodies : la photo, le logo et le nom de la soirée du visiteur, partagés
// par les trois démonstrations de la page. Tout reste dans son navigateur, rien n'est envoyé.
// Le principe vient du rayon « Avec ta photo » de Lama en Pyjama (moteur/photo.ts).

/** Tout est rapporté au diamètre du rond (= 1). x et y décalent le centre de la photo, zoom 1 = elle remplit juste le rond. */
export interface Cadrage { x: number; y: number; zoom: number }
export interface Photo { url: string; w: number; h: number; c: Cadrage }
export interface Atelier { photo: Photo | null; logo: string | null; titre: string; date: string; couleur: string }

export type Objet = 'magnet' | 'decapsuleur-porte-cles' | 'decapsuleur-magnet' | 'miroir' | 'sous-verre';

export const ZOOM_MAX = 4;
/** Le bandeau de la soirée commence ici, comme sur nos vrais cadres : la photo n'a pas à couvrir plus bas. */
export const BANDEAU = 0.715;

const DEPART: Atelier = { photo: null, logo: null, titre: 'Soirée d’été', date: '12 juin 2027', couleur: '#e8442e' };

const exemple = (nom: string, c: Cadrage): Photo => ({ url: `/images/goodies/exemple-${nom}.webp`, w: 900, h: 900, c });
export const EXEMPLES: Record<Objet, Photo> = {
  magnet: exemple('collegues', { x: 0, y: -0.23, zoom: 1.35 }),
  'decapsuleur-porte-cles': exemple('cowboy', { x: 0.01, y: -0.19, zoom: 1.4 }),
  'decapsuleur-magnet': exemple('grimace', { x: -0.07, y: -0.1, zoom: 1.4 }),
  miroir: exemple('lunettes', { x: -0.03, y: -0.12, zoom: 1.4 }),
  'sous-verre': exemple('couple', { x: -0.03, y: -0.22, zoom: 1.55 }),
};

let etat = DEPART;
const lecteurs = new Set<() => void>();
const abonner = (f: () => void) => { lecteurs.add(f); return () => { lecteurs.delete(f); }; };
export const actuel = () => etat;
export const useAtelier = () => useSyncExternalStore(abonner, actuel, () => DEPART);
export function regler(m: Partial<Atelier>) { etat = { ...etat, ...m }; lecteurs.forEach((f) => f()); }

/** Taille de la photo dans le rond. */
export function taille({ w, h, c }: Photo) { const k = c.zoom / Math.min(w, h); return { l: w * k, h: h * k }; }

/** La photo couvre toujours la partie visible du rond, au-dessus du bandeau. */
function borner(p: Photo, c: Cadrage): Cadrage {
  const zoom = Math.min(ZOOM_MAX, Math.max(1, c.zoom || 1));
  const t = taille({ ...p, c: { ...c, zoom } });
  const mx = (t.l - 1) / 2;
  return {
    zoom,
    x: Math.max(-mx, Math.min(mx, c.x)),
    y: Math.max(BANDEAU + 0.015 - 0.5 - t.h / 2, Math.min(t.h / 2 - 0.5, c.y)),
  };
}
export function cadrer(c: Cadrage) { if (etat.photo) regler({ photo: { ...etat.photo, c: borner(etat.photo, c) } }); }
export function zoomer(zoom: number) {
  const c = etat.photo?.c;
  if (!c) return;
  const r = Math.min(ZOOM_MAX, Math.max(1, zoom)) / c.zoom;
  cadrer({ zoom: c.zoom * r, x: c.x * r, y: c.y * r });
}

const charger = (url: string) => new Promise<HTMLImageElement>((ok, non) => {
  const i = new Image();
  i.onload = () => ok(i); i.onerror = () => non(new Error('illisible')); i.src = url;
});
const liberer = (url?: string | null) => { if (url?.startsWith('blob:')) URL.revokeObjectURL(url); };

/** Renvoie un message si la photo ne convient pas. Les grandes sont réduites, l'écran n'en demande pas plus. */
export async function prendrePhoto(f: File): Promise<string> {
  const source = URL.createObjectURL(f);
  try {
    const i = await charger(source);
    const petit = Math.min(i.naturalWidth, i.naturalHeight);
    if (petit < 200) return 'Cette photo est trop petite, elle serait floue. Prenez plutôt l’originale.';
    const k = Math.min(1, 1200 / petit), w = Math.round(i.naturalWidth * k), h = Math.round(i.naturalHeight * k);
    const toile = document.createElement('canvas');
    toile.width = w; toile.height = h;
    const ctx = toile.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(i, 0, 0, w, h);
    const blob = await new Promise<Blob | null>((ok) => toile.toBlob(ok, 'image/jpeg', 0.9));
    if (!blob) return 'Cette photo est trop grande pour votre navigateur. Essayez une version plus légère.';
    liberer(etat.photo?.url);
    const photo: Photo = { url: URL.createObjectURL(blob), w, h, c: { x: 0, y: 0, zoom: 1 } };
    regler({ photo: { ...photo, c: borner(photo, { x: 0, y: -0.1, zoom: 1.05 }) } });
    return '';
  } catch {
    return 'Ce fichier ne s’ouvre pas. Une photo en JPG ou en PNG, et c’est réglé.';
  } finally {
    URL.revokeObjectURL(source);
  }
}
export async function prendreLogo(f: File): Promise<string> {
  const url = URL.createObjectURL(f);
  try {
    await charger(url);
    liberer(etat.logo);
    regler({ logo: url, couleur: '#ffffff' }); // la plupart des logos se lisent mieux sur du blanc
    return '';
  } catch {
    URL.revokeObjectURL(url);
    return 'Ce logo ne s’ouvre pas. Essayez en PNG, en JPG ou en SVG.';
  }
}
export function retirer() { liberer(etat.photo?.url); liberer(etat.logo); regler({ photo: null, logo: null, couleur: DEPART.couleur }); }

/** Encre lisible sur la couleur choisie. */
export function encreSur(couleur: string) {
  const v = [1, 3, 5].map((i) => {
    const c = parseInt(couleur.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  return lum > 0.3 ? '#1f0a1b' : '#ffffff';
}
