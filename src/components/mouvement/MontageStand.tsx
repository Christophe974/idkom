import s from './mouvement.module.css';

/* Dessin en perspective isométrique : 1 mètre = 60 unités, x part vers la droite, y vers la gauche. */
const M = 60;
const iso = (x: number, y: number, z = 0) => `${((x - y) * 0.866 * M).toFixed(1)},${((x + y) * 0.5 * M - z * M).toFixed(1)}`;
const face = (...p: [number, number, number?][]) => p.map(([x, y, z]) => iso(x, y, z)).join(' ');
const LARGE = 6, PROFOND = 3, HAUT = 2.5;

/** Moment d'entrée d'une pièce, en pourcentage du défilement de la scène. */
const quand = (a: number, duree = 7) => ({ '--a': `${a.toFixed(1)}%`, '--b': `${(a + duree).toFixed(1)}%` }) as React.CSSProperties;

function Bloc({ x, y, z = 0, l, p, h, tons }: { x: number; y: number; z?: number; l: number; p: number; h: number; tons: [string, string, string] }) {
  const X = x + l, Y = y + p, Z = z + h;
  return (
    <>
      <polygon points={face([x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z])} fill={tons[1]} />
      <polygon points={face([X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z])} fill={tons[2]} />
      <polygon points={face([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z])} fill={tons[0]} />
    </>
  );
}

function Visiteur({ x, y, corps, tete, a }: { x: number; y: number; corps: string; tete: string; a: number }) {
  const [cx, cy] = iso(x, y).split(',').map(Number);
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <g className={s.surgit} style={quand(a, 4)}>
        <ellipse cx="0" cy="0" rx="17" ry="7" fill="#000" opacity="0.22" />
        <path d="M-15 -4V-48A15 15 0 0 1 15 -48V-4A15 6 0 0 1 -15 -4Z" fill={corps} />
        <circle cx="0" cy="-77" r="13" fill={tete} />
      </g>
    </g>
  );
}

const LOGO = [
  ['#e8442e', 'M0.5 28A5.5 5.5 0 0 1 11.5 28L11.5 50A5.5 5.5 0 0 1 0.5 50Z'],
  ['#f2a900', 'M4.802 -0.389L10.671 0.859A3.5 3.5 0 0 1 13.367 5.01L12.119 10.879A3.5 3.5 0 0 1 7.968 13.575L2.099 12.327A3.5 3.5 0 0 1 -0.597 8.176L0.651 2.307A3.5 3.5 0 0 1 4.802 -0.389Z'],
  ['#4a1942', 'M43.341 5.742A5.5 5.5 0 0 1 54.326 5.167L56.629 49.106A5.5 5.5 0 0 1 51.424 54.887L29.454 56.038A5.5 5.5 0 0 1 23.674 50.833L22.523 28.864A5.5 5.5 0 0 1 27.727 23.083L44.205 22.22ZM35.293 33.702A1.5 1.5 0 0 0 33.874 35.278L34.293 43.267A1.5 1.5 0 0 0 35.869 44.687L43.858 44.268A1.5 1.5 0 0 0 45.278 42.692L44.859 34.703A1.5 1.5 0 0 0 43.282 33.283Z'],
  ['#f2a900', 'M66.5 6A5.5 5.5 0 0 1 77.5 6L77.5 29.486L91.17 21.284A5.5 5.5 0 0 1 96.83 30.716L84.69 38L96.83 45.284A5.5 5.5 0 0 1 91.17 54.716L77.5 46.514L77.5 50A5.5 5.5 0 0 1 66.5 50Z'],
  ['#ff7a59', 'M117.178 21.773L139.124 23.308A5.5 5.5 0 0 1 144.227 29.178L142.692 51.124A5.5 5.5 0 0 1 136.822 56.227L114.876 54.692A5.5 5.5 0 0 1 109.773 48.822L111.308 26.876A5.5 5.5 0 0 1 117.178 21.773ZM123.393 33.234A1.5 1.5 0 0 0 121.792 34.626L121.234 42.607A1.5 1.5 0 0 0 122.626 44.208L130.607 44.766A1.5 1.5 0 0 0 132.208 43.374L132.766 35.393A1.5 1.5 0 0 0 131.374 33.792Z'],
  ['#1f7a5c', 'M154.5 28A5.5 5.5 0 0 1 160 22.5L200 22.5A5.5 5.5 0 0 1 205.5 28L205.5 50A5.5 5.5 0 0 1 194.5 50L194.5 33.5L185.5 33.5L185.5 50A5.5 5.5 0 0 1 174.5 50L174.5 33.5L165.5 33.5L165.5 50A5.5 5.5 0 0 1 154.5 50Z'],
];

