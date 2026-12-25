'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { CHAMP } from '@/lib/formulaire';
import styles from './tchat.module.css';

type Message = { id: number; auteur: 'visiteur' | 'equipe'; prenom: string | null; texte: string; le: string; lu: boolean };
type Etat = { disponible: boolean; email: string | null; messages: Message[] };

const MEMOIRE = 'idkom-tchat';
/** Sans geste du visiteur depuis ce délai, la page ne se signale plus (onglet oublié). */
const OUBLI_MS = 10 * 60_000;
/** Bulle fermée : rythme auquel on regarde si l'équipe a écrit. */
const VEILLE_MS = 10_000;
/** Un message resté sans réponse ce temps : on propose de répondre par mail. */
const PATIENCE_MS = 90_000;

/* La clé de la conversation. Elle n'est écrite dans le navigateur qu'au premier message
   envoyé : tant que le visiteur n'écrit pas, rien n'est déposé chez lui. */
let cleEnMemoire: string | null = null;
function maCle(): string {
  if (cleEnMemoire) return cleEnMemoire;
  try {
    const gardee = localStorage.getItem(MEMOIRE);
    if (gardee && /^[a-f0-9]{48}$/.test(gardee)) return (cleEnMemoire = gardee);
  } catch { /* stockage fermé */ }
  cleEnMemoire = Array.from(crypto.getRandomValues(new Uint8Array(24)), (o) => o.toString(16).padStart(2, '0')).join('');
  return cleEnMemoire;
}
function dejaVenu(): boolean {
  try { return Boolean(localStorage.getItem(MEMOIRE)); } catch { return false; }
}
function retenirCle() {
  try { localStorage.setItem(MEMOIRE, maCle()); } catch { /* navigation privée */ }
}

async function parler(corps: Record<string, unknown>): Promise<(Etat & { ok: true }) | { ok: false; error?: string }> {
  try {
    const r = await fetch('/api/tchat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ cle: maCle(), ...corps }),
    });
    return await r.json();
  } catch {
    return { ok: false, error: 'Pas de connexion. Votre message est toujours là, réessayez.' };
  }
}

/** Le visiteur est en train d'écrire ailleurs dans la page (formulaire) : on ne lui couvre pas l'écran. */
const occupe = () => Boolean(document.activeElement?.matches('input, textarea, select'));

