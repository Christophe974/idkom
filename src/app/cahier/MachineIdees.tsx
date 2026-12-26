'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { insecable } from '@/lib/typo';
import { IDEES, VERDICTS, type Verdict } from './idees';
import styles from './cahier.module.css';

const COULEURS = ['#1f7a5c', '#f2a900', '#ff7a59', '#e8442e', '#4a1942'];

// La première idée est toujours la même (le serveur et le téléphone affichent
// la même page) ; les suivantes sont mélangées au premier tirage.
function melange(sauf: number) {
  const reste = IDEES.map((_, i) => i).filter((i) => i !== sauf);
  for (let i = reste.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [reste[i], reste[j]] = [reste[j], reste[i]];
  }
  return reste;
}

export default function MachineIdees() {
  const [courante, setCourante] = useState(0);
  const [numero, setNumero] = useState(1);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const pioche = useRef<number[]>([]);

  const idee = IDEES[courante];
  const reponse = VERDICTS.find((v) => v.cle === verdict)?.reponse;

  function suivante() {
    if (pioche.current.length === 0) pioche.current = melange(courante);
    setCourante(pioche.current.pop()!);
    setNumero((n) => n + 1);
    setVerdict(null);
  }

  async function decide(v: Verdict) {
    setVerdict(v);
    if (v !== 'oui' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try {
      const confetti = (await import('canvas-confetti')).default;
      confetti.create(undefined, { resize: true, useWorker: false })({
        particleCount: 90, spread: 80, origin: { y: 0.7 }, colors: COULEURS, shapes: ['square'], scalar: 1.4,
      });
    } catch {
      // Sans confettis, le verdict s'affiche quand même.
    }
  }

  return (
    <div data-immobile>
      <div className={styles.page}>
        <div className={styles.spirale} aria-hidden="true" />
        <p className="titre text-3xl sm:text-4xl font-extrabold text-encre">Idée n° {numero}</p>
        <div className="mt-3 flex items-center gap-3 text-encre">
          <span className="font-semibold">Niveau de folie</span>
          <span className="flex gap-1.5" role="img" aria-label={`${idee.folie} sur 5`}>
            {COULEURS.map((c, i) => (
              <span key={c} className={styles.case} style={{ borderColor: c, background: i < idee.folie ? c : 'transparent' }} />
            ))}
          </span>
        </div>

        <div className={styles.zone} aria-live="polite">
          <p key={numero} className={`titre ${styles.idee}`}>{insecable(idee.texte)}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-encre">
          <span className="font-semibold mr-1">Le chef a dit</span>
          {VERDICTS.map((v) => (
            <button
              key={v.cle}
              type="button"
              aria-pressed={verdict === v.cle}
              onClick={() => decide(v.cle)}
              className={styles.choix}
            >
              {v.bouton}
            </button>
          ))}
        </div>
        <p className="mt-4 min-h-[3.5rem] text-lg text-encre-2" aria-live="polite">
          {reponse ? insecable(reponse) : ''}
          {verdict && idee.vrai && (
            <>
              {' '}
              <Link href={idee.vrai.href} className="font-semibold text-accent underline underline-offset-4">
                {insecable(idee.vrai.texte)}
              </Link>
            </>
          )}
        </p>
      </div>

      <div className="mt-7 text-center">
        <button type="button" onClick={suivante} className="bouton px-8 py-4 text-xl cursor-pointer">
          Une autre, moins sage
        </button>
      </div>
    </div>
  );
}
