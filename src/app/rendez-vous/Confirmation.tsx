'use client';

import { useEffect, useRef } from 'react';
import type { BookingResult } from '@/lib/api';
import PluieBadges from '@/components/mouvement/PluieBadges';
import Feuille from './Feuille';

type Rdv = BookingResult['booking'];

function telechargerIcs(rdv: Rdv) {
  const [h, m] = rdv.time.split(':').map(Number);
  const fin = h * 60 + m + rdv.duration;
  const heure = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}${String(minutes % 60).padStart(2, '0')}00`;
  const jour = rdv.date.replace(/-/g, '');
  const contenu = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//iDkom//Booking//FR',
    'BEGIN:VEVENT',
    `UID:rdv-${jour}-${heure(h * 60 + m)}@idkom.fr`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART;TZID=Europe/Paris:${jour}T${heure(h * 60 + m)}`,
    `DTEND;TZID=Europe/Paris:${jour}T${heure(fin)}`,
    'SUMMARY:Rendez-vous iDkom',
    `DESCRIPTION:Visioconférence Google Meet\\n${rdv.meeting_link}`,
    `LOCATION:${rdv.meeting_link}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([contenu], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `rdv-idkom-${rdv.date}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Confirmation({ rdv, prenom }: { rdv: Rdv; prenom: string }) {
  const titre = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titre.current?.focus({ preventScroll: true });
    titre.current?.scrollIntoView({ block: 'center' });
  }, []);

  return (
    <section className="s-moutarde rounded-3xl px-6 pt-12 md:px-12 md:pt-16">
      <PluieBadges />
      <div className="flex flex-col items-start gap-10 md:flex-row md:items-center md:gap-14">
        <Feuille date={rdv.date} heure={rdv.time} />
        <div>
          <h2 ref={titre} tabIndex={-1} style={{ outline: 'none' }} className="text-4xl font-bold leading-tight text-encre md:text-5xl">
            C’est noté, {prenom} !
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed">
            Un e-mail de confirmation part vers votre boîte, avec le lien de la visio. On se voit pendant {rdv.duration} minutes sur Google Meet.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" onClick={() => telechargerIcs(rdv)} className="bouton px-6 py-3.5 text-lg">Ajouter à mon agenda</button>
            {rdv.meeting_link && (
              <a href={rdv.meeting_link} target="_blank" rel="noopener noreferrer" className="bouton-2 px-6 py-3.5 text-lg">Lien de la visio</a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
