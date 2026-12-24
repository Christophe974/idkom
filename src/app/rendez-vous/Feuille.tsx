import { dateEnLettres, majuscule } from '@/lib/formulaire';
import s from './rendezvous.module.css';

/** La feuille du calendrier, arrachée au jour choisi. */
export default function Feuille({ date, heure }: { date: string; heure: string }) {
  return (
    <div className={s.feuille}>
      <p className="titre py-2 text-xl font-bold">{majuscule(dateEnLettres(date, { month: 'long' }))}</p>
      <div className="px-4 pb-5 pt-3">
        <p className="text-lg font-semibold">{majuscule(dateEnLettres(date, { weekday: 'long' }))}</p>
        <p className="titre text-7xl font-bold leading-none">{Number(date.slice(8))}</p>
        <p className="titre mt-2 text-2xl font-bold">à {heure}</p>
      </div>
    </div>
  );
}
