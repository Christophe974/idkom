'use client';

import { useRef, useState } from 'react';
import { BANDEAU, EXEMPLES, actuel, cadrer, encreSur, taille, useAtelier, zoomer, type Objet } from './atelier';
import s from './goodies.module.css';

const D = '/images/goodies/';
const corps = (texte: string, max: number, place: number) => Math.min(max, place / Math.max(1, texte.length * 0.56));

/** La photo et le bandeau de la soirée, sans le métal : c'est ce qui sort de l'imprimante. */
export function Impression({ objet, alt }: { objet: Objet; alt?: string }) {
  const { photo, logo, titre, date, couleur } = useAtelier();
  const p = photo ?? EXEMPLES[objet];
  const t = taille(p), encre = encreSur(couleur), haut = BANDEAU * 100;
  const ligne = [titre, date].filter(Boolean).join(' · ');
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- photo locale du visiteur, cadrée à la main */}
      <img
        src={p.url} alt={alt ?? ''} draggable={false} className={s.photo}
        style={{ width: `${t.l * 100}%`, height: `${t.h * 100}%`, left: `${(0.5 + p.c.x) * 100}%`, top: `${(0.5 + p.c.y) * 100}%` }}
      />
      <svg viewBox="0 0 100 100" className={s.bandeau} aria-hidden="true">
        <rect y={haut} width="100" height={100 - haut} fill={couleur} />
        {logo ? (
          <>
            <image href={logo} x="21" y={haut + 2} width="58" height="13" preserveAspectRatio="xMidYMid meet" />
            <text x="50" y="92" fontSize={corps(ligne, 4.6, 42)} fill={encre}>{ligne}</text>
          </>
        ) : (
          <>
            <text x="50" y={date ? 82.6 : 85.5} fontSize={corps(titre, 9, 62)} fill={encre}>{titre}</text>
            <text x="50" y="91" fontSize={corps(date, 5.4, 42)} fill={encre}>{date}</text>
          </>
        )}
      </svg>
    </>
  );
}

/** L'objet fini, de face ou de dos. */
export function Rond({ objet, dos = false, alt, className = '' }: { objet: Objet; dos?: boolean; alt?: string; className?: string }) {
  const cle = objet === 'decapsuleur-porte-cles';
  /* eslint-disable @next/next/no-img-element */
  return (
    <div className={`${s.rond} ${cle ? s.aAnneau : ''} ${className}`}>
      {dos ? (
        <img src={`${D}${objet}-dos.webp`} alt={alt ?? ''} loading="lazy" draggable={false} className={s.dos} />
      ) : (
        <>
          {cle && <img src={`${D}${objet}-dos.webp`} alt="" draggable={false} className={s.anneau} />}
          <div className={s.coque} data-coque>
            <Impression objet={objet} alt={alt} />
            <img src={`${D}face.webp`} alt="" draggable={false} className={s.brillant} />
          </div>
        </>
      )}
    </div>
  );
  /* eslint-enable @next/next/no-img-element */
}

/** La photo du visiteur, qu'il prend en main : glisser, pincer, ou flèches du clavier. */
export function Prise({ children }: { children: React.ReactNode }) {
  const zone = useRef<HTMLDivElement>(null);
  const doigts = useRef(new Map<number, { x: number; y: number }>());
  const [tient, setTient] = useState(false);

  const bouger = (e: React.PointerEvent) => {
    const d = doigts.current, a = d.get(e.pointerId), c = actuel().photo?.c;
    const D = zone.current?.querySelector('[data-coque]')?.getBoundingClientRect().width;
    if (!a || !c || !D) return;
    const n = { x: e.clientX, y: e.clientY };
    if (d.size === 1) cadrer({ ...c, x: c.x + (n.x - a.x) / D, y: c.y + (n.y - a.y) / D });
    else {
      const b = [...d].find(([i]) => i !== e.pointerId)![1];
      zoomer(c.zoom * Math.hypot(n.x - b.x, n.y - b.y) / (Math.hypot(a.x - b.x, a.y - b.y) || 1));
    }
    d.set(e.pointerId, n);
  };
  const lacher = (e: React.PointerEvent) => { doigts.current.delete(e.pointerId); setTient(doigts.current.size > 0); };
  const touche = (e: React.KeyboardEvent) => {
    const c = actuel().photo?.c;
    const pas = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key];
    if (!c) return;
    if (pas) { e.preventDefault(); cadrer({ ...c, x: c.x + pas[0] * 0.02, y: c.y + pas[1] * 0.02 }); }
    if (e.key === '+' || e.key === '-') { e.preventDefault(); zoomer(c.zoom * (e.key === '+' ? 1.08 : 1 / 1.08)); }
  };

  return (
    <div
      ref={zone} role="group" tabIndex={0} className={`${s.prise} ${tient ? s.tient : ''}`}
      aria-label="Votre photo dans le rond. Faites-la glisser, ou utilisez les flèches du clavier. Plus et moins pour zoomer."
      onKeyDown={touche}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        doigts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        setTient(true);
      }}
      onPointerMove={bouger} onPointerUp={lacher} onPointerCancel={lacher}
    >
      {children}
    </div>
  );
}
