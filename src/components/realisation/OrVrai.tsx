'use client';

import Image from 'next/image';
import { useRef } from 'react';
import Counter from '@/components/Counter';
import type { RealisationPlus } from '@/lib/realisations-plus';
import s from './realisation.module.css';

/** Le lingotin suit la souris et prend la lumière ; à côté, la vente telle qu'elle s'est jouée. */
export default function OrVrai({ titre, texte, photo, alt, lots }: NonNullable<RealisationPlus['or']>) {
  const ref = useRef<HTMLDivElement>(null);
  const max = Math.max(...lots.map((l) => l.pepites));

  const bouger = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType === 'touch') return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--x', String((e.clientX - r.left) / r.width - 0.5));
    el.style.setProperty('--y', String((e.clientY - r.top) / r.height - 0.5));
  };
  const lacher = () => ['--x', '--y'].forEach((v) => ref.current?.style.setProperty(v, '0'));

  return (
    <section className="s-nuit px-6 py-20 md:py-28" data-immobile>
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className={s.scene} onPointerMove={bouger} onPointerLeave={lacher}>
          <div ref={ref} className={s.lingot}>
            <Image src={photo} alt={alt} fill sizes="(max-width: 1024px) 90vw, 38vw" className="object-cover" />
          </div>
        </div>
        <div>
          <h2 className="titre-couleur text-5xl font-bold leading-none md:text-7xl">{titre}</h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed md:text-xl">{texte}</p>
          <h3 className="mt-12 text-2xl font-bold text-encre">Juste avant, cinq lots mystère adjugés en pépites</h3>
          <ul className="mt-5 space-y-4">
            {lots.map((l) => (
              <li key={l.nom}>
                <div className="flex items-baseline justify-between gap-4 font-semibold text-encre">
                  <span>{l.nom}</span>
                  <Counter target={l.pepites} className="titre text-xl font-bold" />
                </div>
                <div className="mt-1.5 h-4 rounded-md bg-nuit">
                  <div className={s.mise} data-record={l.pepites === max || undefined} style={{ width: `${(l.pepites / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
