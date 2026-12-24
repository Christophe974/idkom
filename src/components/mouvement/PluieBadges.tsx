'use client';

import { useEffect, useRef } from 'react';
import s from './mouvement.module.css';

const TEINTES = [
  ['#e8442e', '#fff1dc'], ['#4a1942', '#f2a900'], ['#1f7a5c', '#fff1dc'], ['#ff7a59', '#4a1942'], ['#fff1dc', '#e8442e'],
];
// Dessins en cubes, comme sur les écussons.
const DESSINS = [
  ['.XXX', '.X.X', 'XX.X', 'XX.X'], ['X.X.X', 'XXXXX', 'XXXXX'], ['.X.X.', 'XXXXX', 'XXXXX', '.XXX.', '..X..'],
  ['XXX', '..X', '.XX', '...', '.X.'], ['X...', 'XX..', 'XXX.', 'XX..', 'X...'], ['..X..', 'XXXXX', '.XXX.', 'XX.XX'],
];
interface Badge { x: number; y: number; vx: number; vy: number; r: number; a: number; va: number; t: number; d: number }

/**
 * Une averse de badges, comme au bar à goodies : ils tombent, s'empilent, se poussent
 * à la souris ; un clic dans la bande en ajoute un. À poser en premier dans une section.
 */
export default function PluieBadges() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const toile = ref.current;
    const zone = toile?.parentElement;
    const ctx = toile?.getContext('2d');
    if (!toile || !zone || !ctx) return;
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, image = 0, visible = false, lance = false, repos = 0;
    const badges: Badge[] = [];
    const souris = { x: -999, y: -999, vx: 0, vy: 0, quand: 0 };

    const tailler = () => {
      const r = zone.getBoundingClientRect();
      const d = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      toile.width = W * d; toile.height = H * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    const ajouter = (x: number, y: number, vx = 0, vy = 0) => {
      const i = badges.length;
      const base = W < 640 ? 17 : 25;
      badges.push({ x, y, vx, vy, r: base + ((i * 7) % 5) * (W < 640 ? 2 : 3.2), a: (i * 1.7) % 6.28, va: ((i * 13) % 7 - 3) / 60, t: i % TEINTES.length, d: (i * 5) % DESSINS.length });
      if (badges.length > 70) badges.shift();
    };

    const pas = () => {
      for (const b of badges) {
        b.vy += 0.42; b.vx *= 0.995; b.vy *= 0.998;
        const dx = b.x - souris.x, dy = b.y - souris.y, dist = Math.hypot(dx, dy), portee = b.r + 34;
        if (dist < portee && dist > 0.1) {
          const f = (portee - dist) / portee;
          b.vx += (dx / dist) * f * 3 + souris.vx * 0.05;
          b.vy += (dy / dist) * f * 3 + souris.vy * 0.05;
        }
        const v = Math.hypot(b.vx, b.vy);
        if (v > 22) { b.vx *= 22 / v; b.vy *= 22 / v; }
        b.x += b.vx; b.y += b.vy; b.a += b.va;
      }
      for (let tour = 0; tour < 4; tour++) {
        for (let i = 0; i < badges.length; i++) {
          const a = badges[i];
          for (let j = i + 1; j < badges.length; j++) {
            const b = badges[j];
            const dx = b.x - a.x, dy = b.y - a.y, min = a.r + b.r;
            if (Math.abs(dx) > min || Math.abs(dy) > min) continue;
            const d = Math.hypot(dx, dy) || 0.01;
            if (d >= min) continue;
            const nx = dx / d, ny = dy / d, p = (min - d) / 2;
            a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p;
            const vr = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (vr < 0) {
              const k = -vr * 0.62;
              a.vx -= nx * k; a.vy -= ny * k; b.vx += nx * k; b.vy += ny * k;
            }
          }
          if (a.x < a.r) { a.x = a.r; a.vx = Math.abs(a.vx) * 0.4; }
          if (a.x > W - a.r) { a.x = W - a.r; a.vx = -Math.abs(a.vx) * 0.4; }
          if (a.y > H - a.r) {
            a.y = H - a.r;
            if (a.vy > 0) a.vy *= -0.32;
            if (Math.abs(a.vy) < 0.9) a.vy = 0;
            a.vx *= 0.97;
            a.va = a.vx / a.r;
          }
        }
      }
    };

    const dessiner = () => {
      ctx.clearRect(0, 0, W, H);
      for (const b of badges) {
        const [fond, encre] = TEINTES[b.t];
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.a);
        ctx.fillStyle = fond;
        ctx.beginPath(); ctx.arc(0, 0, b.r, 0, 6.2832); ctx.fill();
        ctx.strokeStyle = encre; ctx.globalAlpha = 0.35; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, 0, b.r - 4, 0, 6.2832); ctx.stroke();
        ctx.globalAlpha = 1; ctx.fillStyle = encre;
        const g = DESSINS[b.d], c = (b.r * 1.02) / Math.max(g.length, g[0].length);
        g.forEach((ligne, y) => [...ligne].forEach((k, x) => {
          if (k !== 'X') return;
          ctx.beginPath();
          ctx.roundRect((x - g[0].length / 2) * c + 0.4, (y - g.length / 2) * c + 0.4, c - 0.9, c - 0.9, c * 0.28);
          ctx.fill();
        }));
        ctx.restore();
      }
    };

    let avant = 0, reste = 0;
    const boucle = (t: number) => {
      image = 0;
      reste = Math.min(50, reste + (avant ? t - avant : 16)); avant = t;
      while (reste >= 16) { pas(); reste -= 16; souris.vx *= 0.8; souris.vy *= 0.8; }
      dessiner();
      const bouge = badges.some((b) => Math.abs(b.vx) + Math.abs(b.vy) > 0.75);
      repos = bouge ? 0 : repos + 1;
      if (visible && repos < 40) image = requestAnimationFrame(boucle);
      else avant = 0;
    };
    const reveiller = () => { repos = 0; if (visible && !image && !calme) image = requestAnimationFrame(boucle); };

    const demarrer = () => {
      lance = true;
      const n = Math.min(34, Math.max(13, Math.round(W / 40)));
      for (let i = 0; i < n; i++) ajouter(((i * 0.618) % 1) * (W - 80) + 40, calme ? H - 30 : -40 - i * 46, ((i * 31) % 9 - 4) / 3, 0);
      if (calme) { for (let i = 0; i < 400; i++) pas(); dessiner(); }
    };

    const obs = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !lance && e.intersectionRatio > 0.25) demarrer();
      reveiller();
    }, { threshold: [0, 0.3] });
    const bouge = (e: PointerEvent) => {
      const r = zone.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (souris.x > -900) { souris.vx = x - souris.x; souris.vy = y - souris.y; }
      souris.x = x; souris.y = y;
      reveiller();
    };
    const sort = () => { souris.x = souris.y = -999; };
    const clic = (e: MouseEvent) => {
      if ((e.target as Element).closest('a, button')) return;
      const r = zone.getBoundingClientRect();
      ajouter(e.clientX - r.left, e.clientY - r.top, (badges.length % 5) - 2, -9);
      if (calme) { for (let i = 0; i < 200; i++) pas(); dessiner(); }
      reveiller();
    };
    const taille = new ResizeObserver(() => { tailler(); if (calme) dessiner(); reveiller(); });

    tailler();
    taille.observe(zone);
    obs.observe(zone);
    zone.addEventListener('pointermove', bouge);
    zone.addEventListener('pointerleave', sort);
    zone.addEventListener('click', clic);
    return () => {
      cancelAnimationFrame(image);
      taille.disconnect(); obs.disconnect();
      zone.removeEventListener('pointermove', bouge);
      zone.removeEventListener('pointerleave', sort);
      zone.removeEventListener('click', clic);
    };
  }, []);

  return <canvas ref={ref} data-badges className={s.badges} aria-hidden="true" />;
}
