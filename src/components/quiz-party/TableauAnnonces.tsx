'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';

// Tableau des départs à écouter : chaque ligne est une vraie annonce de la Quiz Party de Noël
// (Cité du Train, 3 déc. 2026). On touche une ligne, le carillon part, le texte s'affiche.
// Une seule annonce à la fois.

type Annonce = { heure: string; titre: string; lieu: string; src: string; texte: string };

export default function TableauAnnonces() {
  const annonces = ANNONCES_QUIZ_PARTY;
  const audio = useRef<HTMLAudioElement | null>(null);
  const [actif, setActif] = useState<number | null>(null);
  const [avance, setAvance] = useState(0);

  useEffect(() => () => { audio.current?.pause(); }, []);

  const jouer = (i: number) => {
    const enCours = audio.current;
    audio.current = null;
    enCours?.pause();
    if (actif === i && enCours) {
      setActif(null);
      return;
    }
    const a = new Audio(annonces[i].src);
    a.ontimeupdate = () => setAvance(a.duration ? a.currentTime / a.duration : 0);
    a.onended = () => { setActif(null); setAvance(0); };
    audio.current = a;
    setAvance(0);
    setActif(i);
    a.play().catch(() => setActif(null));
  };

  return (
    <div className="rounded-3xl border border-amber-400/20 bg-black overflow-hidden shadow-2xl shadow-amber-500/5 font-mono">
      <div className="flex items-center justify-between px-5 py-3 bg-amber-400/10 border-b border-amber-400/20 text-amber-300 text-xs tracking-[0.25em] uppercase">
        <span>Départs · Annonces</span>
        <span className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${actif !== null ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400/40'}`} />
          {actif !== null ? 'Annonce en cours' : 'Touchez une ligne'}
        </span>
      </div>
      <ul>
        {annonces.map((a, i) => {
          const enCours = actif === i;
          return (
            <li key={a.src} className="border-b border-white/5 last:border-0">
              <button
                type="button"
                onClick={() => jouer(i)}
                aria-pressed={enCours}
                className={`w-full grid grid-cols-[3.5rem_1fr_auto] sm:grid-cols-[4.5rem_1fr_9rem_auto] items-center gap-3 px-5 py-4 text-left transition-colors ${enCours ? 'bg-amber-400/10' : 'hover:bg-white/5'}`}
              >
                <span className="text-amber-300 text-lg tabular-nums">{a.heure}</span>
                <span className="text-amber-100 uppercase tracking-wide text-sm sm:text-base truncate">{a.titre}</span>
                <span className="hidden sm:block text-amber-300/60 text-xs uppercase tracking-wider">{a.lieu}</span>
                <span className={`w-10 h-10 rounded-full flex items-center justify-center border ${enCours ? 'bg-amber-400 border-amber-400 text-black' : 'border-amber-400/40 text-amber-300'}`}>
                  <Icon icon={enCours ? 'solar:stop-bold' : 'solar:play-bold'} width={18} />
                </span>
              </button>
              {enCours && (
                <div className="px-5 pb-5">
                  <div className="h-1 rounded-full bg-white/10 overflow-hidden mb-4">
                    <div className="h-full bg-amber-400 transition-[width] duration-200" style={{ width: `${avance * 100}%` }} />
                  </div>
                  <p className="font-sans text-amber-50/90 leading-relaxed text-sm sm:text-base">« {a.texte} »</p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// Les cinq annonces publiées (aucune ne cite une entreprise invitée).
const BASE = '/quiz-party-cite-du-train';
const ANNONCES_QUIZ_PARTY: Annonce[] = [
  {
    heure: '19:30',
    titre: 'Bienvenue en gare',
    lieu: 'Salle de l’apéritif',
    src: `${BASE}/annonce-ouverture.mp3`,
    texte:
      'Mesdames et messieurs, bienvenue en gare de la Cité du Train. Le train de nuit Quiz Party de Noël, à destination d’une très belle soirée, va entrer en gare. L’embarquement se fera table par table : gardez votre coupe à la main, et une oreille vers les haut-parleurs.',
  },
  {
    heure: '20:10',
    titre: 'Dernier appel',
    lieu: 'Sur le quai',
    src: `${BASE}/annonce-dernier-appel.mp3`,
    texte:
      'Dernier appel. Les voyageurs encore présents sur le quai sont priés de suivre les lumières vertes jusqu’à leur table. Le chef de train ne pourra pas retenir l’entrée plus longtemps.',
  },
  {
    heure: '20:35',
    titre: 'Attention au départ',
    lieu: 'Voiture restaurant',
    src: `${BASE}/annonce-depart.mp3`,
    texte:
      'Mesdames et messieurs, attention au départ. Le train Quiz Party de Noël va partir. Prochain arrêt : l’entrée. Nous vous souhaitons un excellent voyage.',
  },
  {
    heure: '21:05',
    titre: 'Prochain arrêt : la partie 1',
    lieu: 'Voiture restaurant',
    src: `${BASE}/annonce-partie-1.mp3`,
    texte:
      'Votre attention, s’il vous plaît. Prochain arrêt : la première partie. Les capitaines de table sont priés de sortir leur téléphone. Les autres voyageurs sont autorisés à souffler les réponses.',
  },
  {
    heure: '23:25',
    titre: 'Terminus',
    lieu: 'Voiture restaurant',
    src: `${BASE}/annonce-terminus.mp3`,
    texte:
      'Terminus de la Quiz Party. Tout le monde reste à bord : la soirée continue. Merci d’avoir voyagé avec nous, et joyeux Noël.',
  },
];
