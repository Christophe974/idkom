'use client';

import { useEffect, useRef } from 'react';

// Tubes de lumière animés, dessinés dans un canvas : 12 tubes de 8 segments, comme les vrais.
// Sert à trois choses sur la page show de lumière :
//  - poser des tubes vivants par-dessus les captures de la télécommande (`tubes` = leur place
//    exacte dans l'image, en pixels de l'image) ;
//  - montrer chaque moment du show en miniature (`tubes` omis : 12 tubes répartis sur la largeur) ;
//  - toutes les instances lisent la même horloge : le téléphone et le Mac affichent la même chose.

type RVB = [number, number, number];
export type Tube = { x: number; y: number; w: number; h: number };
export type Effet =
  | 'cycle' | 'arcenciel' | 'chenillard' | 'remplissage' | 'flash' | 'respiration' | 'tour'
  | 'coeur' | 'montee' | 'comete' | 'rebours' | 'revelation' | 'fete';

const SEG = 8;
const NOIR: RVB = [0, 0, 0], BLANC: RVB = [1, 1, 1], ROSE: RVB = [1, 0.18, 0.33], VIOLET: RVB = [0.55, 0.2, 0.92], CYAN: RVB = [0, 0.83, 1];
const AMBRE: RVB = [1, 0.55, 0.08], ORANGE: RVB = [1, 0.47, 0], BLEU: RVB = [0, 0.63, 0.91], CHAUD: RVB = [1, 0.86, 0.66];
const borne = (x: number) => Math.max(0, Math.min(1, x));
const k = (c: RVB, f: number): RVB => [c[0] * borne(f), c[1] * borne(f), c[2] * borne(f)];
const mix = (a: RVB, b: RVB, f: number): RVB => { const u = borne(f); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; };
const doux = (u: number) => { const x = borne(u); return x * x * (3 - 2 * x); };
const point = (seg: number, pos: number, largeur = 1.3) => Math.max(0, 1 - Math.abs(seg - pos) / largeur);
const hasard = (a: number, b: number, c: number) => { const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return x - Math.floor(x); };
const teinte = (h: number): RVB => { const f = (n: number) => { const q = (n + h / 30) % 12; return 0.5 - 0.5 * Math.max(-1, Math.min(q - 3, 9 - q, 1)); }; return [f(0), f(8), f(4)]; };
const palette = (u: number): RVB => { const x = (((u % 1) + 1) % 1) * 3; return x < 1 ? mix(ROSE, VIOLET, x) : x < 2 ? mix(VIOLET, CYAN, x - 1) : mix(CYAN, ROSE, x - 2); };
const allerRetour = (x: number, max: number) => { const m = ((x % (2 * max)) + 2 * max) % (2 * max); return m < max ? m : 2 * max - m; };

