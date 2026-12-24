'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { submitContactForm } from '@/lib/api';
import { PIECES } from '@/components/home/LogoGeant';
import Picto, { type NomPicto } from '@/components/home/Picto';
import PluieBadges from '@/components/mouvement/PluieBadges';
import s from './contact.module.css';

interface Projet {
  /** Repris tel quel dans l'objet du mail de notification. */
  titre: string;
  picto: NomPicto;
  combien?: { question: string; exemple: string };
  exemple: string;
}

const PROJETS: Projet[] = [
  { titre: 'Séminaire ou soirée', picto: 'note', combien: { question: 'Combien de personnes ?', exemple: '80' }, exemple: 'Le lieu, l’ambiance que vous imaginez, ce qui a bien marché la dernière fois…' },
  { titre: 'Team building', picto: 'equipe', combien: { question: 'Combien de personnes ?', exemple: '40' }, exemple: 'Qui sont les équipes, combien de temps vous avez, plutôt dedans ou dehors…' },
  { titre: 'Stand ou salon', picto: 'stand', combien: { question: 'Quelle surface ?', exemple: '18 m²' }, exemple: 'Le nom du salon, le type d’emplacement, ce que vous voulez montrer…' },
  { titre: 'Objets à votre image', picto: 'porteCle', combien: { question: 'Combien d’objets ?', exemple: '100' }, exemple: 'Le type d’objet, à qui vous l’offrez, à quelle occasion…' },
  { titre: 'Écran, site ou appli', picto: 'ecran', exemple: 'Ce que ça doit faire, pour qui, et où on s’en servira…' },
  { titre: 'Une autre idée', picto: 'idee', exemple: 'Même floue, même un peu folle. Racontez !' },
];

const VIDE = { quand: '', combien: '', message: '', prenom: '', nom: '', email: '', telephone: '', entreprise: '' };
type Champs = typeof VIDE;

const enPrenom = (v: string) => v.trim().toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_, a, l) => a + l.toUpperCase());
const emailValide = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
/** Le CRM écarte sans le dire les messages d'un seul long mot : on prévient plutôt avant l'envoi. */
const messageValide = (v: string) => v.trim().length >= 5 && (v.trim().length < 12 || /\s/.test(v.trim()));

const CHAMP = 'w-full scroll-mt-40 rounded-xl border-2 border-trait bg-white px-4 py-3 text-base text-encre placeholder-encre-3 transition-colors focus:border-aubergine focus:outline-none';
const LIBELLE = 'mb-1.5 block font-semibold text-encre';

/** Cinq lettres, cinq réponses : chaque case remplie pose sa pièce. */
function LogoEnChantier({ lettres }: { lettres: Record<string, boolean> }) {
  return (
    <svg viewBox="-2 -2 210 60" className={`${s.logo} h-8 w-auto shrink-0`} aria-hidden="true">
      {PIECES.map((p) => (
        <path
          key={p.nom}
          d={p.trace}
          fillRule="evenodd"
          className={`${s.piece} ${lettres[p.nom === 'point' ? 'i' : p.nom] ? s.posee : ''}`}
          style={{ '--teinte': p.teinte } as React.CSSProperties}
        />
      ))}
    </svg>
  );
}

