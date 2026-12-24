'use client';

import { useEffect, useRef, useState } from 'react';
import s from './home.module.css';

export const PIECES = [
  { nom: 'i', teinte: '#e8442e', trace: 'M0.5 28A5.5 5.5 0 0 1 11.5 28L11.5 50A5.5 5.5 0 0 1 0.5 50Z' },
  { nom: 'point', teinte: '#f2a900', trace: 'M4.802 -0.389L10.671 0.859A3.5 3.5 0 0 1 13.367 5.01L12.119 10.879A3.5 3.5 0 0 1 7.968 13.575L2.099 12.327A3.5 3.5 0 0 1 -0.597 8.176L0.651 2.307A3.5 3.5 0 0 1 4.802 -0.389Z' },
  { nom: 'd', teinte: '#4a1942', trace: 'M43.341 5.742A5.5 5.5 0 0 1 54.326 5.167L56.629 49.106A5.5 5.5 0 0 1 51.424 54.887L29.454 56.038A5.5 5.5 0 0 1 23.674 50.833L22.523 28.864A5.5 5.5 0 0 1 27.727 23.083L44.205 22.22ZM35.293 33.702A1.5 1.5 0 0 0 33.874 35.278L34.293 43.267A1.5 1.5 0 0 0 35.869 44.687L43.858 44.268A1.5 1.5 0 0 0 45.278 42.692L44.859 34.703A1.5 1.5 0 0 0 43.282 33.283Z' },
  { nom: 'k', teinte: '#f2a900', trace: 'M66.5 6A5.5 5.5 0 0 1 77.5 6L77.5 29.486L91.17 21.284A5.5 5.5 0 0 1 96.83 30.716L84.69 38L96.83 45.284A5.5 5.5 0 0 1 91.17 54.716L77.5 46.514L77.5 50A5.5 5.5 0 0 1 66.5 50Z' },
  { nom: 'o', teinte: '#ff7a59', trace: 'M117.178 21.773L139.124 23.308A5.5 5.5 0 0 1 144.227 29.178L142.692 51.124A5.5 5.5 0 0 1 136.822 56.227L114.876 54.692A5.5 5.5 0 0 1 109.773 48.822L111.308 26.876A5.5 5.5 0 0 1 117.178 21.773ZM123.393 33.234A1.5 1.5 0 0 0 121.792 34.626L121.234 42.607A1.5 1.5 0 0 0 122.626 44.208L130.607 44.766A1.5 1.5 0 0 0 132.208 43.374L132.766 35.393A1.5 1.5 0 0 0 131.374 33.792Z' },
  { nom: 'm', teinte: '#1f7a5c', trace: 'M154.5 28A5.5 5.5 0 0 1 160 22.5L200 22.5A5.5 5.5 0 0 1 205.5 28L205.5 50A5.5 5.5 0 0 1 194.5 50L194.5 33.5L185.5 33.5L185.5 50A5.5 5.5 0 0 1 174.5 50L174.5 33.5L165.5 33.5L165.5 50A5.5 5.5 0 0 1 154.5 50Z' },
];

const VB = 207.5;

/**
 * Le logo en grand, posé pièce par pièce : les lettres d'abord, le point du « i » en dernier.
 * Rendu en place côté serveur. À la souris, les pièces s'écartent au passage et se laissent
 * attraper : lâchées, elles reviennent à leur place comme sur un ressort. Un clic rejoue la pose.
 */
export default function LogoGeant() {
  const [partie, setPartie] = useState(0);
  const svg = useRef<SVGSVGElement>(null);
  const glisse = useRef(false);

  useEffect(() => {
    // On attend que la page défile vraiment ses images : un onglet en arrière-plan
    // resterait sinon figé sur la première pose.
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setPartie(1)));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const el = svg.current;
    if (!el || !partie || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const pieces = [...el.querySelectorAll('path')].map((n) => {
      const b = n.getBBox();
      return { n, cx: b.x + b.width / 2, cy: b.y + b.height / 2, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 };
    });
    let image = 0, tenue = -1, px = 0, py = 0, x0 = 0, y0 = 0, dedans = false;
    const echelle = () => VB / el.getBoundingClientRect().width;

    const boucle = () => {
      image = 0;
      let bouge = false;
      pieces.forEach((p, i) => {
        let bx = 0, by = 0;
        if (i === tenue) { bx = px - x0; by = py - y0; }
        else if (dedans) {
          const dx = p.cx + p.x - px, dy = p.cy + p.y - py, d = Math.hypot(dx, dy) || 1, portee = tenue >= 0 ? 34 : 24;
          if (d < portee) { const f = ((portee - d) / portee) * 9; bx = (dx / d) * f; by = (dy / d) * f; }
        }
        const raide = i === tenue ? 0.35 : 0.085, frein = i === tenue ? 0.6 : 0.86;
        p.vx = (p.vx + (bx - p.x) * raide) * frein;
        p.vy = (p.vy + (by - p.y) * raide) * frein;
        p.vr = (p.vr + (p.vx * 2.2 - p.r) * 0.1) * 0.86;
        p.x += p.vx; p.y += p.vy; p.r += p.vr;
        if (Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.vr) + Math.abs(bx - p.x) + Math.abs(by - p.y) > 0.03) bouge = true;
        else { p.x = bx; p.y = by; p.r = 0; }
        p.n.style.translate = `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`;
        p.n.style.rotate = `${p.r.toFixed(2)}deg`;
      });
      if (bouge) image = requestAnimationFrame(boucle);
    };
    const go = () => { image ||= requestAnimationFrame(boucle); };
    const viser = (e: PointerEvent) => {
      const r = el.getBoundingClientRect(), k = echelle();
      px = (e.clientX - r.left) * k - 1; py = (e.clientY - r.top) * k - 1;
    };
    const bouger = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && tenue < 0) return;
      viser(e); dedans = true;
      if (tenue >= 0 && Math.hypot(px - x0, py - y0) > 2) glisse.current = true;
      go();
    };
    const prendre = (e: PointerEvent) => {
      glisse.current = false;
      if (e.pointerType !== 'mouse' || e.button) return;
      tenue = pieces.findIndex((p) => p.n === e.target);
      if (tenue < 0) return;
      viser(e); x0 = px; y0 = py;
      e.preventDefault();
    };
    const lacher = () => { if (tenue >= 0) { tenue = -1; go(); } };
    const sortir = () => { if (tenue < 0) { dedans = false; go(); } };

    el.addEventListener('pointerdown', prendre);
    el.addEventListener('pointerleave', sortir);
    window.addEventListener('pointermove', bouger);
    window.addEventListener('pointerup', lacher);
    return () => {
      cancelAnimationFrame(image);
      el.removeEventListener('pointerdown', prendre);
      el.removeEventListener('pointerleave', sortir);
      window.removeEventListener('pointermove', bouger);
      window.removeEventListener('pointerup', lacher);
    };
  }, [partie]);

  return (
    <button
      type="button"
      className={s.logoBouton}
      onClick={() => { if (!glisse.current) setPartie((p) => p + 1); glisse.current = false; }}
      aria-label="iDkom : rejouer la pose du logo"
    >
      <svg ref={svg} key={partie} viewBox="-1 -1 207.5 56.6" className={`${s.logo} ${partie ? s.logoPose : ''}`} aria-hidden="true">
        {PIECES.map((p) => (
          <path key={p.nom} className={s[p.nom]} fill={p.teinte} d={p.trace} />
        ))}
      </svg>
    </button>
  );
}