const ETAPES = [
  { titre: 'Un sol nu.', texte: 'Six mètres sur trois, et rien dessus. On commence toujours comme ça.', a: 0, b: 20 },
  { titre: 'Les cadres montent.', texte: 'Un cadre, puis un autre. La même structure resservira au salon suivant.', a: 20, b: 41 },
  { titre: 'Les murs prennent vos couleurs.', texte: 'Le visuel se tend d’un bout à l’autre. On voit votre nom depuis l’allée.', a: 41, b: 59 },
  { titre: 'Le comptoir, l’écran, les détails.', texte: 'De quoi accueillir, de quoi montrer, de quoi s’asseoir deux minutes.', a: 59, b: 75 },
  { titre: 'La lumière. Et du monde.', texte: 'Vous arrivez le matin, tout est prêt. Il ne manque que votre premier visiteur.', a: 75, b: 100 },
];

/**
 * Un stand qui se monte pièce par pièce au fil du défilement.
 * Tout est en CSS (animations liées au défilement) : aucun script. Un navigateur
 * ancien, ou réglé sur « moins d'animations », voit le stand fini et les étapes en liste.
 */
export default function MontageStand({ titre = 'Votre stand, monté sous vos yeux' }: { titre?: string }) {
  const dalles = Array.from({ length: LARGE * PROFOND }, (_, i) => [i % LARGE, Math.floor(i / LARGE)] as const);
  const cadres = [
    ...Array.from({ length: PROFOND }, (_, i) => ({ mur: 'g' as const, i: PROFOND - 1 - i })),
    ...Array.from({ length: LARGE }, (_, i) => ({ mur: 'd' as const, i })),
  ];
  const pan = (mur: 'g' | 'd', i: number) =>
    mur === 'd' ? face([i, 0, 0], [i + 1, 0, 0], [i + 1, 0, HAUT], [i, 0, HAUT]) : face([0, i, 0], [0, i + 1, 0], [0, i + 1, HAUT], [0, i, HAUT]);

  return (
    <section className={s.montage} data-immobile aria-label={titre}>
      <div className={s.montageScene}>
        <div className={s.montageCadre}>
          <div className={s.montageTexte}>
            <h2 className="text-xl md:text-2xl font-bold">{titre}</h2>
            <ol className={s.montageEtapes}>
              {ETAPES.map((e, i) => (
                <li key={e.titre} className={i === ETAPES.length - 1 ? s.etapeFin : s.etape} style={{ '--a': `${e.a}%`, '--b': `${e.b}%` } as React.CSSProperties}>
                  <p className="titre text-4xl md:text-6xl font-bold leading-[1.02]">{e.titre}</p>
                  <p className="mt-3 md:mt-5 text-lg md:text-xl leading-relaxed max-w-md">{e.texte}</p>
                </li>
              ))}
            </ol>
          </div>

          <svg viewBox="-190 -205 535 520" className={s.montageDessin} aria-hidden="true">
            <defs>
              <linearGradient id="faisceau" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffe9a8" stopOpacity="0.85" />
                <stop offset="1" stopColor="#ffe9a8" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Le sol, dalle par dalle */}
            {dalles.map(([x, y]) => (
              <polygon key={`${x}-${y}`} className={s.pose} style={quand(1 + (x + y) * 1.5 + y * 0.6, 6)} points={face([x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1])} fill={(x + y) % 2 ? '#1f7a5c' : '#2b8c6b'} />
            ))}

            {/* Les cadres en aluminium */}
            {cadres.map((c, n) => (
              <g key={`c${c.mur}${c.i}`} className={s.tombe} style={quand(20 + n * 1.8, 6)}>
                <polygon points={pan(c.mur, c.i)} fill="#ffffff" fillOpacity="0.14" stroke="#4a1942" strokeWidth="6" strokeLinejoin="round" />
                <polygon points={pan(c.mur, c.i)} fill="none" stroke="#e9dccb" strokeWidth="3" strokeLinejoin="round" />
              </g>
            ))}

            {/* Les visuels */}
            {cadres.map((c, n) => (
              <polygon key={`v${c.mur}${c.i}`} className={s.tendu} style={quand(41 + n * 1.2, 5)} points={pan(c.mur, c.i)} fill={c.mur === 'g' ? '#ff7a59' : '#fff1dc'} stroke={c.mur === 'g' ? '#ff7a59' : '#fff1dc'} strokeWidth="1.5" />
            ))}
            <g transform={`matrix(1.06 0.612 0 1.22 ${(0.55 * 0.866 * M).toFixed(1)} ${(0.55 * 0.5 * M - 2 * M).toFixed(1)})`}>
              {LOGO.map(([teinte, d], i) => (
                <path key={i} d={d} fill={teinte} className={s.tombe} style={quand(52 + i * 0.9, 4)} />
              ))}
            </g>

            {/* L'écran, sur le mur de gauche */}
            <g className={s.tendu} style={quand(60, 5)}>
              <polygon points={face([0, 0.45, 0.75], [0, 2.55, 0.75], [0, 2.55, 2.05], [0, 0.45, 2.05])} fill="#1f0a1b" />
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const y = 2.3 - i * 0.31;
                const h = [0.5, 0.9, 0.65, 1.02, 0.4, 0.78][i];
                return <polygon key={i} className={s.barre} style={{ animationDelay: `${i * -0.37}s` }} points={face([0, y, 0.87], [0, y - 0.2, 0.87], [0, y - 0.2, 0.87 + h], [0, y, 0.87 + h])} fill={['#ff5a40', '#f2a900', '#fff1dc', '#ff8f73', '#3fae88', '#f2a900'][i]} />;
              })}
            </g>

            {/* Le mobilier */}
            <g className={s.pose} style={quand(63, 5)}><Bloc x={5.3} y={0.35} l={0.5} p={0.14} h={1.9} tons={['#ff7a59', '#e8442e', '#b93220']} /></g>
            <Visiteur x={3.9} y={1.15} corps="#1f7a5c" tete="#f1c7a3" a={82} />
            <g className={s.pose} style={quand(66, 5)}>
              <Bloc x={3.1} y={1.55} l={1.7} p={0.55} h={0.98} tons={['#6b2a60', '#4a1942', '#371131']} />
              <polygon points={face([3.35, 2.1, 0.3], [4.55, 2.1, 0.3], [4.55, 2.1, 0.68], [3.35, 2.1, 0.68])} fill="#f2a900" />
            </g>
            <g className={s.pose} style={quand(69, 5)}>
              <Bloc x={0.55} y={2.3} l={0.34} p={0.34} h={0.36} tons={['#ffc344', '#f2a900', '#c98b00']} />
              <g transform={`translate(${iso(0.72, 2.47, 0.36).replace(',', ' ')})`} fill="#3fae88">
                <ellipse cx="-9" cy="-20" rx="7" ry="21" transform="rotate(-24)" /><ellipse cx="9" cy="-20" rx="7" ry="21" transform="rotate(24)" /><ellipse cx="0" cy="-27" rx="7" ry="25" fill="#57c39d" />
              </g>
            </g>

            {/* La lumière */}
            {[0.8, 2.3, 3.8, 5.3].map((x, i) => (
              <g key={x} className={s.allume} style={quand(76 + i * 1.3, 2.5)}>
                <polygon points={face([x, 0.25, HAUT + 0.12], [x - 0.75, 1.5, 0], [x + 0.75, 1.2, 0])} fill="url(#faisceau)" />
                <polygon points={face([x - 0.13, 0.1, HAUT + 0.05], [x + 0.13, 0.1, HAUT + 0.05], [x + 0.13, 0.3, HAUT + 0.2], [x - 0.13, 0.3, HAUT + 0.2])} fill="#fff1dc" />
              </g>
            ))}

            {/* Et du monde */}
            <Visiteur x={1.6} y={1.75} corps="#e8442e" tete="#8a5a3c" a={84} />
            <Visiteur x={5.5} y={1.7} corps="#ff7a59" tete="#f6d7bd" a={86} />
            <Visiteur x={2.5} y={2.6} corps="#fff1dc" tete="#c98d63" a={88} />
            <Visiteur x={4.4} y={2.75} corps="#f2a900" tete="#f1c7a3" a={90} />
          </svg>
        </div>
      </div>
    </section>
  );
}