export default function FormulaireContact({ telephone, email }: { telephone: string; email: string }) {
  const [choix, setChoix] = useState('');
  const [c, setC] = useState<Champs>(VIDE);
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'recu' | 'panne'>('saisie');
  const merci = useRef<HTMLHeadingElement>(null);
  const projet = PROJETS.find((p) => p.titre === choix);

  useEffect(() => {
    if (etat !== 'recu') return;
    merci.current?.focus({ preventScroll: true });
    merci.current?.scrollIntoView({ block: 'center' });
  }, [etat]);

  const lettres = {
    i: !!choix,
    d: messageValide(c.message),
    k: c.prenom.trim().length > 1,
    o: c.nom.trim().length > 1,
    m: emailValide(c.email),
  };
  const posees = Object.values(lettres).filter(Boolean).length;

  const champ = (nom: keyof Champs) => ({
    id: nom,
    name: nom,
    value: c[nom],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      e.target.setCustomValidity('');
      setC((avant) => ({ ...avant, [nom]: e.target.value }));
    },
    className: CHAMP,
  });

  const envoyer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const zone = e.currentTarget.elements.namedItem('message') as HTMLTextAreaElement;
    if (!messageValide(c.message)) {
      zone.setCustomValidity('Écrivez-nous une petite phrase, même courte.');
      zone.reportValidity();
      return;
    }
    setEtat('envoi');
    const details = [
      c.quand.trim() && `Pour quand ? ${c.quand.trim()}`,
      projet?.combien && c.combien.trim() && `${projet.combien.question} ${c.combien.trim()}`,
    ].filter(Boolean);
    try {
      await submitContactForm({
        name: `${enPrenom(c.prenom)} ${c.nom.trim().toUpperCase()}`.trim(),
        email: c.email.trim(),
        phone: c.telephone.trim(),
        company: c.entreprise.trim(),
        subject: choix,
        message: [c.message.trim(), ...(details.length ? ['', ...details] : [])].join('\n'),
        source: 'contact_page',
      });
      setEtat('recu');
    } catch {
      setEtat('panne');
    }
  };

  if (etat === 'recu') {
    return (
      <section className="s-moutarde rounded-3xl px-7 pt-14 md:px-12 md:pt-20">
        <PluieBadges />
        <div>
          <h2 ref={merci} tabIndex={-1} style={{ outline: 'none' }} className="text-4xl font-bold leading-tight text-encre md:text-5xl">
            Merci {enPrenom(c.prenom)}, c’est bien arrivé !
          </h2>
          <p className="mt-4 text-lg leading-relaxed">
            Je vous réponds sous 48 h à <strong className="break-words">{c.email.trim()}</strong>. Et si vous préférez en parler tout de
            suite, on peut se caler une visio.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link prefetch={false} href="/rendez-vous" className="bouton px-6 py-3.5 text-lg">Choisir un créneau</Link>
            <button
              type="button"
              onClick={() => { setC({ ...VIDE, prenom: c.prenom, nom: c.nom, email: c.email, telephone: c.telephone, entreprise: c.entreprise }); setChoix(''); setEtat('saisie'); }}
              className="font-semibold underline decoration-2 underline-offset-4"
            >
              Envoyer un autre message
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <form onSubmit={envoyer} data-immobile className="carte rounded-3xl px-5 pt-1 pb-7 sm:px-8 sm:pb-9">
      <div className="z-[1] flex items-center justify-between gap-4 bg-white pb-4 pt-6 lg:sticky lg:top-[4.4rem]">
        <p className="titre text-xl font-bold leading-tight text-encre" aria-live="polite">
          {posees === 5 ? 'Prêt à partir !' : posees >= 3 ? 'Ça prend forme…' : 'Votre projet'}
        </p>
        <LogoEnChantier lettres={lettres} />
      </div>

      <fieldset>
        <legend className={LIBELLE}>C’est pour quoi ?</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {PROJETS.map((p) => (
            <label key={p.titre} className={`${s.choix} relative flex cursor-pointer flex-col items-start justify-between gap-3 rounded-2xl bg-voile p-4`}>
              <input type="radio" name="projet" value={p.titre} checked={choix === p.titre} onChange={() => setChoix(p.titre)} className="sr-only" />
              <Picto nom={p.picto} className="h-10 w-auto" />
              <span className="font-semibold leading-tight text-encre">{p.titre}</span>
              <span className={`${s.coche} absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-lg bg-vert text-white`} aria-hidden="true">
                <svg viewBox="0 0 12 12" className="h-3.5 w-3.5"><path d="M2 6.5 5 9.5 10 3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {projet && (
        <div key={projet.titre} className={`${s.arrive} mt-6 grid gap-5 sm:grid-cols-2`}>
          <div>
            <label htmlFor="quand" className={LIBELLE}>Pour quand ?</label>
            <input type="text" autoComplete="off" placeholder="JJ/MM/AAAA, ou « au printemps »" {...champ('quand')} />
          </div>
          {projet.combien && (
            <div>
              <label htmlFor="combien" className={LIBELLE}>{projet.combien.question}</label>
              <input type="text" autoComplete="off" placeholder={projet.combien.exemple} {...champ('combien')} />
            </div>
          )}
        </div>
      )}

      <div className="mt-6">
        <label htmlFor="message" className={LIBELLE}>Racontez-moi *</label>
        <textarea required rows={5} maxLength={4500} placeholder={projet?.exemple ?? 'Deux lignes suffisent pour commencer.'} {...champ('message')} />
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="prenom" className={LIBELLE}>Prénom *</label>
          <input type="text" required maxLength={80} autoComplete="given-name" {...champ('prenom')} />
        </div>
        <div>
          <label htmlFor="nom" className={LIBELLE}>Nom *</label>
          <input type="text" required maxLength={100} autoComplete="family-name" {...champ('nom')} />
        </div>
        <div>
          <label htmlFor="email" className={LIBELLE}>E-mail *</label>
          <input type="email" required autoComplete="email" {...champ('email')} />
        </div>
        <div>
          <label htmlFor="telephone" className={LIBELLE}>Téléphone</label>
          <input type="tel" autoComplete="tel" {...champ('telephone')} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="entreprise" className={LIBELLE}>Entreprise</label>
          <input type="text" autoComplete="organization" {...champ('entreprise')} />
        </div>
      </div>

      {etat === 'panne' && (
        <p role="alert" className="mt-6 rounded-xl border-2 border-tomate bg-white px-4 py-3 text-encre">
          Le message n’est pas parti, mais votre texte est toujours là. Réessayez, ou passez par le{' '}
          <a href={`tel:${telephone.replace(/\s/g, '')}`} className="whitespace-nowrap font-semibold underline">{telephone}</a> ou{' '}
          <a href={`mailto:${email}`} className="font-semibold underline">{email}</a>.
        </p>
      )}

      <button type="submit" disabled={etat === 'envoi'} className="bouton mt-7 flex w-full items-center justify-center gap-3 px-6 py-4 text-lg disabled:opacity-60">
        {etat === 'envoi' ? 'Ça part…' : 'Envoyer'}
        <Icon icon="solar:arrow-right-linear" width={22} aria-hidden="true" />
      </button>
      <p className="mt-4 text-sm text-encre-3">
        * Les seules cases obligatoires. Vos coordonnées servent à vous répondre, <Link prefetch={false} href="/confidentialite" className="underline">c’est tout</Link>.
      </p>
    </form>
  );
}
