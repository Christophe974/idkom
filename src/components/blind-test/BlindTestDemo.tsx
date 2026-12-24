'use client';

import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import TubesCanvas, { type Effet } from '@/components/pix-tube/TubesCanvas';

// Une question de blind test qui se joue toute seule, en boucle : le téléphone du joueur,
// l'écran géant et les tubes de lumière vivent le même instant.
//  0 → 9 s   : l'extrait passe, la jauge se vide, les tubes comptent
//  9 → 10 s  : le noir
//  10 → 16 s : la bonne réponse, le clip sur l'écran géant, la salle en fête

const TITRES = ['Les Lacs du Connemara', 'Les Sunlights des tropiques', 'Les Démons de minuit', 'Nuit de folie'];
const BONNE = 1;
const DUREE = 16;

export default function BlindTestDemo() {
  const [t, setT] = useState(0);

  useEffect(() => {
    const debut = performance.now();
    const id = setInterval(() => setT(((performance.now() - debut) / 1000) % DUREE), 100);
    return () => clearInterval(id);
  }, []);

  const ecoute = t < 9;
  const noir = t >= 9 && t < 10;
  const reponse = t >= 10;
  const reste = Math.max(0, 1 - t / 9);
  const choisi = t > 3.2;
  const effet: Effet = ecoute ? 'rebours' : noir ? 'flash' : 'fete';

  return (
    <div className="grid md:grid-cols-[minmax(0,15rem)_1fr] gap-6 items-center">
      {/* Le téléphone du joueur */}
      <div className="mx-auto w-full max-w-[15rem] rounded-[2rem] border-4 border-aubergine s-creme p-4 shadow-2xl">
        <p className="text-[10px] uppercase tracking-[0.2em] text-encre-2 mb-1">Question 7 / 20</p>
        <p className="text-encre font-semibold text-sm mb-3">Quel est ce titre ?</p>
        <div className="h-1.5 rounded-full bg-voile overflow-hidden mb-4">
          <div
            className="h-full rounded-full transition-[width] duration-100"
            style={{ width: `${(reponse ? 0 : reste) * 100}%`, background: reste < 0.3 ? '#e8442e' : '#f2a900' }}
          />
        </div>
        <ul className="space-y-2">
          {TITRES.map((titre, i) => {
            const bon = reponse && i === BONNE;
            const pris = choisi && i === BONNE && !reponse;
            return (
              <li
                key={titre}
                className={`px-3 py-2.5 rounded-xl text-xs font-medium border transition-colors duration-300 ${
                  bon
                    ? 'bg-vert border-vert text-white'
                    : pris
                      ? 'bg-moutarde border-moutarde text-aubergine'
                      : reponse
                        ? 'bg-voile border-trait text-encre-3'
                        : 'bg-voile border-trait text-encre'
                }`}
              >
                {titre}
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-center text-xs h-4 text-accent-3">{reponse ? '+ 947 points · 3,1 s' : choisi ? <span className="text-encre-2">Réponse envoyée…</span> : ''}</p>
      </div>

      {/* L'écran géant et les tubes */}
      <div>
        <div className="relative aspect-video rounded-2xl overflow-hidden nuit bg-nuit flex items-center justify-center">
          {ecoute && (
            <div className="text-center">
              <div className="flex items-end justify-center gap-1.5 h-16 mb-4" aria-hidden>
                {Array.from({ length: 14 }, (_, i) => (
                  <span
                    key={i}
                    className="w-2 rounded-full bg-gradient-to-t from-tomate to-moutarde"
                    style={{ height: `${25 + 75 * Math.abs(Math.sin(t * (2.2 + (i % 5) * 0.7) + i))}%` }}
                  />
                ))}
              </div>
              <p className="text-5xl font-bold text-encre tabular-nums">{Math.ceil(reste * 30)}</p>
              <p className="text-xs uppercase tracking-[0.3em] text-encre-2 mt-2">L’extrait passe</p>
            </div>
          )}
          {reponse && (
            <div className="absolute inset-0 bg-gradient-to-br from-moutarde/40 via-nuit to-tomate/40 flex flex-col items-center justify-center text-center px-4">
              <span className="w-14 h-14 rounded-full bg-voile border border-trait flex items-center justify-center mb-3">
                <Icon icon="solar:play-bold" className="text-encre" width={24} />
              </span>
              <p className="text-xs uppercase tracking-[0.3em] text-encre-2">Le clip passe en grand</p>
              <p className="text-xl sm:text-2xl font-bold text-encre mt-1">{TITRES[BONNE]}</p>
              <p className="text-sm text-encre-2 mt-1">et toute la salle chante le refrain</p>
            </div>
          )}
        </div>
        <div className="mt-3 rounded-2xl nuit bg-nuit px-3">
          <TubesCanvas width={720} height={96} effet={effet} halo={10} className="w-full h-auto block" />
        </div>
        <p className="mt-3 text-center text-xs text-encre-2">
          {ecoute ? 'Les tubes comptent les secondes avec la salle.' : noir ? 'Le noir. Tout le monde retient son souffle.' : 'Bonne réponse : la lumière fête avec vous.'}
        </p>
      </div>
    </div>
  );
}
