'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const RESSORT = 'cubic-bezier(0.3, 1.35, 0.5, 1)';
const DOUX = 'cubic-bezier(0.16, 1, 0.3, 1)';

/**
 * Met en mouvement toutes les pages publiques, sans rien écrire dans les pages :
 * les titres montent, les grilles arrivent carte par carte, les pavés rebondissent.
 *
 * - Seul ce qui est encore sous l'écran est caché : sans script, tout reste lisible.
 * - On utilise l'API d'animation du navigateur : aucune classe ni style ne reste après.
 * - `data-immobile` sur un bloc le laisse tranquille (démonstrations, formulaires…).
 */
export default function Mouvement() {
  const chemin = usePathname();

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const attentes = new Map<Element, Animation[]>();
    let obs: IntersectionObserver | undefined;

    const id = requestAnimationFrame(() => {
      const main = document.querySelector('main');
      if (!main) return;
      const bas = window.innerHeight * 0.94;
      const pris = new Set<Element>();

      obs = new IntersectionObserver(
        (entrees) => {
          for (const e of entrees) {
            // Déjà dépassé (ancre, retour arrière) : on montre aussi.
            if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
            attentes.get(e.target)?.forEach((a) => a.play());
            attentes.delete(e.target);
            obs?.unobserve(e.target);
          }
        },
        { rootMargin: '0px 0px -7% 0px' }
      );

      const libre = (el: Element) => {
        if (el.closest('[data-immobile], form, dialog, .timeline-item, .step-row')) return false;
        for (let p: Element | null = el; p && p !== main; p = p.parentElement) {
          if (pris.has(p) || /reveal/i.test(p.getAttribute('class') ?? '')) return false;
        }
        return true;
      };

      const poser = (el: Element, images: Keyframe[], delay: number, duration: number, easing: string, declic: Element = el) => {
        // Entrée déjà jouée au chargement, hors de vue : on la remplace par la nôtre.
        if (el.classList.contains('animate-fade-in-up')) {
          (el as HTMLElement).style.animation = 'none';
          (el as HTMLElement).style.opacity = '1';
        }
        const a = el.animate(images, { duration, delay, easing, fill: 'backwards' });
        a.pause();
        if (!attentes.has(declic)) {
          attentes.set(declic, []);
          obs?.observe(declic);
        }
        attentes.get(declic)!.push(a);
      };

      const grilles = [...main.querySelectorAll('.grid')].filter((g) => g.children.length > 1);
      for (const g of grilles) {
        if (g.getBoundingClientRect().top < bas || !libre(g)) continue;
        const enfants = [...g.children].filter((c) => !/reveal/i.test(c.getAttribute('class') ?? ''));
        const paire = enfants.length === 2 && g.getBoundingClientRect().width > 760;
        const gauche = g.getBoundingClientRect().left;
        enfants.forEach((c) => {
          const r = c.getBoundingClientRect();
          if (!r.width) return;
          // Vague de gauche à droite : le retard suit la place dans la rangée.
          const rang = Math.min(5, (r.left - gauche) / Math.max(180, r.width));
          const depuis: Keyframe = paire
            ? { opacity: 0, translate: `${rang < 0.5 ? -56 : 56}px 0`, rotate: `${rang < 0.5 ? -1.5 : 1.5}deg` }
            : { opacity: 0, translate: '0 56px', rotate: `${rang % 2 < 1 ? -3 : 3}deg`, scale: '0.94' };
          poser(c, [depuis, { opacity: 1, translate: '0 0', rotate: '0deg', scale: '1' }], rang * 85, 760, RESSORT);
          c.querySelectorAll('.pave').forEach((p) =>
            poser(p, [{ scale: '0', rotate: '-140deg' }, { scale: '1', rotate: '0deg' }], rang * 85 + 260, 620, RESSORT, c)
          );
        });
        pris.add(g);
      }

      const blocs = main.querySelectorAll('h2, h2 + p, .etiquette, details, .encart, section > div > .animate-fade-in-up');
      for (const b of blocs) {
        if (b.getBoundingClientRect().top < bas || !libre(b)) continue;
        if (b.matches('.etiquette')) {
          poser(b, [{ opacity: 0, scale: '0.4', rotate: '-10deg' }, { opacity: 1, scale: '1', rotate: '0deg' }], 0, 600, RESSORT);
        } else if (b.matches('h2')) {
          poser(b, [{ opacity: 0, translate: '0 44px', rotate: '-1.6deg' }, { opacity: 1, translate: '0 0', rotate: '0deg' }], 0, 720, RESSORT);
        } else if (b.matches('details')) {
          poser(b, [{ opacity: 0, translate: '64px 0' }, { opacity: 1, translate: '0 0' }], 0, 640, RESSORT);
        } else if (b.matches('.encart')) {
          poser(b, [{ opacity: 0, scale: '0.9', rotate: '-1.5deg' }, { opacity: 1, scale: '1', rotate: '0deg' }], 0, 760, RESSORT);
          pris.add(b);
        } else if (b.matches('p')) {
          poser(b, [{ opacity: 0, translate: '0 24px' }, { opacity: 1, translate: '0 0' }], 90, 720, DOUX);
        } else if ((b as HTMLElement).style) {
          (b as HTMLElement).style.animation = 'none';
          (b as HTMLElement).style.opacity = '1';
        }
      }
    });

    return () => {
      cancelAnimationFrame(id);
      obs?.disconnect();
      attentes.forEach((liste) => liste.forEach((a) => a.cancel()));
    };
  }, [chemin]);

  return null;
}