// Chaque effet : durée de sa boucle (s) et couleur du segment `seg` (0 en bas) du tube `t` à l'instant `s`.
const EFFETS: Record<Exclude<Effet, 'cycle'>, { duree: number; nom: string; rendu: (t: number, seg: number, s: number, n: number) => RVB }> = {
  arcenciel: { duree: 6, nom: 'Arc-en-ciel', rendu: (t, seg, s) => teinte((((t * 30 + seg * 9 - s * 90) % 360) + 360) % 360) },
  chenillard: { duree: 4, nom: 'Chenillard', rendu: (t, seg, s) => {
    const pos = allerRetour(s * 9 + t * 2.5, SEG - 1);
    return k(mix(CYAN, BLANC, point(seg, pos, 0.7) * 0.7), 0.06 + point(seg, pos, 1.7));
  } },
  remplissage: { duree: 5, nom: 'Remplissage', rendu: (t, seg, s, n) => {
    const plein = s < 3.4 ? (s / 3.4) * n * 1.05 : n * 1.05 * (1 - (s - 3.4) / 1.6);   // les tubes s'allument un par un, puis se vident
    const h = borne(plein - t) * SEG;
    return seg < Math.floor(h) ? BLEU : seg < h ? mix(BLEU, BLANC, 0.8) : k(BLEU, 0.05);
  } },
  flash: { duree: 2.4, nom: 'Flash', rendu: (_t, _seg, s) => (s % 0.8 < 0.32 && Math.floor(s * 14) % 2 === 0 ? BLANC : k(BLANC, 0.04)) },
  respiration: { duree: 4, nom: 'Respiration', rendu: (t, _seg, s) => k(ORANGE, 0.08 + 0.92 * (0.5 - 0.5 * Math.cos((s / 4) * 2 * Math.PI * 2 - t * 0.12)) ** 1.6) },
  tour: { duree: 4, nom: 'Tour de salle', rendu: (t, _seg, s, n) => {
    const d = (((s * n * 0.75 - t) % n) + n) % n;
    return mix(k(ROSE, 0.04 + Math.exp(-d / 1.6)), BLANC, d < 0.6 ? 0.85 : 0);
  } },
  coeur: { duree: 4.2, nom: 'Le cœur', rendu: (t, seg, s, n) => {
    const e = Math.min(t, n - t), u = (((s - e * 0.04) % 1.05) + 1.05) % 1.05;
    const coup = Math.max(Math.exp(-u * 7), Math.exp(-Math.abs(u - 0.25) * 12) * 0.55);
    return k(ROSE, (0.04 + 0.9 * coup) * (0.3 + 0.7 * point(seg, 2.5, 5)));
  } },
  montee: { duree: 5, nom: 'La montée', rendu: (t, seg, s) => {
    const p = Math.min(1, s / 3.6), fin = 1 - doux((s - 4.4) / 0.6);
    const h = doux(p * 1.08) * (SEG + 0.6) + 0.3 * Math.sin(s * 2.4 + t * 0.9);
    if (seg > h) return k(VIOLET, 0.03);
    return k(mix(k(mix(CYAN, VIOLET, seg / (SEG - 1)), 0.35 + 0.65 * p), BLANC, seg > h - 1 ? 0.75 : 0), fin);
  } },
  comete: { duree: 5, nom: 'Le tour de piste', rendu: (t, _seg, s, n) => {
    const pos = 5 * s + 1.4 * s * s, d = (((pos - t) % n) + n) % n;
    return mix(k(mix(ROSE, CYAN, 0.5 + 0.5 * Math.sin(s * 1.3)), 0.03 + 0.97 * Math.exp(-d / 1.7)), BLANC, d < 0.6 ? 0.9 : 0);
  } },
  rebours: { duree: 6, nom: 'Le compte à rebours', rendu: (_t, seg, s) => {
    if (s > 5.3) return NOIR;
    if (s > 4.6) return Math.floor(s * 16) % 2 ? NOIR : BLANC;
    const p = s / 4.6, reste = (1 - p) * SEG;
    const c = p < 0.45 ? mix(CYAN, AMBRE, p / 0.45) : mix(AMBRE, ROSE, (p - 0.45) / 0.4);
    const clignote = s > 2.6 ? (Math.sin(s * (6 + (s - 2.6) * 9)) > 0 ? 1 : 0.25) : 1;
    return seg < Math.floor(reste) ? k(c, clignote) : seg < reste ? mix(c, BLANC, 0.7) : NOIR;
  } },
  revelation: { duree: 7, nom: 'La révélation', rendu: (t, seg, s0, n) => {
    const s = s0 - 1;                                                   // une seconde de noir avant les éclairs
    if (s < 0) return NOIR;
    if (s < 0.6) return Math.floor(s * 16) % 2 ? NOIR : BLANC;
    if (s < 1.6) return Math.abs(seg - 3.5) <= ((s - 0.6) / 1.0) * 4.5 ? BLANC : NOIR;
    const vague = Math.max(0, Math.sin(s * 1.4 - (2 * Math.PI * t) / n - seg * 0.2)) ** 4;
    return k(mix(BLANC, CHAUD, vague * 0.7), 1 - doux((s - 5.3) / 0.7));
  } },
  fete: { duree: 6, nom: 'La fête', rendu: (t, seg, s, n) => {
    const pulse = 0.55 + 0.45 * Math.exp(-((s * 2) % 1) * 3.5);
    return k(mix(palette(t / n + seg * 0.035 - s * 0.25), BLANC, hasard(t, seg, Math.floor(s * 12)) > 0.94 ? 1 : 0), pulse);
  } },
};
const CYCLE: Exclude<Effet, 'cycle'>[] = ['arcenciel', 'chenillard', 'remplissage', 'flash', 'respiration', 'tour'];
const DUREE_CYCLE = CYCLE.reduce((d, e) => d + EFFETS[e].duree, 0);

function effetA(effet: Effet, temps: number) {
  if (effet !== 'cycle') return { e: EFFETS[effet], s: temps % EFFETS[effet].duree };
  let s = temps % DUREE_CYCLE;
  for (const id of CYCLE) { if (s < EFFETS[id].duree) return { e: EFFETS[id], s }; s -= EFFETS[id].duree; }
  return { e: EFFETS.arcenciel, s: 0 };
}

