'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import styles from './urne.module.css';

/** Les dix phrases du lutin : on clique, il parle. Une seule voix à la fois. */
export default function LutinVoix({ phrases }: { phrases: string[] }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [enCours, setEnCours] = useState<number | null>(null);

  useEffect(() => () => audio.current?.pause(), []);

  const jouer = (i: number) => {
    audio.current?.pause();
    if (enCours === i) {
      setEnCours(null);
      return;
    }
    const a = new Audio(`/urne-noel/voix/${String(i + 1).padStart(2, '0')}.mp3`);
    audio.current = a;
    a.onended = () => setEnCours((c) => (c === i ? null : c));
    a.onerror = () => setEnCours((c) => (c === i ? null : c));
    setEnCours(i);
    a.play().catch(() => setEnCours(null));
  };

  const auHasard = () => {
    // Tirage au clic, jamais pendant le rendu.
    // eslint-disable-next-line react-hooks/purity
    let i = Math.floor(Math.random() * phrases.length);
    if (i === enCours) i = (i + 1) % phrases.length;
    jouer(i);
  };

  return (
    <div>
      <div className="grid sm:grid-cols-2 gap-3">
        {phrases.map((p, i) => {
          const actif = enCours === i;
          return (
            <button
              key={p}
              type="button"
              onClick={() => jouer(i)}
              aria-pressed={actif}
              aria-label={`${actif ? 'Arrêter' : 'Écouter'} : ${p}`}
              className={`group flex items-center gap-4 text-left p-4 rounded-2xl border transition-all duration-300 ${
                actif
                  ? 'bg-moutarde/10 border-moutarde/50 shadow-lg'
                  : 'bg-voile border-trait hover:border-trait hover:bg-voile'
              }`}
            >
              <span
                className={`flex-shrink-0 w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
                  actif ? 'bg-moutarde text-aubergine' : 'bg-voile text-encre group-hover:bg-moutarde'
                }`}
              >
                {actif ? (
                  <span className={styles.egaliseur} aria-hidden>
                    <span /><span /><span /><span />
                  </span>
                ) : (
                  <Icon icon="solar:play-bold" width={18} />
                )}
              </span>
              <span className={`leading-snug ${actif ? 'text-encre' : 'text-encre'}`}>« {p} »</span>
            </button>
          );
        })}
      </div>
      <div className="mt-6 text-center">
        <button
          type="button"
          onClick={auHasard}
          className="bouton-2 inline-flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all"
        >
          <Icon icon="solar:shuffle-linear" width={18} />
          Une phrase au hasard, comme dans le chalet
        </button>
      </div>
    </div>
  );
}
