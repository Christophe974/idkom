/** Petits dessins en cubes, dans l'esprit du logo. Une lettre par cube : X et J sont les deux teintes. */
const DESSINS = {
  chapeau: { grille: ['J..J..J', 'XX.X.XX', 'XXXXXXX', 'XXXXXXX'], x: '#ff8f73', j: '#f2a900' },
  equipe: { grille: ['.J...J.', 'XXX.XXX', 'XXX.XXX', 'X.X.X.X'], x: '#e8442e', j: '#4a1942' },
  note: { grille: ['..XXXX', '..X..X', '..X..X', '.JJ.JJ', '.JJ.JJ'], x: '#4a1942', j: '#e8442e' },
  cadeau: { grille: ['.J.J.', 'XXJXX', 'XXJXX', 'XXJXX'], x: '#fff1dc', j: '#f2a900' },
  stand: { grille: ['JJJJJJ', 'X....X', 'X.JJ.X', 'X.XX.X'], x: '#1f7a5c', j: '#f2a900' },
  porteCle: { grille: ['.JJJ.', '.J.J.', '..J..', 'XXXXX', 'XXXXX', '.XXX.'], x: '#ff7a59', j: '#4a1942' },
  ecran: { grille: ['XXXXXX', 'XJJJJX', 'XJJJJX', 'XXXXXX', '..XX..'], x: '#4a1942', j: '#f2a900' },
  idee: { grille: ['XXX', '..X', '.XX', '...', '.J.'], x: '#1f7a5c', j: '#e8442e' },
} as const;

export type NomPicto = keyof typeof DESSINS;

export default function Picto({ nom, className = '' }: { nom: NomPicto; className?: string }) {
  const { grille, x, j } = DESSINS[nom];
  return (
    <svg viewBox={`0 0 ${grille[0].length * 11 - 1} ${grille.length * 11 - 1}`} className={className} aria-hidden="true">
      {grille.flatMap((ligne, r) =>
        [...ligne].map((c, k) =>
          c === '.' ? null : <rect key={`${r}-${k}`} x={k * 11} y={r * 11} width="10" height="10" rx="3" fill={c === 'J' ? j : x} />
        )
      )}
    </svg>
  );
}
