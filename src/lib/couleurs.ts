/**
 * Couleurs de la marque (habillage 2027).
 * Le CMS renvoie encore les teintes de l'ancienne charte pour les catégories :
 * on les traduit ici, sans toucher à la base.
 */
const TRADUCTION: Record<string, { fond: string; encre: string }> = {
  '#ff2d55': { fond: '#e8442e', encre: '#ffffff' },
  '#7928ca': { fond: '#4a1942', encre: '#fff1dc' },
  '#00d4ff': { fond: '#1f7a5c', encre: '#ffffff' },
  '#ff9500': { fond: '#f2a900', encre: '#4a1942' },
  '#f59e0b': { fond: '#f2a900', encre: '#4a1942' },
  '#22c55e': { fond: '#1f7a5c', encre: '#ffffff' },
  '#ec4899': { fond: '#ff7a59', encre: '#4a1942' },
};

/** Fond et encre d'une étiquette de catégorie, prêts à passer dans `style`. */
export function couleurEtiquette(teinte?: string | null) {
  const c = TRADUCTION[(teinte || '').toLowerCase()] ?? { fond: '#4a1942', encre: '#fff1dc' };
  return { backgroundColor: c.fond, color: c.encre };
}

const SURFACES: Record<string, string> = {
  '#e8442e': 's-corail',
  '#ff7a59': 's-corail',
  '#1f7a5c': 's-vert',
  '#f2a900': 's-moutarde',
};

/** Grande bande de couleur assortie à la catégorie (voir marque-2027.css). */
export function surfaceCategorie(teinte?: string | null) {
  return SURFACES[couleurEtiquette(teinte).backgroundColor] ?? 's-nuit';
}
