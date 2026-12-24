'use client';

import { useEffect, useRef, useState } from 'react';
import s from './mouvement.module.css';

const HEURES = [
  { h: 14, label: '14 h', titre: 'La réunion', texte: 'Des chaises, des chiffres, une lumière de bureau.' },
  { h: 18, label: '18 h', titre: 'On installe', texte: 'Vos équipes soufflent. Nous, on pousse les tables.' },
  { h: 20, label: '20 h', titre: 'Le saloon ouvre', texte: 'Roulette, duels, chapeaux : chacun a ses pépites sur son téléphone.' },
  { h: 22, label: '22 h', titre: 'Le blind test', texte: 'Trois notes, et toute la salle se lève.' },
  { h: 24, label: 'Minuit', titre: 'Les enchères', texte: 'Le dernier lot part au marteau. Tout ce qu’on a gagné y passe.' },
];

const borne = (v: number) => Math.min(1, Math.max(0, v));
const hexa = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** Couleur à l'heure t, entre des repères [heure, couleur]. */
const teinte = (t: number, reperes: [number, string][]) => {
  const i = reperes.findIndex(([h]) => h >= t);
  if (i < 0) return reperes[reperes.length - 1][1];
  if (i === 0) return reperes[0][1];
  const [h0, c0] = reperes[i - 1], [h1, c1] = reperes[i];
  const k = (t - h0) / (h1 - h0), a = hexa(c0), b = hexa(c1);
  return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * k)).join(' ')})`;
};

const GENS = [
  { x: 150, c: '#e8442e', p: '#f1c7a3' }, { x: 262, c: '#1f7a5c', p: '#8a5a3c' }, { x: 372, c: '#f2a900', p: '#f6d7bd' },
  { x: 528, c: '#ff7a59', p: '#c98d63' }, { x: 638, c: '#3fae88', p: '#f1c7a3' }, { x: 750, c: '#fff1dc', p: '#8a5a3c' },
];

/** La même salle, de la réunion de 14 h aux enchères de minuit. On tourne l'heure au curseur. */
export default function SalleSoiree() {
  const [t, setT] = useState(14);
  const ref = useRef<HTMLDivElement>(null);
  const main = useRef(false); // le visiteur a pris la main

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let image = 0, debut = 0;
    const avance = (now: number) => {
      if (main.current) return;
      debut ||= now;
      const k = Math.min(1, (now - debut) / 11000);
      setT(14 + 10 * k);
      if (k < 1) image = requestAnimationFrame(avance);
    };
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { obs.disconnect(); image = requestAnimationFrame(avance); }
    }, { threshold: 0.45 });
    obs.observe(el);
    return () => { obs.disconnect(); cancelAnimationFrame(image); };
  }, []);

  const f = (a: number, b: number) => borne((t - a) / (b - a));
  const entre = (a: number, b: number, c: number, d: number) => Math.min(f(a, b), 1 - f(c, d));
  const regler = (h: number) => { main.current = true; setT(h); };
  const moment = [...HEURES].reverse().find((x) => t >= x.h - 0.6) ?? HEURES[0];
  const danse = t > 21.2;
  const heure = t >= 23.95 ? 'minuit' : `${Math.floor(t)} h ${String(Math.floor(((t % 1) * 60) / 5) * 5).padStart(2, '0')}`;

  return (
    <section className="s-moutarde px-6 py-20 md:py-28" data-immobile>
      <div ref={ref} className="max-w-7xl mx-auto">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
          <h2 className="max-w-2xl text-4xl md:text-6xl font-bold leading-[1.04] text-encre">La même salle, dix heures plus tard</h2>
          <p className="max-w-sm text-lg leading-relaxed">Tournez l’heure : la réunion de l’après-midi devient la soirée dont on parle le lundi.</p>
        </div>

        <div className="piece overflow-hidden rounded-[1.75rem] bg-nuit">
          <svg viewBox="0 0 900 430" className="block w-full h-auto" role="img" aria-label={`La salle à ${heure} : ${moment.titre}`}>
            <rect width="900" height="330" fill={teinte(t, [[14, '#fbe6cf'], [18, '#f7cfa8'], [20, '#7a2e4d'], [22, '#3a1236'], [24, '#4a1942']])} />
            <rect y="330" width="900" height="100" fill={teinte(t, [[14, '#e3cbb4'], [18, '#d6a67c'], [20, '#8a4a2a'], [22, '#2a0f26'], [24, '#5a2a1c']])} />

            {/* La fenêtre et le ciel */}
            <g>
              <clipPath id="ciel"><rect x="52" y="60" width="128" height="150" rx="10" /></clipPath>
              <rect x="44" y="52" width="144" height="166" rx="16" fill="#fff1dc" opacity={0.95 - f(19, 22) * 0.6} />
              <g clipPath="url(#ciel)">
                <rect x="52" y="60" width="128" height="150" fill={teinte(t, [[14, '#9fdcf0'], [17, '#ffd08a'], [18.5, '#ff7a59'], [20, '#4a1942'], [22, '#160713']])} />
                <circle cx={100 + (t - 14) * 8} cy={92 + (t - 14) * 26} r="17" fill="#f2a900" />
                <circle cx="140" cy={230 - f(19.5, 22.5) * 138} r="13" fill="#fff1dc" />
              </g>
              <path d="M116 60V210M52 135H180" stroke="#fff1dc" strokeWidth="5" opacity={0.95 - f(19, 22) * 0.6} />
            </g>

            {/* Les néons du bureau, puis la guirlande */}
            {[230, 420, 610].map((x) => <rect key={x} x={x} y="18" width="110" height="9" rx="4.5" fill="#ffffff" opacity={1 - f(17.4, 18.4)} />)}
            <path d="M0 14Q150 74 300 24T600 24T900 14" fill="none" stroke="#1f0a1b" strokeWidth="2.5" opacity={f(17.8, 18.8)} />
            {Array.from({ length: 19 }, (_, i) => {
              const x = 24 + i * 47.5, local = (x % 300) / 300;
              const y = 22 + Math.sin(local * Math.PI) * 26;
              return <circle key={i} className={s.ampoule} style={{ animationDelay: `${(i % 5) * -0.4}s` }} cx={x} cy={y + 8} r="6.5" fill={['#f2a900', '#ff8f73', '#3fae88', '#fff1dc', '#ff5a40'][i % 5]} opacity={borne(f(18, 20) * 19 - i)} />;
            })}

            {/* L'écran */}
            <rect x="286" y="58" width="328" height="172" rx="14" fill="#1f0a1b" />
            <g opacity={1 - f(17.2, 18)}>
              <rect x="296" y="68" width="308" height="152" rx="8" fill="#ffffff" />
              <text x="318" y="98" className="titre" fontSize="19" fontWeight="700" fill="#4a1942">Objectifs du trimestre</text>
              {[42, 58, 50, 74, 88].map((h, i) => <rect key={i} x={326 + i * 50} y={208 - h} width="30" height={h} rx="4" fill="#cbb6c8" />)}
            </g>
            <g opacity={entre(19, 19.8, 21, 21.6)} textAnchor="middle" className="titre">
              <rect x="296" y="68" width="308" height="152" rx="8" fill="#8a4a2a" />
              <text x="450" y="118" fontSize="22" fontWeight="600" fill="#ffd98a">La Ruée vers</text>
              <text x="450" y="186" fontSize="72" fontWeight="800" fill="#f2a900">l’Or</text>
            </g>
            <g opacity={entre(21, 21.6, 23.1, 23.6)}>
              <rect x="296" y="68" width="308" height="152" rx="8" fill="#4a1942" />
              {Array.from({ length: 13 }, (_, i) => <rect key={i} className={s.egaliseur} style={{ animationDelay: `${i * -0.29}s` }} x={316 + i * 21} y="92" width="13" height="104" rx="6" fill={['#ff5a40', '#f2a900', '#fff1dc', '#ff8f73', '#3fae88'][i % 5]} />)}
            </g>
            <g opacity={f(23.1, 23.6)} textAnchor="middle" className="titre">
              <rect x="296" y="68" width="308" height="152" rx="8" fill="#e8442e" />
              <text x="450" y="168" fontSize="66" fontWeight="800" fill="#fff1dc">Adjugé !</text>
            </g>

            {/* Les tubes de lumière */}
            {[214, 246, 654, 686].map((x, i) => (
              <g key={x} opacity={f(20.4, 21.2)}>
                <rect className={danse ? s.tubeVif : undefined} style={{ animationDelay: `${i * -0.27}s` }} x={x} y={330 - 210 * f(20.2, 21.2)} width="13" height={210 * f(20.2, 21.2)} rx="6.5" fill={['#ff5a40', '#f2a900', '#3fae88', '#ff8f73'][i]} />
              </g>
            ))}

            {/* La table de réunion sort, la roulette entre */}
            <g transform={`translate(${f(17, 18.4) * -820} 0)`}>
              <rect x="120" y="322" width="660" height="20" rx="8" fill="#ffffff" /><rect x="170" y="342" width="14" height="66" fill="#c9ad97" /><rect x="716" y="342" width="14" height="66" fill="#c9ad97" />
              {[190, 330, 560, 690].map((x) => <path key={x} d={`M${x} 322l6 -30h44l6 30z`} fill="#6b4164" />)}
            </g>
            {/* Les caisses de l'atelier traversent */}
            <g transform={`translate(${900 - f(17.3, 19.4) * 1500} 0)`}>
              {[0, 150, 300].map((x, i) => (
                <g key={x} transform={`translate(${x} 0)`}>
                  <rect y={300 - i * 14} width="124" height={92 + i * 14} rx="8" fill="#1f0a1b" stroke="#e9dccb" strokeWidth="4" />
                  <rect x="37" y={332 - i * 7} width="50" height="24" rx="6" fill={['#f2a900', '#ff7a59', '#3fae88'][i]} />
                  <circle cx="22" cy="400" r="9" fill="#cbb6c8" /><circle cx="102" cy="400" r="9" fill="#cbb6c8" />
                </g>
              ))}
            </g>

            {/* Les invités */}
            {GENS.map((g, i) => {
              const debout = f(17.2 + i * 0.12, 18.3 + i * 0.12);
              return (
                <g key={g.x} transform={`translate(${g.x + Math.sin(i * 2) * 26 * debout} ${330 + debout * 62})`}>
                  <g className={danse ? s.danseur : undefined} style={{ animationDelay: `${i * -0.21}s` }}>
                    <path d="M-24 0V-66A24 24 0 0 1 24 -66V0Z" fill={teinte(t, [[14, '#a48ea0'], [18, '#a48ea0'], [20, g.c]])} />
                    <rect x="-24" y="-2" width="48" height={6 + 14 * debout} rx="4" fill="#1f0a1b" opacity={debout} />
                    <circle cy="-112" r="21" fill={g.p} />
                    <g transform={`translate(0 ${-126 - (1 - f(19 + i * 0.1, 19.7 + i * 0.1)) * 90})`} opacity={f(19 + i * 0.1, 19.3 + i * 0.1)}>
                      <path d="M-33 0Q0 13 33 0Q27 -7 17 -5L13 -25Q0 -18 -13 -25L-17 -5Q-27 -7 -33 0Z" fill={i % 2 ? '#c98b00' : '#5a2a1c'} />
                    </g>
                  </g>
                </g>
              );
            })}

            <g transform={`translate(450 ${392 + (1 - f(18.8, 19.8)) * 160})`}>
              <ellipse rx="150" ry="30" fill="#5a2a1c" cy="7" /><ellipse rx="142" ry="26" fill="#1f7a5c" />
              <ellipse rx="44" ry="10" cx="-62" cy="-4" fill="#1f0a1b" /><ellipse rx="33" ry="7" cx="-62" cy="-5" fill="none" stroke="#e8442e" strokeWidth="6" strokeDasharray="8 8" className={s.roulette} />
              {[30, 52, 74, 96].map((x, i) => <g key={x}>{Array.from({ length: 2 + (i % 3) }, (_, k) => <ellipse key={k} cx={x} cy={-3 - k * 5} rx="10" ry="4" fill="#f2a900" stroke="#c98b00" strokeWidth="1.5" />)}</g>)}
            </g>

            {/* La pluie d'or de minuit */}
            {Array.from({ length: 34 }, (_, i) => {
              const k = borne(f(23.2, 24) * 1.7 - ((i * 0.618) % 1) * 0.7);
              return <rect key={i} x={((i * 0.618) % 1) * 880 + 10} y={-20 + k * (240 + ((i * 47) % 190))} width="11" height="11" rx="3.5" fill={['#f2a900', '#ffd98a', '#ff8f73'][i % 3]} opacity={k ? 1 : 0} />;
            })}
          </svg>

          <div className="s-nuit px-5 pb-6 pt-5 md:px-8 md:pb-8">
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 min-h-24 md:min-h-12">
              <p className="titre text-3xl md:text-4xl font-bold text-moutarde">{moment.titre}</p>
              <p className="text-lg text-encre">{moment.texte}</p>
            </div>
            <input
              type="range" min={14} max={24} step={0.05} value={t} aria-label="L’heure" aria-valuetext={heure}
              onChange={(e) => regler(Number(e.target.value))}
              onPointerDown={() => { main.current = true; }}
              className={s.curseur} style={{ '--k': `${(t - 14) * 10}%` } as React.CSSProperties}
            />
            <div className="relative mt-2 h-10">
              {HEURES.map((x, i) => (
                <button
                  key={x.h} type="button" onClick={() => regler(x.h)} aria-pressed={moment.h === x.h}
                  className={`absolute top-0 cursor-pointer rounded-lg py-1.5 text-sm sm:px-2 sm:text-base font-semibold transition-colors ${i === 0 ? '' : i === 4 ? '-translate-x-full' : '-translate-x-1/2'} ${moment.h === x.h ? 'text-moutarde' : 'text-encre-2 hover:text-encre'}`}
                  style={{ left: `${(x.h - 14) * 10}%` }}
                >
                  {x.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
