'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import { ZOOM_MAX, prendreLogo, prendrePhoto, regler, retirer, useAtelier, zoomer } from './atelier';
import { Prise, Rond } from './Rond';
import s from './goodies.module.css';

const COULEURS = [['#e8442e', 'Tomate'], ['#f2a900', 'Moutarde'], ['#4a1942', 'Aubergine'], ['#1f7a5c', 'Vert'], ['#ffffff', 'Blanc']];

/** Un bouton qui ouvre la galerie de l'appareil. */
export function Fichier({ children, className, prendre, dire }: {
  children: React.ReactNode; className: string; prendre: (f: File) => Promise<string>; dire: (m: string) => void;
}) {
  const id = useId();
  const [attend, setAttend] = useState(false);
  return (
    <>
      <input
        id={id} type="file" accept="image/*" className={s.fichier}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          setAttend(true); dire(await prendre(f)); setAttend(false);
        }}
      />
      <label htmlFor={id} className={className}>{attend ? 'Un instant…' : children}</label>
    </>
  );
}

/** Haut de page : on met sa photo, son logo, le nom de sa soirée, et l'objet se fait sous les yeux. */
export default function Essayage() {
  const { photo, logo, titre, date, couleur } = useAtelier();
  const [message, setMessage] = useState('');
  const [survol, setSurvol] = useState(false);

  return (
    <section
      className="s-vert px-6 pt-28 pb-16 md:pt-32 md:pb-20" data-immobile
      onDragOver={(e) => { e.preventDefault(); setSurvol(true); }}
      onDragLeave={() => setSurvol(false)}
      onDrop={async (e) => {
        e.preventDefault(); setSurvol(false);
        const f = e.dataTransfer.files[0];
        if (f) setMessage(await prendrePhoto(f));
      }}
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <div>
            <h1 className="text-4xl font-bold leading-[1.04] text-encre md:text-5xl xl:text-6xl">
              Le bar à goodies&nbsp;: <span className="titre-couleur">ce soir, vos invités finissent sur le frigo</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed md:text-xl">
              Un sourire, un coup de presse, et chaque invité repart avec sa photo sur un vrai objet, aux couleurs de votre soirée.
              Essayez avec la vôtre&nbsp;: elle se pose sur les cinq.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Fichier className="bouton inline-flex cursor-pointer items-center px-8 py-4 text-lg" prendre={prendrePhoto} dire={setMessage}>
                {photo ? 'Changer de photo' : 'Mettre ma photo'}
              </Fichier>
              <Link prefetch={false} href="/contact" className="bouton-2 inline-flex items-center px-8 py-4 text-lg">Parler de ma soirée</Link>
            </div>
            <p className="mt-4" role={message ? 'alert' : undefined}>
              {message || 'Votre photo reste sur votre appareil, rien n’est envoyé.'}
            </p>
          </div>

          <div>
            <div className={`${s.scene} ${survol ? s.depose : ''}`}>
              <div className={s.grand}>
                {photo ? <Prise><Rond objet="magnet" alt="Votre photo sur le magnet" /></Prise> : <Rond objet="magnet" alt="Exemple : trois collègues qui rient, sur un magnet" />}
              </div>
              <div className={s.petit}><Rond objet="decapsuleur-porte-cles" alt={photo ? 'Votre photo sur le porte-clés' : 'Exemple : un invité en chapeau de cow-boy, sur un porte-clés'} /></div>
            </div>
            {photo ? (
              <div className="mx-auto mt-4 flex max-w-lg flex-wrap items-center justify-center gap-x-5 gap-y-2">
                <label className="flex flex-1 basis-56 items-center gap-3 font-semibold text-encre">
                  Zoom
                  <input type="range" min={1} max={ZOOM_MAX} step={0.01} value={photo.c.zoom} onChange={(e) => zoomer(+e.target.value)} className="h-8 min-w-0 flex-1 accent-moutarde" />
                </label>
                <button type="button" onClick={() => { retirer(); setMessage(''); }} className="cursor-pointer font-semibold text-encre underline decoration-moutarde decoration-2 underline-offset-4">Tout retirer</button>
              </div>
            ) : (
              <p className="mt-4 text-center text-sm">Photos d’exemple</p>
            )}
          </div>
        </div>

        <div className={`${s.reglages} carte mt-10 rounded-3xl p-6`} role="group" aria-label="L’habillage de votre soirée">
          <label className={s.champ}>
            <span>Le nom de la soirée</span>
            <input value={titre} maxLength={24} onChange={(e) => regler({ titre: e.target.value })} autoComplete="off" />
          </label>
          <label className={s.champ}>
            <span>La date ou le lieu</span>
            <input value={date} maxLength={24} onChange={(e) => regler({ date: e.target.value })} autoComplete="off" />
          </label>
          <div className={s.champ}>
            <span id="couleur-bandeau">La couleur</span>
            <div className={s.pastilles} role="group" aria-labelledby="couleur-bandeau">
              {COULEURS.map(([c, nom]) => (
                <button key={c} type="button" aria-label={nom} aria-pressed={couleur === c} style={{ background: c }} onClick={() => regler({ couleur: c })} />
              ))}
              <input type="color" aria-label="Une autre couleur" title="La vôtre" value={couleur} onChange={(e) => regler({ couleur: e.target.value })} />
            </div>
          </div>
          <div className={s.champ}>
            <span>Votre logo</span>
            <div className="flex items-center gap-4">
              <Fichier className="bouton inline-flex cursor-pointer items-center px-5 py-3" prendre={prendreLogo} dire={setMessage}>{logo ? 'En changer' : 'Ajouter'}</Fichier>
              {logo && <button type="button" onClick={() => regler({ logo: null })} className="cursor-pointer font-semibold text-encre underline underline-offset-4">Retirer</button>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
