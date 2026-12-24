'use client';

import { useEffect, useRef, useState } from 'react';
import s from './mouvement/mouvement.module.css';

interface CounterProps {
  /** Nombre, ou texte déjà mis en forme (« 9 389 »). */
  target: number | string;
  className?: string;
  suffix?: string;
}

/**
 * Chiffres qui roulent comme un compteur de foire quand ils entrent dans l'écran.
 * Le vrai nombre est dans la page dès le serveur (Google et les lecteurs d'écran le lisent) :
 * les rouleaux ne sont qu'un dessin posé par-dessus, le temps de l'animation.
 */
export default function Counter({ target, className = '', suffix }: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [etat, setEtat] = useState<'pose' | 'attend' | 'roule'>('pose');
  const texte = typeof target === 'number' ? target.toLocaleString('fr-FR') : target;

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setEtat('roule');
          obs.disconnect();
        } else {
          setEtat('attend');
        }
      },
      { threshold: 0.6 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  let rang = 0;
  return (
    <span
      ref={ref}
      className={`counter whitespace-nowrap ${etat === 'attend' ? s.rouleauxAttend : etat === 'roule' ? s.rouleauxRoule : ''} ${className}`}
      onAnimationEnd={(e) => {
        // Le dernier rouleau (le plus à droite) finit en dernier : on rend la main au vrai texte.
        if (e.target === ref.current?.querySelector('[data-dernier]')) setEtat('pose');
      }}
    >
      {[...texte].map((c, i, tous) => {
        if (!/\d/.test(c)) return <span key={i}>{c}</span>;
        const dernier = !tous.slice(i + 1).some((x) => /\d/.test(x));
        return (
          <span
            key={i}
            data-dernier={dernier ? '' : undefined}
            className={s.rouleau}
            style={{ '--n': Number(c), '--rang': rang++ } as React.CSSProperties}
          >
            {c}
          </span>
        );
      })}
      {suffix}
    </span>
  );
}
