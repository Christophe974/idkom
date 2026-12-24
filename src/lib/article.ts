import type { Element, ElementContent, Root, RootContent } from 'hast';

/**
 * Met en page le texte d'un article, sans rien demander à celui qui l'écrit :
 * la structure est déjà dans le Markdown, on la rend visible.
 *
 * - `## Titre`                     → une entrée du sommaire
 * - `**1. Titre.** texte`          → une fiche numérotée (idem `**Étape 1 — Titre**`)
 * - `==phrase==` seule sur sa ligne → une phrase forte ; dans un paragraphe, un coup de surligneur
 * - `**Titre :**` seul sur sa ligne → un sous-titre
 * - `> texte avec un [lien]()`     → un encart de couleur ; sans lien, une citation
 * - `- [ ] chose à faire`          → une case que le lecteur peut cocher
 */

export interface EntreeSommaire {
  id: string;
  titre: string;
}

/** Ancre lisible : « Six gestes courants » → « six-gestes-courants ». */
export function ancre(titre: string): string {
  return titre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Espaces insécables à la française : jamais un « ou un ? tout seul en bout de ligne. */
export function typo(t: string): string {
  return t.replace(/« /g, '«\u00a0').replace(/ (?=[»?!:;%€])/g, '\u00a0');
}

/** `==texte==` n'est pas du Markdown : on le traduit avant l'analyse. */
export function preparer(contenu: string): string {
  return typo(contenu).replace(/\r\n?/g, '\n').replace(/==([^=\n]+)==/g, '<mark>$1</mark>');
}

/** Les grands titres de l'article, dans l'ordre. */
export function sommaire(contenu: string): EntreeSommaire[] {
  const vus = new Map<string, number>();
  return [...contenu.replace(/\r\n?/g, '\n').matchAll(/^##? +(.+)$/gm)].map(([, brut]) => {
    const titre = brut.replace(/==|\*\*|[*_`]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').trim();
    return { id: unique(ancre(titre), vus), titre: typo(titre) };
  });
}

function unique(id: string, vus: Map<string, number>): string {
  const n = (vus.get(id) ?? 0) + 1;
  vus.set(id, n);
  return n === 1 ? id : `${id}-${n}`;
}

type Noeud = Root | RootContent | ElementContent;

function texte(n: Noeud): string {
  if (n.type === 'text') return n.value;
  return 'children' in n ? (n.children as Noeud[]).map(texte).join('') : '';
}

const est = <N extends string>(n: Noeud | undefined, ...noms: N[]): n is Element & { tagName: N } =>
  n?.type === 'element' && (noms as string[]).includes(n.tagName);
const vide = (n: Noeud) => n.type === 'text' && !n.value.trim();

function balise(tagName: string, className: string, children: ElementContent[]): Element {
  return { type: 'element', tagName, properties: className ? { className: [className] } : {}, children };
}

/** Le seul enfant d'un paragraphe, s'il n'en a qu'un. */
function seul(p: Element): ElementContent | undefined {
  const pleins = p.children.filter((c) => !vide(c));
  return pleins.length === 1 ? pleins[0] : undefined;
}

function contient(n: Noeud, nom: string): boolean {
  return est(n, nom) || ('children' in n && (n.children as Noeud[]).some((c) => contient(c, nom)));
}

const NUMERO = /^\s*(?:Étape\s+)?(\d{1,2})(?:\.|\s*[—–-])\s+/;

/** `**1. Titre.** texte` : renvoie le numéro et le paragraphe découpé, sinon rien. */
function etape(p: Element): Element | undefined {
  const [tete, ...suite] = p.children.filter((c, i) => i > 0 || !vide(c));
  if (!est(tete, 'strong')) return;
  const debut = tete.children[0];
  const m = debut?.type === 'text' ? debut.value.match(NUMERO) : null;
  if (!m || debut?.type !== 'text') return;

  const titre: ElementContent[] = [{ type: 'text', value: debut.value.slice(m[0].length) }, ...tete.children.slice(1)];
  const fin = titre[titre.length - 1];
  if (fin.type === 'text') fin.value = fin.value.replace(/(?<!\.)\.\s*$/, '');
  const corps = balise('div', '', [balise('p', 'etape-titre', titre)]);
  if (suite.some((c) => !vide(c))) {
    // « Titre** — texte » : le tiret ne sert plus à rien une fois le texte à la ligne.
    const premier = suite[0];
    if (premier.type === 'text') suite[0] = { type: 'text', value: premier.value.replace(/^\s*[—–]\s*/, '').trimStart() };
    corps.children.push(balise('p', '', suite));
  }
  return balise('div', 'etape', [balise('span', 'etape-numero', [{ type: 'text', value: m[1] }]), corps]);
}

/** Greffon rehype : applique les règles ci-dessus à l'arbre de l'article. */
export function rehypeArticle() {
  return (arbre: Root) => {
    const vus = new Map<string, number>();
    const blocs = arbre.children.filter((n) => !vide(n) && n.type !== 'comment');
    const sortie: RootContent[] = [];
    let ouverte: Element | undefined;

    blocs.forEach((n, i) => {
      // Une fiche numérotée garde les paragraphes et listes qui la suivent, jusqu'au prochain titre.
      const titreSeul = ouverte && (ouverte.children[1] as Element).children.length === 1;

      if (est(n, 'h1', 'h2')) {
        (n as Element).tagName = 'h2';
        n.properties.id = unique(ancre(texte(n)), vus);
      } else if (est(n, 'hr')) {
        ouverte = undefined;
        if (est(blocs[i + 1] as Noeud, 'h1', 'h2')) return;
      } else if (est(n, 'p')) {
        const fiche = etape(n);
        if (fiche) {
          ouverte = fiche;
          sortie.push(fiche);
          return;
        }
        if (titreSeul) {
          (ouverte!.children[1] as Element).children.push(n);
          return;
        }
        const unSeul = seul(n);
        const t = texte(n).trim();
        if (i === 0 && !unSeul) n.properties.className = ['chapeau'];
        else if (est(unSeul, 'strong', 'mark')) n.properties.className = [/:$/.test(t) ? 'sous-titre' : 'phrase'];
        else if (est(unSeul, 'em') && i === blocs.length - 1) n.properties.className = ['signature'];
      } else if (est(n, 'blockquote')) {
        n.properties.className = contient(n, 'a') ? ['encart', 'rounded-3xl', 'invitation'] : ['citation'];
        n.children = n.children.flatMap((c) => (est(c, 'p') ? parLigne(c) : [c]));
      } else if (est(n, 'ul') && n.children.some((li) => contient(li, 'input'))) {
        n.properties.className = ['a-cocher'];
        n.children.forEach(caseACocher);
      }

      ouverte = undefined;
      sortie.push(n);
    });

    arbre.children = sortie;
  };
}

/** Dans un encart, un retour à la ligne à l'écriture reste un retour à la ligne à l'écran. */
function parLigne(p: Element): Element[] {
  const lignes: ElementContent[][] = [[]];
  for (const c of p.children) {
    if (c.type !== 'text') {
      lignes.at(-1)!.push(c);
      continue;
    }
    c.value.split('\n').forEach((value, i) => {
      if (i > 0) lignes.push([]);
      if (value) lignes.at(-1)!.push({ type: 'text', value });
    });
  }
  return lignes.filter((l) => l.some((c) => !vide(c))).map((l) => balise('p', '', l));
}

/** Rend la case utilisable et toute la ligne cliquable. */
function caseACocher(li: ElementContent) {
  if (!est(li, 'li')) return;
  const dedans = li.children.flatMap((c) => (est(c, 'p') ? c.children : [c]));
  const boite = dedans.find((c) => est(c, 'input'));
  if (!est(boite, 'input')) return;
  boite.properties = { type: 'checkbox' };
  li.properties = {};
  li.children = [balise('label', '', [boite, balise('span', '', dedans.filter((c) => c !== boite))])];
}
