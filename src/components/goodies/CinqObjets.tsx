'use client';

import { useState } from 'react';
import { useAtelier, type Objet } from './atelier';
import { Rond } from './Rond';
import s from './goodies.module.css';

const OBJETS: { objet: Objet; nom: string; texte: string; cote: string; dos: string; fond: string }[] = [
  { objet: 'magnet', nom: 'Le magnet', texte: 'Sur le frigo, entre la liste de courses et le dessin du petit.', cote: '88 mm, aimant au dos', dos: 'l’aimant', fond: '#ff7a59' },
  { objet: 'decapsuleur-porte-cles', nom: 'Le décapsuleur porte-clés', texte: 'Un soir, 28 photos sur 45 ont fini au trousseau. Il ouvre aussi les bouteilles, ça aide.', cote: '56 mm, avec son anneau', dos: 'le décapsuleur', fond: '#f2a900' },
  { objet: 'decapsuleur-magnet', nom: 'Le décapsuleur magnet', texte: 'Il tient tout seul sur le frigo. Plus personne ne le cherche dans le tiroir.', cote: '56 mm, aimanté', dos: 'le décapsuleur', fond: '#4a1942' },
  { objet: 'miroir', nom: 'Le miroir de poche', texte: 'D’un côté, la soirée. De l’autre, le lendemain matin.', cote: '88 mm, miroir au dos', dos: 'le miroir', fond: '#1f7a5c' },
  { objet: 'sous-verre', nom: 'Le sous-verre', texte: 'On pose son verre sur la tête du directeur. Il a donné son accord.', cote: '88 mm, liège au dos', dos: 'le liège', fond: '#e8442e' },
];

/** Les cinq objets portent la photo du visiteur ; un clic les retourne. */
export default function CinqObjets() {
  const { photo } = useAtelier();
  const [tourne, setTourne] = useState<Objet | null>(null);
  return (
    <section className="s-creme px-6 py-20 md:py-28">
      <div className="mx-auto max-w-7xl">
        <h2 className="max-w-3xl text-4xl font-bold leading-[1.06] text-encre md:text-5xl">
          {photo ? 'Vous voilà cinq fois. Vous prenez lequel ?' : 'Cinq objets. Le plus long, c’est de choisir'}
        </h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed">Chaque invité choisit le sien avant la photo. Touchez un objet pour voir ce qu’il cache au dos.</p>
        <ul className={`${s.cinq} mt-12`}>
          {OBJETS.map((o) => {
            const dos = tourne === o.objet;
            return (
              <li key={o.objet}>
                <button
                  type="button" aria-pressed={dos} aria-label={dos ? `${o.nom} : revoir la photo` : `${o.nom} : voir ${o.dos}`}
                  onClick={() => setTourne(dos ? null : o.objet)}
                  className={`${s.tuile} ${o.cote.startsWith('56') ? s.menu : ''}`} style={{ background: o.fond }}
                >
                  <span className={`${s.pivot} ${dos ? s.retourne : ''}`}>
                    <span className={s.recto}><Rond objet={o.objet} /></span>
                    <span className={s.verso}><Rond objet={o.objet} dos /></span>
                  </span>
                </button>
                <h3 className="mt-5 text-2xl font-bold text-encre">{o.nom}</h3>
                <p className="mt-1 max-w-md text-lg leading-relaxed">{o.texte}</p>
                <p className="mt-1 font-semibold text-encre">{o.cote}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
