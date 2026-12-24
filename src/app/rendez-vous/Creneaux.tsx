'use client';

import { useEffect, useState } from 'react';
import { getAvailableSlots } from '@/lib/api';
import { dateEnLettres, majuscule } from '@/lib/formulaire';
import s from './rendezvous.module.css';

export function HeuresEnAttente() {
  return (
    <div className="mt-12 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-3">
      {Array.from({ length: 18 }, (_, i) => <span key={i} className={`${s.attente} h-12 rounded-xl`} />)}
    </div>
  );
}

/** Les heures libres du jour choisi. À monter avec `key={date}` : une nouvelle date repart de zéro. */
export default function Creneaux({ date, onChoisir }: { date: string; onChoisir: (heure: string) => void }) {
  const [heures, setHeures] = useState<string[] | null>(null);
  const [panne, setPanne] = useState(false);

  useEffect(() => {
    let actif = true;
    getAvailableSlots(date)
      .then((r) => { if (actif) setHeures(r.slots.filter((c) => c.available).map((c) => c.time)); })
      .catch(() => { if (actif) setPanne(true); });
    return () => { actif = false; };
  }, [date]);

  const periodes = [
    { nom: 'Le matin', heures: (heures ?? []).filter((h) => h < '12:00') },
    { nom: 'L’après-midi', heures: (heures ?? []).filter((h) => h >= '12:00') },
  ].filter((p) => p.heures.length > 0);

  return (
    <div>
      <h2 className="text-2xl font-bold leading-tight text-encre">{majuscule(dateEnLettres(date))}</h2>
      <div aria-live="polite">
        {panne ? (
          <p className="mt-4">Les heures ne s’affichent pas. Rechargez la page, ou appelez-nous.</p>
        ) : !heures ? (
          <HeuresEnAttente />
        ) : periodes.length === 0 ? (
          <p className="mt-4">Tout vient de partir pour ce jour-là. Choisissez un autre jour vert.</p>
        ) : (
          periodes.map((p) => (
            <div key={p.nom} className={`${s.arrive} mt-5`}>
              <h3 className="mb-2.5 text-base font-semibold text-encre-2">{p.nom}</h3>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-3">
                {p.heures.map((h) => (
                  <button key={h} type="button" onClick={() => onChoisir(h)} className={s.heure}>{h}</button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
