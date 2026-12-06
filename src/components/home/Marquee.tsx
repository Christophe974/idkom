import s from './home.module.css';

const mots = [
  'Soirée western',
  'Blind test géant',
  'Escape game écrit pour vous',
  'Show de lumière',
  'Village Givré',
  'Quiz en direct',
  'Enchères à minuit',
  'Bar à goodies',
  'Assemblée générale',
  'Stands BeMatrix',
];

function Serie({ cachee = false }: { cachee?: boolean }) {
  return (
    <ul className={s.marqueeSerie} aria-hidden={cachee || undefined}>
      {mots.map((mot) => (
        <li key={mot} className={s.marqueeMot}>
          {mot}
          <span className={s.marqueeEtoile} aria-hidden="true">✦</span>
        </li>
      ))}
    </ul>
  );
}

/** Bandeau qui défile sous le haut de page : ce qu'on joue, monte et allume. */
export default function Marquee() {
  return (
    <div className={s.marquee}>
      <div className={s.marqueePiste}>
        <Serie />
        <Serie cachee />
      </div>
    </div>
  );
}
