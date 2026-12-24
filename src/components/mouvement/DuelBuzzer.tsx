'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import s from './mouvement.module.css';

type Etat = 'repos' | 'attend' | 'feu' | 'resultat' | 'faux';

const verdict = (ms: number) =>
  ms < 190 ? 'Vous dégainez avant l’ombre. On vous surveille.'
    : ms < 250 ? 'Le shérif vous cherche. Pour vous embaucher.'
      : ms < 320 ? 'Solide. Vos collègues vont grincer des dents.'
        : ms < 450 ? 'Honnête. L’échauffement, sans doute.'
          : 'Votre voisin de table a déjà les pépites.';

/** Duel de réflexes : les tubes passent au vert, on tape. Un vrai jeu de nos soirées, en une bouchée. */
export default function DuelBuzzer() {
  const [etat, setEtat] = useState<Etat>('repos');
  const [ms, setMs] = useState(0);
  const [essais, setEssais] = useState<number[]>([]);
  const depart = useRef(0);
  const minuteur = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(minuteur.current), []);
  useEffect(() => {
    // Le chrono part à l'image où le vert s'affiche vraiment.
    if (etat !== 'feu') return;
    const id = requestAnimationFrame((t) => { depart.current = t; });
    return () => cancelAnimationFrame(id);
  }, [etat]);

  const taper = useCallback(() => {
    if (etat === 'attend') {
      clearTimeout(minuteur.current);
      setEtat('faux');
    } else if (etat === 'feu') {
      const temps = Math.max(1, Math.round(performance.now() - (depart.current || performance.now())));
      setMs(temps);
      setEssais((e) => [...e.slice(-4), temps]);
      setEtat('resultat');
    } else {
      depart.current = 0;
      setEtat('attend');
      minuteur.current = setTimeout(() => setEtat('feu'), 1400 + Math.random() * 2600);
    }
  }, [etat]);

  const record = essais.length ? Math.min(...essais) : null;
  const consigne = { repos: 'Prêt ? Tapez sur le buzzer', attend: 'Attendez le vert…', feu: 'Tapez !', resultat: 'Encore une ?', faux: 'Trop tôt !' }[etat];

  return (
    <section className="s-nuit px-6 py-20 md:py-28 overflow-x-clip" data-immobile>
      <div className="max-w-7xl mx-auto grid gap-x-16 gap-y-10 lg:grid-cols-2">
        <div className="lg:self-end">
          <h2 className="text-4xl md:text-6xl font-bold leading-[1.04] text-encre">Vos réflexes contre ceux du comptable</h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed">
            Quand les tubes passent au vert, tapez. En soirée, ce duel se joue à deux, devant tout le monde,
            et le perdant laisse ses pépites. On en a compté 77 en une seule soirée western.
          </p>
        </div>

        {/* Sur téléphone, le score vient sous le buzzer : il ne doit jamais bouger sous le doigt. */}
        <div className="order-last h-72 lg:order-none lg:col-start-1 lg:row-start-2 lg:h-64">
          <div className="min-h-36" aria-live="polite">
            {etat === 'resultat' && (
              <>
                <p className={`titre text-6xl md:text-7xl font-bold leading-none text-moutarde ${s.surgitVite}`}>{ms} ms</p>
                <p className="mt-3 text-lg text-encre">{verdict(ms)}</p>
              </>
            )}
            {etat === 'faux' && (
              <>
                <p className={`titre text-5xl md:text-6xl font-bold leading-none text-[#ff9d85] ${s.surgitVite}`}>Faux départ</p>
                <p className="mt-3 text-lg text-encre">En soirée, toute la salle vous aurait hué. Gentiment.</p>
              </>
            )}
          </div>
          {essais.length > 1 && (
            <ul className="mt-4 flex h-24 items-end gap-2" aria-label="Vos derniers essais">
              {essais.map((e, i) => (
                <li key={i} className="flex w-14 flex-col items-center gap-1 text-sm font-semibold text-encre">
                  {e}
                  <span className={`block w-full rounded-t-lg ${s.pousse}`} style={{ height: `${Math.max(8, Math.min(64, e / 8))}px`, background: e === record ? '#f2a900' : '#71466a' }} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col items-center gap-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
          <div className={s.feux} data-etat={etat} aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => <span key={i} style={{ '--i': Math.abs(i - 4) } as React.CSSProperties} />)}
          </div>
          <button
            type="button"
            className={s.buzzer}
            data-etat={etat}
            onPointerDown={(e) => { if (e.button === 0) taper(); }}
            onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); taper(); } }}
            onClick={(e) => { if (e.detail === 0) taper(); }}
          >
            <span className="titre">{consigne}</span>
          </button>
          <p className={`mt-6 text-center text-encre ${record === null ? 'invisible' : ''}`}>Votre record : <strong>{record ?? 0} ms</strong>. Passez le téléphone à votre voisin.</p>
        </div>
      </div>
    </section>
  );
}
