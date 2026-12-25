'use client';

import { useEffect, useRef, useState } from 'react';
import { EXEMPLES, useAtelier } from './atelier';
import { insecable } from '@/lib/typo';
import { Impression, Rond } from './Rond';
import s from './goodies.module.css';

const TEMPS = [
  { titre: 'La photo', texte: 'Quelqu’un de l’équipe se promène avec une tablette. On ne fait pas la queue, c’est la photo qui vient à vous.' },
  { titre: 'Le tirage', texte: 'Elle part toute seule vers le bar et s’imprime, avec votre logo et l’objet choisi.' },
  { titre: 'La coupe', texte: 'Un rond net, un peu plus grand que l’objet : le bord se replie derrière.' },
  { titre: 'La presse', texte: 'La coque, la photo, le film brillant, et un bon coup de levier.' },
];

/** Le visiteur suit sa photo jusqu'à la presse, et c'est lui qui appuie. */
export default function CoupDePresse() {
  const { photo } = useAtelier();
  // 0 photo, 1 tirage, 2 coupé et posé sous la presse, 3 la presse descend, 4 l'objet est fini
  const [temps, setTemps] = useState(0);
  const attentes = useRef<ReturnType<typeof setTimeout>[]>([]);
  const toile = useRef<HTMLCanvasElement>(null);

  const plusTard = (ms: number, f: () => void) => { attentes.current.push(setTimeout(f, ms)); };
  useEffect(() => () => attentes.current.forEach(clearTimeout), []);

  const lancer = () => { setTemps(1); plusTard(2400, () => setTemps(2)); };
  const presser = () => {
    setTemps(3);
    plusTard(750, async () => {
      setTemps(4);
      if (!toile.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const confetti = (await import('canvas-confetti')).default;
      if (!toile.current) return;
      confetti.create(toile.current, { resize: true, useWorker: false })({
        particleCount: 90, spread: 100, startVelocity: 32, origin: { y: 0.55 }, colors: ['#e8442e', '#f2a900', '#ff7a59', '#fff1dc', '#1f7a5c'],
      });
    });
  };
  const bouton = [
    { mot: photo ? 'Imprimer ma photo' : 'Imprimer la photo', faire: lancer },
    { mot: 'Ça s’imprime…', faire: undefined },
    { mot: 'Appuyer sur la presse', faire: presser },
    { mot: 'Et hop…', faire: undefined },
    { mot: 'En refaire un', faire: () => setTemps(0) },
  ][temps];
  const actif = Math.min(temps, 3);

  return (
    <section className="s-nuit px-6 py-20 md:py-28" data-immobile>
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="text-4xl font-bold leading-[1.06] text-encre md:text-5xl">À vous de donner le coup de presse</h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed">
            Au bar, l’objet se fabrique en moins d’une minute, devant tout le monde. C’est là que les gens s’arrêtent.
          </p>
          <ol className={`${s.temps} mt-8`}>
            {TEMPS.map((t, i) => (
              <li key={t.titre} data-actif={i === actif || undefined}>
                <h3 className="text-xl font-bold text-encre">{t.titre}</h3>
                <p className="leading-relaxed">{insecable(t.texte)}</p>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <div className={s.etabli} data-temps={temps}>
            <div className={s.tablette}><div className={s.vue}>
              {/* eslint-disable-next-line @next/next/no-img-element -- photo locale du visiteur */}
              <img src={(photo ?? EXEMPLES.magnet).url} alt="" draggable={false} />
            </div><i /></div>
            <div className={s.imprimante}><b /></div>
            <div className={s.fente}>
              <div className={s.tirage}><span>Magnet</span><div className={s.disque}><Impression objet="magnet" /></div></div>
            </div>
            <div className={s.socle} />
            <div className={s.dessous}>{temps === 4 ? <Rond objet="magnet" alt="Le magnet terminé" /> : <div className={s.disque}><Impression objet="magnet" /></div>}</div>
            <div className={s.tete}><i /><b /></div>
            <canvas ref={toile} className={s.confettis} aria-hidden="true" />
          </div>
          <div className="mt-7 text-center">
            <button type="button" onClick={bouton.faire} aria-disabled={!bouton.faire} className="bouton min-w-64 cursor-pointer px-8 py-4 text-lg aria-disabled:cursor-default">
              {bouton.mot}
            </button>
            <p className="mt-3 min-h-7" aria-live="polite">{temps === 4 && 'C’est fait. En vrai, on vous le tend par-dessus le comptoir.'}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
