'use client';

import { useEffect, useRef, useState } from 'react';
import type { EntreeSommaire } from '@/lib/article';

/** Sommaire d'un article : colonne qui suit la lecture sur ordinateur, volet replié sur téléphone. */
export default function Sommaire({ entrees }: { entrees: EntreeSommaire[] }) {
  const [actif, setActif] = useState('');
  const liste = useRef<HTMLOListElement>(null);

  useEffect(() => {
    let image = 0;
    const suivre = () => {
      cancelAnimationFrame(image);
      image = requestAnimationFrame(() => {
        // Le chapitre en cours est le dernier dont le titre a passé le tiers haut de l'écran.
        const passe = entrees.filter((e) => {
          const titre = document.getElementById(e.id);
          return titre && titre.getBoundingClientRect().top < window.innerHeight / 3;
        });
        setActif(passe.at(-1)?.id ?? '');
      });
    };
    suivre();
    window.addEventListener('scroll', suivre, { passive: true });
    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener('scroll', suivre);
    };
  }, [entrees]);

  // Un sommaire plus haut que l'écran défile tout seul jusqu'au chapitre en cours.
  useEffect(() => {
    const ol = liste.current;
    const lien = ol?.querySelector<HTMLElement>('[aria-current]');
    if (ol && lien) ol.scrollTo({ top: lien.offsetTop - ol.clientHeight / 2, behavior: 'smooth' });
  }, [actif]);

  const liens = entrees.map((e) => (
    <li key={e.id}>
      <a href={`#${e.id}`} aria-current={e.id === actif ? 'location' : undefined}>{e.titre}</a>
    </li>
  ));

  return (
    <>
      <nav className="sommaire" aria-label="Sommaire de l'article">
        <p className="titre">Dans cet article</p>
        <ol ref={liste}>{liens}</ol>
      </nav>
      <details className="sommaire-volet carte rounded-2xl" onClick={(e) => {
        if ((e.target as HTMLElement).closest('a')) e.currentTarget.open = false;
      }}>
        <summary className="titre">Dans cet article</summary>
        <ol>{liens}</ol>
      </details>
    </>
  );
}
