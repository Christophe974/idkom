'use client';

import { useEffect, useRef, useState } from 'react';
import type { RealisationPlus } from '@/lib/realisations-plus';
import s from './realisation.module.css';

/** Un extrait muet tourne quand la section est à l'écran ; YouTube n'est appelé qu'au clic. */
export default function Clip({ titre, texte, youtube, affiche, extrait }: NonNullable<RealisationPlus['clip']>) {
  const [joue, setJoue] = useState(false);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current;
    if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.25 });
    obs.observe(v);
    return () => obs.disconnect();
  }, [joue]);

  return (
    <section className="s-corail px-6 py-20 md:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
          <h2 className="max-w-2xl text-4xl font-bold leading-none text-encre md:text-6xl">{titre}</h2>
          <p className="max-w-md text-lg leading-relaxed">{texte}</p>
        </div>
        <div className="piece relative aspect-video overflow-hidden rounded-3xl bg-nuit" data-immobile>
          {joue ? (
            <iframe
              src={`https://www.youtube.com/embed/${youtube}?autoplay=1&rel=0`}
              title={titre}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="absolute inset-0 h-full w-full"
            />
          ) : (
            <button type="button" onClick={() => setJoue(true)} className={s.lecture} aria-label="Lire le clip avec le son (YouTube)">
              {extrait ? (
                <video ref={video} src={extrait} poster={affiche} muted loop playsInline preload="none" className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={affiche} alt="" className="absolute inset-0 h-full w-full object-cover" />
              )}
              <span className={s.triangle}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2Z" fill="currentColor" /></svg>
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
