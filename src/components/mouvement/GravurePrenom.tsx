'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';

const W = 900, H = 430;
// La planche : un rectangle arrondi, percé pour la cordelette.
const PLANCHE = { x: 60, y: 96, l: 780, h: 278, r: 54 };

function dessinerBois(ctx: CanvasRenderingContext2D) {
  const { x, y, l, h, r } = PLANCHE;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y + 9, l, h, r); ctx.fillStyle = '#a8703f'; ctx.fill();
  ctx.beginPath(); ctx.roundRect(x, y, l, h, r); ctx.fillStyle = '#e2b27c'; ctx.fill(); ctx.clip();
  for (let i = 0; i < 46; i++) {
    const yy = y + (i / 46) * h;
    ctx.strokeStyle = i % 5 ? 'rgba(150,92,46,0.16)' : 'rgba(150,92,46,0.32)';
    ctx.lineWidth = 1 + ((i * 7) % 4) * 0.7;
    ctx.beginPath();
    for (let xx = x; xx <= x + l; xx += 20) {
      const o = Math.sin(xx / 130 + i * 0.35) * 7 + Math.sin(xx / 47 + i) * 1.6;
      if (xx === x) ctx.moveTo(xx, yy + o); else ctx.lineTo(xx, yy + o);
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(x + 48, y + h / 2, 17, 0, 6.2832); ctx.fillStyle = '#4a1942'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#a8703f'; ctx.stroke();
}

/** Le dessin à graver, en noir sur transparent. */
function preparer(prenom: string) {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const { x, y, l, h, r } = PLANCHE;
  g.fillStyle = g.strokeStyle = '#43200d';
  g.lineWidth = 5;
  g.beginPath(); g.roundRect(x + 88, y + 24, l - 116, h - 48, r - 24); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  let taille = 150;
  do { g.font = `800 ${taille}px Gabarito, Figtree, sans-serif`; taille -= 4; } while (g.measureText(prenom).width > l - 190 && taille > 30);
  g.fillText(prenom, x + l / 2 + 30, y + h / 2 - 8);
  g.font = '600 21px Figtree, sans-serif';
  g.fillText('gravé à Brevilliers', x + l / 2 + 30, y + h - 48);
  return c;
}

/** On tape un prénom, le laser le grave ligne par ligne, comme sur nos machines. */
export default function GravurePrenom() {
  const toile = useRef<HTMLCanvasElement>(null);
  const image = useRef(0);
  const [prenom, setPrenom] = useState('');
  const [enCours, setEnCours] = useState(false);

  const graver = useCallback(async (nom: string) => {
    const ctx = toile.current?.getContext('2d');
    if (!ctx) return;
    cancelAnimationFrame(image.current);
    setEnCours(true);
    try { await document.fonts.load('800 100px Gabarito', nom); } catch { /* police de secours */ }
    const masque = preparer(nom);
    const pixels = masque.getContext('2d')!.getImageData(0, 0, W, H).data;
    const haut = PLANCHE.y + 18, bas = PLANCHE.y + PLANCHE.h - 18, g = PLANCHE.x + 80, d = PLANCHE.x + PLANCHE.l - 20;
    const pas = 7, lignes = Math.ceil((bas - haut) / pas), duree = 4200;
    const eclats: { x: number; y: number; vx: number; vy: number; v: number }[] = [];
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let debut = 0;

    const trame = (t: number) => {
      debut ||= t;
      const q = calme ? 1 : Math.min(1, (t - debut) / duree);
      const pos = q * lignes, n = Math.min(lignes - 1, Math.floor(pos)), k = q === 1 ? 1 : pos - n;
      const y = haut + n * pas, aller = n % 2 === 0, x = aller ? g + (d - g) * k : d - (d - g) * k;
      ctx.clearRect(0, 0, W, H);
      dessinerBois(ctx);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, q === 1 ? H : y);
      if (q < 1) ctx.rect(aller ? 0 : x, y, aller ? x : W - x, pas);
      ctx.clip();
      ctx.drawImage(masque, 0, 0);
      ctx.restore();

      if (q < 1) {
        const mord = pixels[(Math.round(y + 3) * W + Math.round(x)) * 4 + 3] > 100;
        // Le chariot et le faisceau
        ctx.fillStyle = '#fff1dc'; ctx.fillRect(0, 22, W, 12);
        ctx.fillStyle = '#e8442e'; ctx.beginPath(); ctx.roundRect(x - 44, 4, 88, 50, 12); ctx.fill();
        ctx.fillStyle = '#1f0a1b'; ctx.beginPath(); ctx.roundRect(x - 13, 50, 26, 18, 5); ctx.fill();
        const l = ctx.createLinearGradient(0, 60, 0, y);
        l.addColorStop(0, 'rgba(150,130,255,0.15)'); l.addColorStop(1, mord ? 'rgba(170,150,255,0.95)' : 'rgba(170,150,255,0.25)');
        ctx.strokeStyle = l; ctx.lineWidth = mord ? 3.5 : 1.5;
        ctx.beginPath(); ctx.moveTo(x, 66); ctx.lineTo(x, y + 3); ctx.stroke();
        if (mord) {
          const lueur = ctx.createRadialGradient(x, y + 3, 0, x, y + 3, 30);
          lueur.addColorStop(0, '#ffffff'); lueur.addColorStop(0.25, 'rgba(255,190,90,0.9)'); lueur.addColorStop(1, 'rgba(255,120,60,0)');
          ctx.fillStyle = lueur; ctx.beginPath(); ctx.arc(x, y + 3, 30, 0, 6.2832); ctx.fill();
          for (let i = 0; i < 3; i++) eclats.push({ x, y, vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 7 - 1, v: 1 });
        }
      }
      for (let i = eclats.length - 1; i >= 0; i--) {
        const e = eclats[i];
        e.x += e.vx; e.y += e.vy; e.vy += 0.42; e.v -= 0.045;
        if (e.v <= 0) { eclats.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(255,${Math.round(140 + 100 * e.v)},70,${e.v})`;
        ctx.fillRect(e.x, e.y, 4, 4);
      }
      if (q < 1 || eclats.length) image.current = requestAnimationFrame(trame);
      else setEnCours(false);
    };
    image.current = requestAnimationFrame(trame);
  }, []);

  useEffect(() => {
    const c = toile.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (ctx) dessinerBois(ctx);
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { obs.disconnect(); graver('Bonjour'); }
    }, { threshold: 0.5 });
    obs.observe(c);
    return () => { obs.disconnect(); cancelAnimationFrame(image.current); };
  }, [graver]);

  return (
    <section className="s-nuit px-6 py-20 md:py-28" data-immobile>
      <div className="max-w-7xl mx-auto grid gap-10 lg:grid-cols-[1fr_1.45fr] lg:items-center lg:gap-16">
        <div>
          <h2 className="text-4xl md:text-5xl font-bold leading-[1.06] text-encre">Un prénom, et le laser s’allume</h2>
          <p className="mt-5 text-lg leading-relaxed">
            Tapez le vôtre. En vrai, il y a en plus l’odeur du bois chaud, et quelqu’un qui attend son tour derrière vous.
          </p>
          <form className="mt-7 flex flex-wrap gap-3" onSubmit={(e) => { e.preventDefault(); graver(prenom.trim() || 'Bonjour'); }}>
            <label className="sr-only" htmlFor="prenom-a-graver">Prénom à graver</label>
            <input
              id="prenom-a-graver" value={prenom} maxLength={14} autoComplete="off" placeholder="Votre prénom"
              onChange={(e) => setPrenom(e.target.value)}
              className="min-w-0 flex-1 basis-40 rounded-xl bg-creme px-5 py-3.5 text-lg font-semibold text-aubergine placeholder:text-aubergine/60"
            />
            <button type="submit" className="bouton w-36 justify-center px-0 py-3.5 text-center text-lg cursor-pointer">{enCours ? 'Ça grave…' : 'Graver'}</button>
          </form>
          <Link prefetch={false} href="/animations/le-bar-goodies" className="mt-6 inline-block font-semibold text-encre underline decoration-moutarde decoration-[3px] underline-offset-8">
            Le faire devant vos invités
          </Link>
        </div>
        <canvas ref={toile} width={W} height={H} className="block w-full h-auto" role="img" aria-label="Une planche en bois gravée au laser, prénom après prénom" />
      </div>
    </section>
  );
}
