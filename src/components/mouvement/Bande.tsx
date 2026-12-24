import s from './mouvement.module.css';

/** Deux lignes de très gros mots qui se croisent au rythme du défilement. */
export default function Bande() {
  return (
    <section className={s.bande} data-immobile>
      <p className={`titre ${s.bandeLigne}`}>
        <span className="text-tomate">On écrit.</span> <span className="text-vert">On fabrique.</span> <span className="text-aubergine">On installe.</span>
      </p>
      <p className={`titre ${s.bandeLigne} ${s.bandeRetour}`}>
        <span className="text-moutarde">On allume.</span> <span className="text-corail">On anime.</span> <span className="text-aubergine">On range.</span>
      </p>
    </section>
  );
}

/** Le camion de l'atelier traverse l'écran pendant qu'on fait défiler la section. */
export function Camion() {
  return (
    <div className={s.route} aria-hidden="true">
      <svg viewBox="0 0 250 112" className={s.camion}>
        <path d="M8 18A12 12 0 0 1 20 6H160Q178 6 188 20L206 48L232 56Q242 59 242 70V92H8Z" fill="#4a1942" />
        <path d="M168 18H172Q180 18 186 27L198 47H168Z" fill="#9fdcf0" />
        <g transform="translate(24 24) scale(0.6)">
          {[['#ff5a40', 'M0.5 28A5.5 5.5 0 0 1 11.5 28L11.5 50A5.5 5.5 0 0 1 0.5 50Z'], ['#f2a900', 'M1 1H12V12H1Z'], ['#fff1dc', 'M43.341 5.742A5.5 5.5 0 0 1 54.326 5.167L56.629 49.106A5.5 5.5 0 0 1 51.424 54.887L29.454 56.038A5.5 5.5 0 0 1 23.674 50.833L22.523 28.864A5.5 5.5 0 0 1 27.727 23.083L44.205 22.22ZM35.293 33.702A1.5 1.5 0 0 0 33.874 35.278L34.293 43.267A1.5 1.5 0 0 0 35.869 44.687L43.858 44.268A1.5 1.5 0 0 0 45.278 42.692L44.859 34.703A1.5 1.5 0 0 0 43.282 33.283Z'], ['#f2a900', 'M66.5 6A5.5 5.5 0 0 1 77.5 6L77.5 29.486L91.17 21.284A5.5 5.5 0 0 1 96.83 30.716L84.69 38L96.83 45.284A5.5 5.5 0 0 1 91.17 54.716L77.5 46.514L77.5 50A5.5 5.5 0 0 1 66.5 50Z'], ['#ff8f73', 'M117.178 21.773L139.124 23.308A5.5 5.5 0 0 1 144.227 29.178L142.692 51.124A5.5 5.5 0 0 1 136.822 56.227L114.876 54.692A5.5 5.5 0 0 1 109.773 48.822L111.308 26.876A5.5 5.5 0 0 1 117.178 21.773ZM123.393 33.234A1.5 1.5 0 0 0 121.792 34.626L121.234 42.607A1.5 1.5 0 0 0 122.626 44.208L130.607 44.766A1.5 1.5 0 0 0 132.208 43.374L132.766 35.393A1.5 1.5 0 0 0 131.374 33.792Z'], ['#3fae88', 'M154.5 28A5.5 5.5 0 0 1 160 22.5L200 22.5A5.5 5.5 0 0 1 205.5 28L205.5 50A5.5 5.5 0 0 1 194.5 50L194.5 33.5L185.5 33.5L185.5 50A5.5 5.5 0 0 1 174.5 50L174.5 33.5L165.5 33.5L165.5 50A5.5 5.5 0 0 1 154.5 50Z']].map(([c, d]) => <path key={d} d={d} fill={c} />)}
        </g>
        <rect x="233" y="66" width="10" height="10" rx="3" fill="#ffd98a" />
        {[56, 194].map((x) => (
          <g key={x}><circle cx={x} cy="92" r="18" fill="#1f0a1b" /><circle className={s.roue} cx={x} cy="92" r="9" fill="none" stroke="#fff1dc" strokeWidth="5" strokeDasharray="7 7.1" /></g>
        ))}
      </svg>
    </div>
  );
}
