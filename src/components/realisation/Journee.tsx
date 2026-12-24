'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { Moment } from '@/lib/realisations-plus';
import s from './realisation.module.css';

const COULEURS = ['#e8442e', '#f2a900', '#4a1942', '#ff7a59', '#1f7a5c'];

/** Un point par personne : ceux qui jouent sont allumés. */
function Foule({ total, allumes, finale }: { total: number; allumes: number; finale?: boolean }) {
  const colonnes = finale ? 5 : 14;
  return (
    <div className={`${s.foule} ${finale ? s.finale : ''}`} style={{ gridTemplateColumns: `repeat(${colonnes}, 1fr)` }}>
      {Array.from({ length: total }, (_, i) => {
        // Les absents sont semés dans la salle plutôt qu'alignés à la fin.
        const eteint = (i * 67) % total >= allumes;
        return (
          <span
            key={i}
            data-eteint={eteint || undefined}
            style={{ '--c': COULEURS[(i * 3 + Math.floor(i / colonnes)) % 5], '--i': finale ? (i * 7) % 10 : (i * 37) % 60 } as React.CSSProperties}
          />
        );
      })}
    </div>
  );
}

/** La journée au fil du défilement : l'horloge tourne et l'image change avec le texte qu'on lit. */
export default function Journee({ titre, moments }: { titre: string; moments: Moment[] }) {
  const [actif, setActif] = useState(0);
  const etapes = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const tel = window.matchMedia('(max-width: 1023px)').matches;
    const obs = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActif(Number((e.target as HTMLElement).dataset.rang))),
      { rootMargin: tel ? '-74% 0px -25% 0px' : '-52% 0px -47% 0px' }
    );
    etapes.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const m = moments[actif].minutes;
  return (
    <section className="s-creme px-6 pt-20 md:pt-28" data-immobile>
      <div className="mx-auto max-w-7xl">
        <h2 className="max-w-3xl text-4xl font-bold leading-none text-encre md:text-6xl">{titre}</h2>
        <div className="mt-8 lg:grid lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <div className={s.ecran} aria-hidden="true">
            <div className={`${s.cadre} piece rounded-3xl`}>
              {moments.map((x, i) => (
                <div key={i} className={s.vue} data-actif={i === actif || undefined}>
                  {x.visuel.type === 'photo' ? (
                    <Image src={x.visuel.src} alt="" fill sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" style={{ objectPosition: x.visuel.position }} />
                  ) : (
                    <Foule {...x.visuel} />
                  )}
                </div>
              ))}
            </div>
            <svg viewBox="0 0 100 100" className={s.horloge}>
              <circle cx="50" cy="50" r="46" fill="#fff1dc" stroke="#4a1942" strokeWidth="7" />
              {Array.from({ length: 12 }, (_, i) => (
                <rect key={i} x="48.5" y="10" width="3" height={i % 3 ? 5 : 9} rx="1.5" fill="#4a1942" transform={`rotate(${i * 30} 50 50)`} />
              ))}
              <g className={s.aiguille} style={{ transform: `rotate(${m / 2}deg)` }}>
                <rect x="46" y="27" width="8" height="27" rx="4" fill="#4a1942" />
              </g>
              <g className={s.aiguille} style={{ transform: `rotate(${m * 6}deg)` }}>
                <rect x="47.5" y="15" width="5" height="39" rx="2.5" fill="#e8442e" />
              </g>
              <circle cx="50" cy="50" r="5" fill="#f2a900" />
            </svg>
          </div>

          <ol className={s.etapes}>
            {moments.map((x, i) => (
              <li key={i} ref={(el) => { etapes.current[i] = el; }} data-rang={i} data-actif={i === actif || undefined} className={s.moment}>
                <p className="titre titre-couleur text-3xl font-bold md:text-4xl">{x.heure}</p>
                <h3 className="mt-2 text-3xl font-bold leading-tight text-encre md:text-4xl">{x.titre}</h3>
                <p className="mt-4 max-w-xl text-lg leading-relaxed md:text-xl">{x.texte}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
