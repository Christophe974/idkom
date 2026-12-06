// Illustrations animées des machines de l'atelier (SVG + animations natives, sans script).
// Ce sont des dessins, pas des photos : chaque machine est évoquée par son geste.

const ROSE = '#ff2d55';
const VIOLET = '#7928ca';
const CYAN = '#00d4ff';
const JAUNE = '#ffd166';
const TRAIT = '#5a5a66';
const CORPS = '#17171c';

export type MachineKind = 'u1' | 'a1' | 'f2' | 'f1' | 'o1' | 'presse';

const svgProps = {
  viewBox: '0 0 320 180',
  className: 'w-full h-full',
  role: 'img' as const,
  fill: 'none',
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

/** Snapmaker U1 : quatre têtes garées, une qui travaille, la pièce monte en quatre couleurs. */
function ArtU1() {
  const tetes = [ROSE, VIOLET, CYAN, JAUNE];
  return (
    <svg {...svgProps} aria-label="Imprimante 3D à quatre têtes en train d'imprimer une pièce en quatre couleurs">
      <rect x="70" y="14" width="180" height="152" rx="12" fill={CORPS} stroke={TRAIT} strokeWidth="1.5" />
      <rect x="82" y="26" width="156" height="14" rx="4" fill="#0e0e12" stroke={TRAIT} strokeWidth="1" />
      {tetes.map((c, i) => (
        <rect key={c} x={96 + i * 36} y="29" width="20" height="10" rx="2.5" fill={c} opacity={i === 0 ? 0.25 : 0.95} />
      ))}
      {/* plateau */}
      <rect x="100" y="142" width="120" height="6" rx="3" fill="#2a2a33" />
      {/* pièce en quatre couleurs */}
      {tetes.map((c, i) => (
        <rect key={c} x="128" y={132 - i * 10} width="64" height="10" rx="2" fill={c} opacity="0">
          <animate
            attributeName="opacity"
            dur="8s"
            repeatCount="indefinite"
            values="0;0;1;1;0"
            keyTimes={`0;${0.08 + i * 0.18};${0.2 + i * 0.18};0.94;1`}
          />
        </rect>
      ))}
      {/* portique + tête active */}
      <g>
        <animateTransform attributeName="transform" type="translate" dur="8s" repeatCount="indefinite" values="0 0;0 -40;0 -40;0 0" keyTimes="0;0.74;0.94;1" />
        <rect x="84" y="118" width="152" height="4" rx="2" fill={TRAIT} />
        <g>
          <animateTransform attributeName="transform" type="translate" dur="1.4s" repeatCount="indefinite" values="-28 0;28 0;-28 0" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" />
          <rect x="150" y="108" width="20" height="16" rx="3" fill={ROSE} />
          <path d="M156 124 L160 131 L164 124 Z" fill="#d4d4d8" />
          <circle cx="160" cy="132" r="5" fill={ROSE} opacity="0.5">
            <animate attributeName="r" dur="0.7s" repeatCount="indefinite" values="3;7;3" />
          </circle>
        </g>
      </g>
    </svg>
  );
}

/** Bambu Lab A1 : le plateau va et vient, les quatre bobines tournent à côté. */
function ArtA1() {
  const bobines = [ROSE, '#ff7a1a', '#1e63d6', CYAN];
  return (
    <svg {...svgProps} aria-label="Imprimante 3D à plateau mobile avec ses quatre bobines">
      {/* colonne et bras */}
      <rect x="66" y="22" width="12" height="134" rx="4" fill={CORPS} stroke={TRAIT} strokeWidth="1.5" />
      <rect x="60" y="150" width="150" height="10" rx="4" fill={CORPS} stroke={TRAIT} strokeWidth="1.5" />
      <rect x="72" y="60" width="128" height="8" rx="4" fill={CORPS} stroke={TRAIT} strokeWidth="1.5" />
      <g>
        <animateTransform attributeName="transform" type="translate" dur="1.8s" repeatCount="indefinite" values="-22 0;26 0;-22 0" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" />
        <rect x="124" y="52" width="24" height="26" rx="4" fill="#26262e" stroke={TRAIT} strokeWidth="1.2" />
        <path d="M131 78 L136 86 L141 78 Z" fill="#d4d4d8" />
        <circle cx="136" cy="88" r="4" fill="#ff7a1a" opacity="0.6">
          <animate attributeName="r" dur="0.7s" repeatCount="indefinite" values="2.5;6;2.5" />
        </circle>
      </g>
      {/* plateau qui coulisse, avec la boîte dessus */}
      <g>
        <animateTransform attributeName="transform" type="translate" dur="2.6s" repeatCount="indefinite" values="10 0;-10 0;10 0" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" />
        <rect x="88" y="138" width="110" height="7" rx="3" fill="#2f2f39" />
        <rect x="112" y="104" width="62" height="34" rx="4" fill="#1e63d6" />
        <rect x="112" y="104" width="62" height="9" rx="4" fill="#2b74ea" />
        <rect x="124" y="118" width="38" height="3" rx="1.5" fill="#ff7a1a" />
        <rect x="130" y="125" width="26" height="3" rx="1.5" fill="#ff7a1a" opacity="0.7" />
      </g>
      {/* les quatre bobines */}
      {bobines.map((c, i) => {
        const cx = 240 + (i % 2) * 40;
        const cy = 62 + Math.floor(i / 2) * 50;
        return (
          <g key={c}>
            <circle cx={cx} cy={cy} r="17" fill={CORPS} stroke={c} strokeWidth="5" />
            <g>
              <animateTransform attributeName="transform" type="rotate" dur={`${5 + i}s`} repeatCount="indefinite" from={`0 ${cx} ${cy}`} to={`360 ${cx} ${cy}`} />
              <path d={`M${cx - 9} ${cy} H${cx + 9} M${cx} ${cy - 9} V${cy + 9}`} stroke={TRAIT} strokeWidth="1.5" />
            </g>
            <circle cx={cx} cy={cy} r="3" fill={TRAIT} />
          </g>
        );
      })}
      <path d="M223 62 C200 40 170 44 148 54" stroke={TRAIT} strokeWidth="1" strokeDasharray="3 4" />
    </svg>
  );
}

/** xTool F2 Ultra UV : le faisceau violet trace un motif dans le bois, la planche avance sur le tapis. */
function ArtF2() {
  const etoile = 'M160 106 l6 12 13 2 -9.5 9 2.5 13 -12 -6.5 -12 6.5 2.5 -13 -9.5 -9 13 -2 z';
  return (
    <svg {...svgProps} aria-label="Laser fermé qui grave une étoile dans une planche de bois posée sur un tapis roulant">
      <rect x="92" y="10" width="136" height="80" rx="12" fill={CORPS} stroke={TRAIT} strokeWidth="1.5" />
      <rect x="104" y="22" width="112" height="44" rx="6" fill="#221433" stroke={VIOLET} strokeWidth="1" opacity="0.9" />
      <rect x="146" y="66" width="28" height="12" rx="3" fill="#26262e" stroke={TRAIT} strokeWidth="1" />
      <circle cx="204" cy="78" r="2.5" fill={VIOLET}>
        <animate attributeName="opacity" dur="1.2s" repeatCount="indefinite" values="1;0.2;1" />
      </circle>
      {/* tapis */}
      <rect x="34" y="150" width="252" height="12" rx="6" fill={CORPS} stroke={TRAIT} strokeWidth="1.5" />
      {[52, 106, 160, 214, 268].map((x) => (
        <g key={x}>
          <animateTransform attributeName="transform" type="rotate" dur="3s" repeatCount="indefinite" from={`0 ${x} 156`} to={`360 ${x} 156`} />
          <path d={`M${x - 3} 156 H${x + 3}`} stroke={TRAIT} strokeWidth="1.5" />
        </g>
      ))}
      {/* planche */}
      <rect x="96" y="100" width="128" height="50" rx="5" fill="#d9b382" />
      <path d="M104 112 H216 M104 138 H216" stroke="#c49a66" strokeWidth="1" />
      <path d={etoile} stroke="#5b3a1a" strokeWidth="2.2" strokeDasharray="120" strokeDashoffset="120">
        <animate attributeName="stroke-dashoffset" dur="6s" repeatCount="indefinite" values="120;0;0;120" keyTimes="0;0.7;0.94;1" />
      </path>
      {/* faisceau */}
      <g>
        <animateTransform attributeName="transform" type="translate" dur="1.1s" repeatCount="indefinite" values="-14 0;14 0;-14 0" />
        <path d="M160 78 V122" stroke={VIOLET} strokeWidth="2.5">
          <animate attributeName="opacity" dur="0.25s" repeatCount="indefinite" values="1;0.55;1" />
        </path>
        <circle cx="160" cy="124" r="5" fill="#c084fc">
          <animate attributeName="r" dur="0.5s" repeatCount="indefinite" values="3;7;3" />
          <animate attributeName="opacity" dur="0.5s" repeatCount="indefinite" values="0.9;0.4;0.9" />
        </circle>
      </g>
    </svg>
  );
}

/** xTool F1 Lite : la petite verte, qui grave un prénom en quelques secondes. */
function ArtF1() {
  const VERT = '#2fd3a4';
  return (
    <svg {...svgProps} aria-label="Petit laser vert portable qui grave un prénom sur une étiquette en bois">
      <rect x="198" y="26" width="10" height="120" rx="4" fill={CORPS} stroke={TRAIT} strokeWidth="1.5" />
      <rect x="76" y="146" width="168" height="10" rx="5" fill={CORPS} stroke={TRAIT} strokeWidth="1.5" />
      <rect x="112" y="18" width="92" height="56" rx="14" fill={VERT} />
      <rect x="112" y="18" width="92" height="20" rx="10" fill="#5fe6bf" opacity="0.7" />
      <rect x="142" y="74" width="32" height="8" rx="3" fill="#1c8f6e" />
      <circle cx="190" cy="32" r="3" fill="#0b3d2f" />
      {/* cône de lumière */}
      <path d="M150 82 L122 122 H194 L166 82 Z" fill={VERT} opacity="0.14">
        <animate attributeName="opacity" dur="0.4s" repeatCount="indefinite" values="0.1;0.22;0.1" />
      </path>
      {/* étiquette en bois */}
      <rect x="96" y="112" width="124" height="34" rx="8" fill="#d9b382" />
      <circle cx="108" cy="129" r="3.5" fill="#0c0c10" />
      <clipPath id="f1-prenom">
        <rect x="118" y="112" width="0" height="34">
          <animate attributeName="width" dur="5s" repeatCount="indefinite" values="0;96;96;0" keyTimes="0;0.55;0.92;1" />
        </rect>
      </clipPath>
      <text x="164" y="137" textAnchor="middle" fontSize="22" fontWeight="700" fill="#5b3a1a" clipPath="url(#f1-prenom)" style={{ fontFamily: 'Space Grotesk, system-ui, sans-serif' }}>
        Léa
      </text>
      <circle cy="128" r="4" fill="#eafff8">
        <animate attributeName="cx" dur="5s" repeatCount="indefinite" values="118;214;214;118" keyTimes="0;0.55;0.92;1" />
        <animate attributeName="opacity" dur="5s" repeatCount="indefinite" values="1;1;0;0" keyTimes="0;0.55;0.6;1" />
      </circle>
    </svg>
  );
}

/** xTool O1 Omni : le chariot passe, la couleur se dépose sur l'objet. */
function ArtO1() {
  return (
    <svg {...svgProps} aria-label="Imprimante à plat dont le chariot dépose une image en couleur sur un objet">
      <defs>
        <linearGradient id="o1-image" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={ROSE} />
          <stop offset="0.5" stopColor={VIOLET} />
          <stop offset="1" stopColor={CYAN} />
        </linearGradient>
        <clipPath id="o1-depot">
          <rect x="112" y="92" width="0" height="56">
            <animate attributeName="width" dur="6s" repeatCount="indefinite" values="0;96;96;0" keyTimes="0;0.6;0.93;1" />
          </rect>
        </clipPath>
      </defs>
      <rect x="44" y="132" width="232" height="30" rx="10" fill={CORPS} stroke={TRAIT} strokeWidth="1.5" />
      <rect x="56" y="28" width="208" height="34" rx="10" fill={CORPS} stroke={TRAIT} strokeWidth="1.5" />
      <rect x="56" y="62" width="10" height="70" fill={CORPS} stroke={TRAIT} strokeWidth="1.5" />
      <rect x="254" y="62" width="10" height="70" fill={CORPS} stroke={TRAIT} strokeWidth="1.5" />
      {[CYAN, ROSE, JAUNE, '#e4e4e7'].map((c, i) => (
        <circle key={c} cx={76 + i * 13} cy="45" r="4" fill={c} />
      ))}
      {/* objet : blanc, puis en couleur */}
      <rect x="112" y="92" width="96" height="40" rx="8" fill="#e9e9ee" />
      <g clipPath="url(#o1-depot)">
        <rect x="112" y="92" width="96" height="40" rx="8" fill="url(#o1-image)" />
        <circle cx="186" cy="106" r="7" fill="#fff3c4" />
        <path d="M112 132 L140 108 L158 124 L172 114 L208 132 Z" fill="#0c0c10" opacity="0.35" />
      </g>
      {/* chariot */}
      <g>
        <animateTransform attributeName="transform" type="translate" dur="6s" repeatCount="indefinite" values="0 0;96 0;96 0;0 0" keyTimes="0;0.6;0.93;1" />
        <rect x="100" y="56" width="24" height="26" rx="5" fill="#26262e" stroke={CYAN} strokeWidth="1.2" />
        <path d="M112 82 V92" stroke={CYAN} strokeWidth="2" opacity="0.8">
          <animate attributeName="opacity" dur="0.3s" repeatCount="indefinite" values="0.9;0.3;0.9" />
        </path>
      </g>
    </svg>
  );
}

/** Presse à chaud : le plateau descend, le motif reste sur le tee-shirt. */
function ArtPresse() {
  const tee = 'M118 62 L142 50 C148 60 172 60 178 50 L202 62 L218 86 L200 96 L194 88 V150 H126 V88 L120 96 L102 86 Z';
  return (
    <svg {...svgProps} aria-label="Presse à chaud qui descend sur un tee-shirt et y laisse un motif en forme de cœur">
      <rect x="84" y="152" width="152" height="10" rx="5" fill={CORPS} stroke={TRAIT} strokeWidth="1.5" />
      <path d={tee} fill="#ececf1" stroke="#c9c9d2" strokeWidth="1.2" />
      {/* motif */}
      <path d="M160 128 C140 114 142 98 152 98 C157 98 160 103 160 106 C160 103 163 98 168 98 C178 98 180 114 160 128 Z" fill={ROSE} opacity="0">
        <animate attributeName="opacity" dur="6s" repeatCount="indefinite" values="0;0;1;1;0" keyTimes="0;0.42;0.5;0.94;1" />
      </path>
      {/* chaleur */}
      {[136, 160, 184].map((x, i) => (
        <path key={x} d={`M${x} 84 c-5 -6 5 -10 0 -16`} stroke={CYAN} strokeWidth="1.6" opacity="0">
          <animate attributeName="opacity" dur="6s" repeatCount="indefinite" values="0;0;0.9;0;0" keyTimes={`0;${0.44 + i * 0.03};${0.52 + i * 0.03};${0.66 + i * 0.03};1`} />
          <animateTransform attributeName="transform" type="translate" dur="6s" repeatCount="indefinite" values="0 0;0 0;0 -14;0 -14" keyTimes="0;0.44;0.7;1" />
        </path>
      ))}
      {/* plateau chauffant */}
      <g>
        <animateTransform attributeName="transform" type="translate" dur="6s" repeatCount="indefinite" values="0 0;0 62;0 62;0 0;0 0" keyTimes="0;0.2;0.4;0.52;1" calcMode="spline" keySplines="0.5 0 0.5 1;0 0 1 1;0.5 0 0.5 1;0 0 1 1" />
        <path d="M160 6 V24" stroke={TRAIT} strokeWidth="5" />
        <rect x="136" y="2" width="48" height="8" rx="4" fill={TRAIT} />
        <rect x="112" y="24" width="96" height="16" rx="5" fill="#26262e" stroke={CYAN} strokeWidth="1.2" />
        <rect x="118" y="40" width="84" height="4" rx="2" fill="#ff7a1a" opacity="0.85" />
      </g>
    </svg>
  );
}

export default function MachineArt({ kind }: { kind: MachineKind }) {
  switch (kind) {
    case 'u1':
      return <ArtU1 />;
    case 'a1':
      return <ArtA1 />;
    case 'f2':
      return <ArtF2 />;
    case 'f1':
      return <ArtF1 />;
    case 'o1':
      return <ArtO1 />;
    case 'presse':
      return <ArtPresse />;
  }
}

/** Grande scène du haut de page : un porte-clé goutte qui s'imprime couche après couche. */
export function HeroStage() {
  const goutte = 'M260 150 C292 150 332 236 332 272 A72 60 0 0 1 188 272 C188 236 228 150 260 150 Z M260 168 a10 10 0 1 0 0.01 0 Z';
  return (
    <svg viewBox="0 0 520 440" className="w-full h-full" role="img" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-label="Un porte-clé en forme de goutte qui s'imprime couche après couche">
      <defs>
        <linearGradient id="hero-matiere" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor={ROSE} />
          <stop offset="0.55" stopColor={VIOLET} />
          <stop offset="1" stopColor={CYAN} />
        </linearGradient>
        <linearGradient id="hero-cadre" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={ROSE} stopOpacity="0.8" />
          <stop offset="0.5" stopColor={VIOLET} stopOpacity="0.25" />
          <stop offset="1" stopColor={CYAN} stopOpacity="0.8" />
        </linearGradient>
        <pattern id="hero-couches" width="8" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 4.5 H8" stroke="#000" strokeOpacity="0.22" strokeWidth="1" />
        </pattern>
        <radialGradient id="hero-lueur" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={VIOLET} stopOpacity="0.45" />
          <stop offset="1" stopColor={VIOLET} stopOpacity="0" />
        </radialGradient>
        <clipPath id="hero-pousse">
          <rect x="150" y="332" width="220" height="220">
            <animate attributeName="y" dur="11s" repeatCount="indefinite" values="332;146;146" keyTimes="0;0.74;1" />
          </rect>
        </clipPath>
      </defs>

      <ellipse cx="260" cy="250" rx="220" ry="180" fill="url(#hero-lueur)" />
      {/* châssis */}
      <rect x="70" y="40" width="380" height="350" rx="26" fill="#0d0d11" fillOpacity="0.85" stroke="url(#hero-cadre)" strokeWidth="2" />
      <rect x="92" y="62" width="336" height="18" rx="6" fill="#16161c" stroke={TRAIT} strokeWidth="1" />
      {[ROSE, VIOLET, CYAN, JAUNE].map((c, i) => (
        <rect key={c} x={116 + i * 78} y="65" width="54" height="12" rx="4" fill={c} opacity={i === 1 ? 0.25 : 0.9} />
      ))}
      <path d="M100 96 V352 M420 96 V352" stroke={TRAIT} strokeWidth="3" />
      {/* plateau */}
      <rect x="120" y="334" width="280" height="10" rx="5" fill="#2a2a33" />
      <rect x="120" y="344" width="280" height="4" rx="2" fill="#1a1a20" />

      {/* la pièce */}
      <g>
        <animate attributeName="opacity" dur="11s" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;0.03;0.94;1" />
        <g clipPath="url(#hero-pousse)">
          <path d={goutte} fill="url(#hero-matiere)" fillRule="evenodd" />
          <path d={goutte} fill="url(#hero-couches)" fillRule="evenodd" />
          <path d="M232 262 q28 -34 56 0 M242 276 q18 -22 36 0" stroke="#fff" strokeOpacity="0.85" strokeWidth="7" />
          <circle cx="260" cy="292" r="6" fill="#fff" fillOpacity="0.85" />
        </g>
      </g>

      {/* portique et tête */}
      <g>
        <animateTransform attributeName="transform" type="translate" dur="11s" repeatCount="indefinite" values="0 0;0 -186;0 -186;0 0" keyTimes="0;0.74;0.94;1" />
        <rect x="100" y="306" width="320" height="6" rx="3" fill={TRAIT} />
        <g>
          <animateTransform attributeName="transform" type="translate" dur="1.7s" repeatCount="indefinite" values="-62 0;62 0;-62 0" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" />
          <rect x="240" y="286" width="40" height="30" rx="6" fill={VIOLET} />
          <rect x="246" y="292" width="28" height="6" rx="3" fill="#fff" fillOpacity="0.25" />
          <path d="M252 316 L260 329 L268 316 Z" fill="#e4e4e7" />
          <circle cx="260" cy="331" r="7" fill="#fff" opacity="0.8">
            <animate attributeName="r" dur="0.8s" repeatCount="indefinite" values="4;10;4" />
            <animate attributeName="opacity" dur="0.8s" repeatCount="indefinite" values="0.9;0.25;0.9" />
          </circle>
        </g>
      </g>
    </svg>
  );
}
