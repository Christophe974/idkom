'use client';

import type { DateAvailability } from '@/lib/api';
import { dateEnLettres, majuscule } from '@/lib/formulaire';
import s from './rendezvous.module.css';

const JOURS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const deux = (n: number) => String(n).padStart(2, '0');

interface CalendrierProps {
  /** « 2026-12 », « 2027-01 »… : tous les mois où l'on peut réserver. */
  mois: string[];
  affiche: string;
  onMois: (mois: string) => void;
  dates: Map<string, DateAvailability>;
  chargement: boolean;
  choisie: string | null;
  onChoisir: (date: string) => void;
  aujourdhui: string;
}

export default function Calendrier({ mois, affiche, onMois, dates, chargement, choisie, onChoisir, aujourdhui }: CalendrierProps) {
  const [annee, m] = affiche.split('-').map(Number);
  const decalage = (new Date(annee, m - 1, 1).getDay() + 6) % 7;
  const nbJours = new Date(annee, m, 0).getDate();
  const libres = [...dates.values()].filter((d) => d.available);
  const jourSemaine = (date: string) => (new Date(`${date}T12:00:00`).getDay() + 6) % 7;

  // Sans rendez-vous le week-end, on garde cinq colonnes : des jours plus larges, surtout sur téléphone.
  const colonnes = libres.some((d) => jourSemaine(d.date) > 4) ? 7 : 5;

  const semaines: (string | null)[][] = [];
  for (let debut = 1 - decalage; debut <= nbJours; debut += 7) {
    const semaine = Array.from({ length: colonnes }, (_, i) => {
      const j = debut + i;
      return j >= 1 && j <= nbJours ? `${affiche}-${deux(j)}` : null;
    });
    // Une semaine entièrement passée ne sert à rien : on commence par celle en cours.
    if (semaine.some((d) => d && d >= aujourdhui)) semaines.push(semaine);
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Mois">
        {mois.map((cle) => {
          const nb = libres.filter((d) => d.date.startsWith(cle)).length;
          const actif = cle === affiche;
          return (
            <button
              key={cle}
              type="button"
              aria-pressed={actif}
              onClick={() => onMois(cle)}
              className={`flex-1 rounded-xl px-3 py-2.5 text-left leading-tight transition-colors ${actif ? 'bg-aubergine text-creme' : 'bg-voile text-encre hover:bg-trait'}`}
            >
              <span className="titre block text-lg font-bold">{majuscule(dateEnLettres(`${cle}-15`, { month: 'long' }))}</span>
              <span className="block text-sm">{chargement ? '…' : nb === 0 ? 'complet' : `${nb} jour${nb > 1 ? 's' : ''}`}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid gap-2" style={{ gridTemplateColumns: `repeat(${colonnes}, minmax(0, 1fr))` }}>
        {JOURS.slice(0, colonnes).map((j) => (
          <div key={j} className="pb-1 text-center font-semibold text-encre-2" aria-hidden="true">{j}</div>
        ))}
        {semaines.flat().map((date, i) => {
          if (!date) return <span key={`vide-${i}`} />;
          const numero = Number(date.slice(8));
          if (chargement) return <span key={date} className={`${s.jour} ${date < aujourdhui ? s.passe : s.attente}`}>{date < aujourdhui ? numero : ''}</span>;
          const libre = dates.get(date)?.available ?? false;
          const texte = dateEnLettres(date);
          if (!libre) {
            return (
              <span key={date} className={`${s.jour} ${date < aujourdhui ? s.passe : s.pris}`} title={date < aujourdhui ? undefined : 'Pas de créneau ce jour-là'}>
                {numero}
              </span>
            );
          }
          return (
            <button
              key={date}
              type="button"
              aria-label={`${texte}, libre`}
              aria-pressed={date === choisie}
              onClick={() => onChoisir(date)}
              className={`${s.jour} ${s.libre} ${date === choisie ? s.choisi : ''}`}
            >
              {numero}
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm sm:text-base" aria-hidden="true">
        <span className="flex items-center gap-2"><span className="h-5 w-5 rounded-md bg-vert" /> Libre</span>
        <span className="flex items-center gap-2"><span className="h-5 w-5 rounded-md bg-aubergine" /> Votre choix</span>
        <span className="flex items-center gap-2"><span className="h-5 w-5 rounded-md bg-voile" /> Indisponible</span>
      </div>
    </div>
  );
}