type Props = {
  /** taille du dessin, en pixels de l'image recouverte (ou taille libre pour une miniature) */
  width: number;
  height: number;
  effet?: Effet;
  /** place de chaque tube ; sinon 12 tubes répartis sur la largeur */
  tubes?: Tube[];
  /** « carres » : segments arrondis séparés (appli Mac) · « capsule » : tube plein aux bouts ronds */
  forme?: 'carres' | 'capsule';
  ecart?: number;
  /** couleur peinte derrière les tubes pour masquer ceux de la capture */
  fond?: string;
  /** rien n'est dessiné sous cette ordonnée (barre du bas de la capture téléphone) */
  couperSous?: number;
  /** nom de l'effet en cours, réécrit par-dessus celui de la capture */
  libelle?: { x: number; y: number; w: number; h: number; base: number; taille: number; fond: string };
  halo?: number;
  className?: string;
};

export default function TubesCanvas({ width, height, effet = 'cycle', tubes, forme = 'capsule', ecart = 3, fond, couperSous, libelle, halo = 10, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const liste: Tube[] = tubes ?? Array.from({ length: 12 }, (_, i) => {
      const pas = width / 12, w = Math.min(pas * 0.34, height * 0.16);
      return { x: pas * (i + 0.5) - w / 2, y: halo, w, h: height - 2 * halo };
    });
    const n = liste.length;
    const css = (c: RVB) => `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})`;

    function dessiner(temps: number) {
      if (!ctx) return;
      const { e, s } = effetA(effet, temps);
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      if (couperSous) { ctx.beginPath(); ctx.rect(0, 0, width, couperSous); ctx.clip(); }
      liste.forEach((tb, t) => {
        const hs = (tb.h - ecart * (SEG - 1)) / SEG;
        ctx.save();
        if (forme === 'capsule') {
          ctx.beginPath(); ctx.roundRect(tb.x, tb.y, tb.w, tb.h, tb.w / 2);
          ctx.fillStyle = fond ?? '#050506'; ctx.fill(); ctx.clip();
        } else if (fond) { ctx.fillStyle = fond; ctx.fillRect(tb.x - 3, tb.y - 3, tb.w + 6, tb.h + 6); }
        for (let seg = 0; seg < SEG; seg++) {
          const c = e.rendu(t, seg, s, n), y = tb.y + tb.h - (seg + 1) * hs - seg * ecart, fort = Math.max(c[0], c[1], c[2]);
          ctx.fillStyle = css(forme === 'carres' ? [c[0] * 0.97 + 0.03, c[1] * 0.97 + 0.03, c[2] * 0.97 + 0.04] : c);
          ctx.shadowColor = css(c); ctx.shadowBlur = forme === 'carres' ? halo * fort : 0;
          ctx.beginPath(); ctx.roundRect(tb.x, y, tb.w, hs, forme === 'carres' ? Math.min(6, tb.w / 4) : 0); ctx.fill();
        }
        ctx.restore();
        if (forme === 'capsule') {   // le halo du tube entier, autour de la capsule
          let R = 0, G = 0, B = 0; for (let seg = 0; seg < SEG; seg++) { const c = e.rendu(t, seg, s, n); R += c[0]; G += c[1]; B += c[2]; }
          const fort = Math.max(R, G, B) / SEG;
          if (fort > 0.04) {
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(0.6, fort * 0.6);
            ctx.shadowColor = css([R / SEG, G / SEG, B / SEG]); ctx.shadowBlur = halo * 1.6; ctx.fillStyle = css([R / SEG, G / SEG, B / SEG]);
            ctx.beginPath(); ctx.roundRect(tb.x + tb.w * 0.3, tb.y + tb.w, tb.w * 0.4, tb.h - 2 * tb.w, tb.w / 4); ctx.fill(); ctx.restore();
          }
        }
      });
      ctx.restore();
      if (libelle) {
        ctx.fillStyle = libelle.fond; ctx.fillRect(libelle.x, libelle.y, libelle.w, libelle.h);
        ctx.fillStyle = '#eef1f6'; ctx.font = `600 ${libelle.taille}px -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif`;
        ctx.textBaseline = 'alphabetic'; ctx.fillText(e.nom, libelle.x + 6, libelle.base);
      }
    }

    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calme) { dessiner(effet === 'cycle' ? 1 : EFFETS[effet].duree * 0.45); return; }
    let visible = false, image = 0, dernier = 0;
    const boucle = (maintenant: number) => {
      image = requestAnimationFrame(boucle);
      if (!visible || document.hidden || maintenant - dernier < 30) return;   // ~30 images par seconde, comme les tubes
      dernier = maintenant;
      dessiner(performance.now() / 1000);                                      // horloge commune à tous les canvas de la page
    };
    const io = new IntersectionObserver(([entree]) => { visible = entree.isIntersecting; }, { rootMargin: '80px' });
    io.observe(canvas);
    image = requestAnimationFrame(boucle);
    return () => { cancelAnimationFrame(image); io.disconnect(); };
  }, [width, height, effet, tubes, forme, ecart, fond, couperSous, libelle, halo]);

  return <canvas ref={ref} width={width} height={height} className={className} aria-hidden="true" />;
}
