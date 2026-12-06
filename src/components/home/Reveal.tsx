'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import s from './home.module.css';

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Retard en millisecondes, pour faire entrer des voisins l'un après l'autre. */
  delay?: number;
}

/**
 * Fait monter un bloc en douceur quand il entre dans l'écran.
 * Le bloc est rendu visible côté serveur : il n'est masqué qu'une fois le script
 * chargé, et seulement s'il est encore sous l'écran. Sans script, tout reste lisible.
 */
export default function Reveal({ children, className = '', delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;

    el.classList.add(s.revealHidden);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.classList.add(s.revealShown);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </div>
  );
}
