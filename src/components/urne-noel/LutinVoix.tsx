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
                  ? 'bg-[#ffd27a]/10 border-[#ffd27a]/50 shadow-lg shadow-[#ffd27a]/10'
                  : 'bg-zinc-900/60 border-white/10 hover:border-white/25 hover:bg-zinc-900'
              }`}
            >
              <span
                className={`flex-shrink-0 w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
                  actif ? 'bg-[#ffd27a] text-black' : 'bg-white/10 text-white group-hover:bg-white/20'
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
              <span className={`leading-snug ${actif ? 'text-white' : 'text-zinc-300'}`}>« {p} »</span>
            </button>
          );
        })}
      </div>
      <div className="mt-6 text-center">
        <button
          type="button"
          onClick={auHasard}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-white/10 text-white font-medium hover:bg-white/10 transition-all"
        >
          <Icon icon="solar:shuffle-linear" width={18} />
          Une phrase au hasard, comme dans le chalet
        </button>
      </div>
    </div>
  );
}