export default function Tchat() {
  const chemin = usePathname();
  const [visible, setVisible] = useState(false);
  const [ouvert, setOuvert] = useState(false);
  const [seul, setSeul] = useState(false); // ouvert par un message de l'équipe, pas par le visiteur
  const [etat, setEtat] = useState<Etat | null>(null);
  const [texte, setTexte] = useState('');
  const [email, setEmail] = useState('');
  const [nom, setNom] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [vus, setVus] = useState(0); // dernier message de l'équipe déjà lu
  const [maintenant, setMaintenant] = useState(0);
  const refuse = useRef(false); // il a fermé après nous avoir lus : on ne rouvre plus de force, l'aperçu suffit
  const eveille = useRef(false);
  const dernierGeste = useRef(0);
  const liste = useRef<HTMLDivElement>(null);
  const saisie = useRef<HTMLTextAreaElement>(null);
  const bulle = useRef<HTMLButtonElement>(null);

  // Seulement sur les pages publiques : celles des clients (cartes, BAT, mariage…) n'ont pas la barre du site.
  useEffect(() => {
    const t = setTimeout(() => setVisible(Boolean(document.querySelector('[data-site-public]'))), 300);
    return () => clearTimeout(t);
  }, [chemin]);

  const pouls = useCallback(async () => {
    if (document.visibilityState !== 'visible') return;
    const r = await parler({ action: 'pouls', page: window.location.pathname, titre: document.title, lu: ouvert });
    setMaintenant(Date.now());
    if (!r.ok) return;
    setEtat({ disponible: r.disponible, email: r.email, messages: r.messages });
    // L'équipe vient d'écrire : la conversation s'ouvre d'elle-même.
    const recu = r.messages.findLast((m) => m.auteur === 'equipe');
    if (!ouvert && recu && !recu.lu && !refuse.current && !occupe()) {
      setSeul(true);
      setOuvert(true);
    }
  }, [ouvert]);

  // La page se signale après un premier geste (un robot n'en fait pas), puis toutes les 10 s ;
  // toutes les 3 s quand la conversation est ouverte.
  useEffect(() => {
    if (!visible) return;
    let depart: ReturnType<typeof setTimeout> | undefined;
    const geste = () => {
      dernierGeste.current = Date.now();
      if (eveille.current) return;
      eveille.current = true;
      depart = setTimeout(pouls, ouvert ? 0 : 3000);
    };
    // Il a déjà écrit : une réponse l'attend peut-être, on n'attend pas son premier geste.
    if (ouvert || dejaVenu()) geste();
    const reprise = eveille.current ? setTimeout(pouls, 0) : undefined;
    const gestes = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;
    gestes.forEach((g) => window.addEventListener(g, geste, { passive: true }));
    const t = setInterval(() => {
      if (eveille.current && Date.now() - dernierGeste.current < OUBLI_MS) pouls();
    }, ouvert ? 3000 : VEILLE_MS);
    return () => {
      clearInterval(t);
      clearTimeout(depart);
      clearTimeout(reprise);
      gestes.forEach((g) => window.removeEventListener(g, geste));
    };
  }, [visible, ouvert, chemin, pouls]);

  const messages = etat?.messages ?? [];
  const dernier = messages[messages.length - 1];
  const dernierEquipe = [...messages].reverse().find((m) => m.auteur === 'equipe');
  const aLire = !ouvert && dernierEquipe && !dernierEquipe.lu && dernierEquipe.id > vus ? dernierEquipe : null;

  // Toujours le dernier message sous les yeux.
  useEffect(() => {
    if (ouvert && liste.current) liste.current.scrollTop = liste.current.scrollHeight;
  }, [ouvert, dernier?.id]);

  useEffect(() => {
    if (ouvert && !seul && window.matchMedia('(pointer: fine)').matches) saisie.current?.focus();
  }, [ouvert, seul]);

  const fermer = () => {
    if (dernierEquipe) {
      setVus(dernierEquipe.id);
      refuse.current = true;
    }
    setOuvert(false);
    setTimeout(() => bulle.current?.focus(), 0);
  };

  const ouvrir = () => {
    setSeul(false);
    setOuvert(true);
  };

  const envoyer = async () => {
    if (!texte.trim() || envoi) return;
    setEnvoi(true);
    setErreur(null);
    let r = await parler({ action: 'message', texte });
    // Premier message parti avant le premier signe de vie, ou conversation effacée depuis : on la recrée.
    if (!r.ok && r.error === 'Conversation introuvable.') {
      await parler({ action: 'pouls', page: window.location.pathname, titre: document.title, lu: true });
      r = await parler({ action: 'message', texte });
    }
    if (r.ok) {
      retenirCle();
      setEtat({ disponible: r.disponible, email: r.email, messages: r.messages });
      setTexte('');
      setMaintenant(Date.now());
    } else setErreur(r.error ?? "Le message n'est pas parti. Réessayez.");
    setEnvoi(false);
  };

  const laisserMail = async () => {
    if (envoi) return;
    setEnvoi(true);
    setErreur(null);
    const r = await parler({ action: 'coordonnees', email, nom });
    if (r.ok) setEtat({ disponible: r.disponible, email: r.email, messages: r.messages });
    else setErreur(r.error ?? "L'adresse n'est pas partie. Réessayez.");
    setEnvoi(false);
  };

  if (!visible) return null;

  const la = etat?.disponible ?? false;
  const sansReponse = dernier?.auteur === 'visiteur' && maintenant - new Date(dernier.le).getTime() > PATIENCE_MS;
  const demanderMail = Boolean(etat && !etat.email && dernier?.auteur === 'visiteur' && (!la || sansReponse));

  return (
    <div className={styles.coin}>
      {ouvert && (
        <section
          role="dialog"
          aria-label="Tchat avec Christophe"
          className={`s-creme ${styles.panneau} ${seul ? styles.seul : ''}`}
          onKeyDown={(e) => e.key === 'Escape' && fermer()}
        >
          <header className={`s-nuit ${styles.tete}`}>
            <Image src="/images/christophe-portrait.webp" alt="" width={48} height={48} className={styles.portrait} />
            <div className="min-w-0 flex-1">
              <p className="titre text-lg font-bold leading-tight text-encre">Christophe</p>
              <p className="text-sm text-encre-2">
                {!etat ? 'Un instant…' : la ? <><span className={styles.voyant} /> Devant son écran</> : 'Pas devant son écran'}
              </p>
            </div>
            <button onClick={fermer} aria-label="Fermer le tchat" className={styles.fermer}>
              <Icon icon="solar:close-circle-linear" width={28} />
            </button>
          </header>

          <div ref={liste} className={styles.fil} aria-live="polite">
            {etat && (
              <p className={`${styles.message} ${styles.lui}`}>
                {la || dernierEquipe
                  ? 'Bonjour ! Une soirée, un séminaire, un stand en tête ? Racontez-moi, je vous réponds ici.'
                  : 'Bonjour ! Je ne suis pas devant mon écran. Écrivez-moi ici, je vous réponds par mail sous 48 h.'}
              </p>
            )}
            {messages.map((m) => (
              <div key={m.id} className={m.auteur === 'visiteur' ? styles.rangMoi : styles.rangLui}>
                {m.auteur === 'equipe' && m.prenom && m.prenom !== 'Christophe' && (
                  <p className="mb-0.5 ml-1 text-xs font-semibold text-encre-3">{m.prenom}</p>
                )}
                <p className={`${styles.message} ${m.auteur === 'visiteur' ? styles.moi : styles.lui}`}>{m.texte}</p>
              </div>
            ))}

            {demanderMail && (
              <form
                className={styles.mail}
                onSubmit={(e) => {
                  e.preventDefault();
                  laisserMail();
                }}
              >
                <p className="font-semibold text-encre">
                  {la ? 'Je tarde un peu. Où puis-je vous répondre ?' : 'Bien reçu. Où puis-je vous répondre ?'}
                </p>
                <input className={CHAMP} type="text" autoComplete="given-name" aria-label="Votre prénom (facultatif)" placeholder="Prénom (facultatif)" value={nom} onChange={(e) => setNom(e.target.value)} maxLength={80} />
                <input className={CHAMP} type="email" required autoComplete="email" aria-label="Votre adresse mail" placeholder="Votre adresse mail" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} />
                <button disabled={envoi || !email} className="bouton-2 cursor-pointer px-4 py-2.5 disabled:opacity-50">Me répondre par mail</button>
              </form>
            )}
            {etat?.email && dernier?.auteur === 'visiteur' && (
              <p className="px-2 text-center text-sm text-encre-2">Si vous partez, je vous réponds à {etat.email}.</p>
            )}
          </div>

          <form
            className={styles.pied}
            onSubmit={(e) => {
              e.preventDefault();
              envoyer();
            }}
          >
            {erreur && <p role="alert" className="mb-2 text-sm font-semibold text-accent">{erreur}</p>}
            <div className="flex items-end gap-2">
              <textarea
                ref={saisie}
                value={texte}
                onChange={(e) => setTexte(e.target.value)}
                onKeyDown={(e) => {
                  // Entrée envoie sur ordinateur ; au doigt, elle va à la ligne.
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia('(pointer: fine)').matches) {
                    e.preventDefault();
                    envoyer();
                  }
                }}
                rows={2}
                maxLength={2000}
                aria-label="Votre message"
                placeholder="Votre message"
                className={`${CHAMP} resize-none`}
              />
              <button disabled={!texte.trim() || envoi} aria-label="Envoyer" className={`bouton ${styles.envoyer}`}>
                <Icon icon="solar:plain-bold" width={22} />
              </button>
            </div>
            <p className="mt-2 text-xs text-encre-2">
              La conversation est gardée 12 mois.{' '}
              <Link prefetch={false} href="/confidentialite" className="underline underline-offset-2">Vos données</Link>
            </p>
          </form>
        </section>
      )}

      {aLire && (
        <button onClick={ouvrir} className={`s-creme ${styles.apercu}`}>
          <span className="block text-sm font-bold text-encre">{aLire.prenom ?? 'Christophe'} vous écrit</span>
          <span className="mt-0.5 line-clamp-3 text-sm text-encre-2">{aLire.texte}</span>
        </button>
      )}

      {!ouvert && (
        <button ref={bulle} onClick={ouvrir} className={styles.bulle} aria-label={aLire ? 'Ouvrir le tchat, un message à lire' : 'Une question ? Ouvrir le tchat'}>
          <span className={styles.point} /><span className={styles.point} /><span className={styles.point} />
          {aLire && <span className={styles.pastille}>1</span>}
        </button>
      )}
    </div>
  );
}
