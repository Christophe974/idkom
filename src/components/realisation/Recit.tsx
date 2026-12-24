import MarkdownContent from '@/components/MarkdownContent';
import { insecable } from '@/lib/typo';
import s from './realisation.module.css';

type Bloc = { type: 'texte'; md: string } | { type: 'cartes'; items: { gros: string; texte: string }[] };
interface Chapitre { titre?: string; blocs: Bloc[] }

const TITRES = 'La scène|Le défi|Notre approche|Réalisation|Résultats?|Et après';

/** Les anciens textes écrivent leurs titres de trois façons : on les ramène à une seule. */
function normaliser(texte: string) {
  return texte
    .replace(/\r/g, '')
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0')
    .replace(/^\s*⸻\s*$/gm, '')
    .replace(new RegExp(`^\\s*\\**\\s*(${TITRES})\\s*:?\\s*\\**\\s*$`, 'gm'), '\n## $1\n')
    .replace(/^[ \t]*•[ \t]*/gm, '- ');
}

function decouper(texte: string): Chapitre[] {
  return normaliser(texte)
    .split(/^(?=## )/m)
    .map((partie) => {
      const m = partie.match(/^## (.+)\n?/);
      const corps = m ? partie.slice(m[0].length) : partie;
      const blocs: Bloc[] = [];
      for (const morceau of corps.split(/\n\s*\n/)) {
        const lignes = morceau.split('\n').filter((l) => l.trim());
        if (!lignes.length) continue;
        const gras = lignes.map((l) => l.match(/^\s*[-*]\s+\*\*(.+?)\*\*\s*:?\s*(.*)$/));
        if (lignes.length > 2 && gras.every(Boolean)) {
          blocs.push({
            type: 'cartes',
            items: gras.map((g) => {
              const suite = g![2].replace(/^[,:;]\s*/, '').replace(/^\((.+?)\)\s*:/, '$1 :');
              return { gros: g![1].replace(/\s*:$/, ''), texte: suite.charAt(0).toUpperCase() + suite.slice(1) };
            }),
          });
        } else {
          const avant = blocs[blocs.length - 1];
          if (avant?.type === 'texte') avant.md += `\n\n${morceau}`;
          else blocs.push({ type: 'texte', md: morceau });
        }
      }
      return { titre: m?.[1].trim(), blocs };
    })
    .filter((c) => c.blocs.length);
}

/** Le texte du CMS, chapitre par chapitre : le titre reste à l'écran, les lignes s'éclairent à la lecture. */
export default function Recit({ texte, sauf }: { texte: string; sauf?: string }) {
  const chapitres = decouper(texte).filter((c) => !sauf || c.titre !== sauf);
  return (
    <>
      {chapitres.map((c, i) => (
        <section key={i} className={`${i % 2 ? 's-blanc' : 's-creme'} px-6 py-16 md:py-24`}>
          <div className="mx-auto max-w-7xl lg:grid lg:grid-cols-[0.8fr_1.2fr] lg:gap-16" data-immobile>
            {c.titre ? (
              <h2 className="mb-8 self-start text-4xl font-bold leading-none text-encre md:text-6xl lg:sticky lg:top-28 lg:mb-0">{c.titre}</h2>
            ) : (
              <span />
            )}
            <div className={s.recit}>
              {c.blocs.map((b, k) =>
                b.type === 'texte' ? (
                  <MarkdownContent key={k} content={b.md} />
                ) : (
                  <ul key={k} className="my-4 grid gap-5 sm:grid-cols-2">
                    {b.items.map((it) => (
                      <li key={it.gros} className={`${s.fait} carte rounded-3xl p-6`}>
                        <strong className="titre block text-2xl font-bold leading-tight text-encre md:text-3xl">{insecable(it.gros)}</strong>
                        {it.texte && <MarkdownContent content={it.texte} />}
                      </li>
                    ))}
                  </ul>
                )
              )}
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
