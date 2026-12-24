'use client';

import { useEffect, useState } from 'react';
import s from './home.module.css';

const PIECES = [
  { nom: 'i', teinte: '#e8442e', trace: 'M0.5 28A5.5 5.5 0 0 1 11.5 28L11.5 50A5.5 5.5 0 0 1 0.5 50Z' },
  { nom: 'point', teinte: '#f2a900', trace: 'M4.802 -0.389L10.671 0.859A3.5 3.5 0 0 1 13.367 5.01L12.119 10.879A3.5 3.5 0 0 1 7.968 13.575L2.099 12.327A3.5 3.5 0 0 1 -0.597 8.176L0.651 2.307A3.5 3.5 0 0 1 4.802 -0.389Z' },
  { nom: 'd', teinte: '#4a1942', trace: 'M43.341 5.742A5.5 5.5 0 0 1 54.326 5.167L56.629 49.106A5.5 5.5 0 0 1 51.424 54.887L29.454 56.038A5.5 5.5 0 0 1 23.674 50.833L22.523 28.864A5.5 5.5 0 0 1 27.727 23.083L44.205 22.22ZM35.293 33.702A1.5 1.5 0 0 0 33.874 35.278L34.293 43.267A1.5 1.5 0 0 0 35.869 44.687L43.858 44.268A1.5 1.5 0 0 0 45.278 42.692L44.859 34.703A1.5 1.5 0 0 0 43.282 33.283Z' },
  { nom: 'k', teinte: '#f2a900', trace: 'M66.5 6A5.5 5.5 0 0 1 77.5 6L77.5 29.486L91.17 21.284A5.5 5.5 0 0 1 96.83 30.716L84.69 38L96.83 45.284A5.5 5.5 0 0 1 91.17 54.716L77.5 46.514L77.5 50A5.5 5.5 0 0 1 66.5 50Z' },
  { nom: 'o', teinte: '#ff7a59', trace: 'M117.178 21.773L139.124 23.308A5.5 5.5 0 0 1 144.227 29.178L142.692 51.124A5.5 5.5 0 0 1 136.822 56.227L114.876 54.692A5.5 5.5 0 0 1 109.773 48.822L111.308 26.876A5.5 5.5 0 0 1 117.178 21.773ZM123.393 33.234A1.5 1.5 0 0 0 121.792 34.626L121.234 42.607A1.5 1.5 0 0 0 122.626 44.208L130.607 44.766A1.5 1.5 0 0 0 132.208 43.374L132.766 35.393A1.5 1.5 0 0 0 131.374 33.792Z' },
  { nom: 'm', teinte: '#1f7a5c', trace: 'M154.5 28A5.5 5.5 0 0 1 160 22.5L200 22.5A5.5 5.5 0 0 1 205.5 28L205.5 50A5.5 5.5 0 0 1 194.5 50L194.5 33.5L185.5 33.5L185.5 50A5.5 5.5 0 0 1 174.5 50L174.5 33.5L165.5 33.5L165.5 50A5.5 5.5 0 0 1 154.5 50Z' },
];

/**
 * Le logo en grand, posé pièce par pièce : les lettres d'abord, le point du « i » en dernier.
 * Rendu en place côté serveur ; un clic le fait rejouer.
 */
export default function LogoGeant() {
  const [partie, setPartie] = useState(0);

  useEffect(() => {
    // On attend que la page défile vraiment ses images : un onglet en arrière-plan
    // resterait sinon figé sur la première pose.
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setPartie(1)));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <button type="button" className={s.logoBouton} onClick={() => setPartie((p) => p + 1)} aria-label="iDkom : rejouer la pose du logo">
      <svg key={partie} viewBox="-1 -1 207.5 56.6" className={`${s.logo} ${partie ? s.logoPose : ''}`} aria-hidden="true">
        {PIECES.map((p) => (
          <path key={p.nom} className={s[p.nom]} fill={p.teinte} d={p.trace} />
        ))}
      </svg>
    </button>
  );
}
