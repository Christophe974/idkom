'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  getAvailableDates, getBookingSettings, submitBooking,
  type BookingResult, type DateAvailability, type SiteSettings, type Social,
} from '@/lib/api';
import Calendrier from './Calendrier';
import Creneaux, { HeuresEnAttente } from './Creneaux';
import Feuille from './Feuille';
import Coordonnees, { type CoordonneesValeurs } from './Coordonnees';
import Confirmation from './Confirmation';

interface BookingPageClientProps {
  site: SiteSettings;
  social: Social;
}

const enCle = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Le lecteur d'écran et le clavier suivent le changement d'étape. */
const prendreFocus = (el: HTMLElement | null) => el?.focus({ preventScroll: true });

/** Les mois entre aujourd'hui et la dernière date réservable. */
function moisOuverts(joursMax: number) {
  const debut = new Date();
  const fin = new Date(debut.getFullYear(), debut.getMonth(), debut.getDate() + joursMax);
  const liste: string[] = [];
  for (let d = new Date(debut.getFullYear(), debut.getMonth(), 1); d <= fin; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) liste.push(enCle(d).slice(0, 7));
  return liste;
}

export default function BookingPageClient({ site, social }: BookingPageClientProps) {
  const [etat, setEtat] = useState<'chargement' | 'ouvert' | 'ferme'>('chargement');
  // Pas de date au rendu serveur : la page est gardée en cache, « aujourd'hui » se lit chez le visiteur.
  const [mois, setMois] = useState<string[]>([]);
  const [affiche, setAffiche] = useState('');
  const [dates, setDates] = useState<Map<string, DateAvailability>>(new Map());
  const [date, setDate] = useState<string | null>(null);
  const [heure, setHeure] = useState<string | null>(null);
  const [resultat, setResultat] = useState<BookingResult | null>(null);
  const [prenom, setPrenom] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  // Mode « démo porte-clés NFC » (via ?motif=demo) : textes orientés démo produit.
  const [demo, setDemo] = useState(false);
  const zoneHeures = useRef<HTMLDivElement>(null);
  const carte = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let actif = true;
    (async () => {
      const p = new URLSearchParams(window.location.search);
      if (p.get('motif') === 'demo' || p.get('demo') === '1') setDemo(true);
      const reglages = await getBookingSettings().catch(() => null);
      if (!actif) return;
      if (!reglages?.enabled) return setEtat('ferme');
      const liste = moisOuverts(reglages.max_advance_days);
      setMois(liste);
      setAffiche(liste[0]);
      const reponses = await Promise.allSettled(liste.map(getAvailableDates));
      if (!actif) return;
      const toutes = reponses.flatMap((r) => (r.status === 'fulfilled' ? r.value.dates : []));
      const premiere = toutes.find((d) => d.available);
      if (!premiere) return setEtat('ferme');
      setDates(new Map(toutes.map((d) => [d.date, d])));
      setDate(premiere.date);
      setAffiche(premiere.date.slice(0, 7));
      setEtat('ouvert');
    })();
    return () => { actif = false; };
  }, []);

  const choisirDate = (d: string) => {
    setDate(d);
    // Sur téléphone, les heures sont sous le calendrier : on y descend.
    if (window.innerWidth < 1024) requestAnimationFrame(() => zoneHeures.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const choisirHeure = (h: string | null) => {
    setHeure(h);
    setErreur('');
    requestAnimationFrame(() => carte.current?.scrollIntoView({ block: 'start' }));
  };

  const reserver = async (c: CoordonneesValeurs) => {
    if (!date || !heure) return;
    setEnvoi(true);
    setErreur('');
    try {
      const r = await submitBooking({
        first_name: c.prenom,
        last_name: c.nom,
        email: c.email,
        phone: c.telephone,
        company: c.entreprise || undefined,
        date,
        time: heure,
        subject: demo ? 'Démo porte-clés NFC' : undefined,
      });
      setPrenom(c.prenom);
      setResultat(r);
    } catch (e) {
      setErreur(e instanceof Error && !e.message.startsWith('Booking API') ? e.message : `La réservation n’est pas passée. Réessayez, ou appelez le ${site.phone}.`);
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="s-creme px-6 pb-20 pt-28 md:pt-32">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center gap-5 md:gap-7">
            <img
              src="/images/christophe-portrait.webp"
              alt="Christophe Bracchini, fondateur d’iDkom"
              width={480}
              height={480}
              className="hidden h-32 w-32 shrink-0 -rotate-3 rounded-3xl object-cover sm:block"
            />
            <div>
              <h1 className="text-4xl font-bold leading-[1.05] text-encre md:text-6xl">
                {demo ? <>Voir un porte-clé NFC <span className="titre-couleur">en vrai</span></> : <>Prendre <span className="titre-couleur">rendez-vous</span></>}
              </h1>
              <p className="mt-3 max-w-2xl text-lg leading-relaxed">
                {demo
                  ? 'Je vous montre un porte-clé fini et son scan en direct, et je réponds à vos questions. En visio, sans engagement.'
                  : '30 minutes en visio avec moi, Christophe, pour parler de votre projet.'}
                {!heure && etat !== 'ferme' && ' Choisissez un jour vert, puis une heure.'}
              </p>
            </div>
          </div>

          <div ref={carte} className="mt-8 scroll-mt-24 md:mt-10" data-immobile>
            {resultat ? (
              <Confirmation rdv={resultat.booking} prenom={prenom} />
            ) : etat === 'ferme' ? (
              <div className="carte rounded-3xl p-8 md:p-12">
                <h2 className="text-3xl font-bold text-encre">L’agenda en ligne fait une pause</h2>
                <p className="mt-3 text-lg">Appelez-moi ou laissez un message, on trouvera un moment.</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a href={`tel:${site.phone.replace(/\s/g, '')}`} className="bouton px-6 py-3.5 text-lg">{site.phone}</a>
                  <Link prefetch={false} href="/contact" className="bouton-2 px-6 py-3.5 text-lg">Laisser un message</Link>
                </div>
              </div>
            ) : date && heure ? (
              <div className="carte grid items-start gap-10 rounded-3xl p-6 sm:p-8 lg:grid-cols-[auto_1fr] lg:gap-14 lg:p-12">
                <div className="flex flex-col items-center gap-6 justify-self-center">
                  <Feuille date={date} heure={heure} />
                  <button type="button" onClick={() => choisirHeure(null)} className="font-semibold text-encre underline decoration-tomate decoration-2 underline-offset-4">
                    Changer de créneau
                  </button>
                </div>
                <div>
                  <h2 ref={prendreFocus} tabIndex={-1} style={{ outline: 'none' }} className="mb-6 text-2xl font-bold text-encre md:text-3xl">Plus que vos coordonnées</h2>
                  <Coordonnees onEnvoyer={reserver} envoi={envoi} erreur={erreur} />
                </div>
              </div>
            ) : (
              <div className="carte grid rounded-3xl lg:min-h-[35.5rem] lg:grid-cols-[1.15fr_1fr]">
                <div className="p-5 sm:p-8 lg:p-10">
                  {affiche && (
                    <Calendrier
                      mois={mois}
                      affiche={affiche}
                      onMois={setAffiche}
                      dates={dates}
                      chargement={etat === 'chargement'}
                      choisie={date}
                      onChoisir={choisirDate}
                      aujourdhui={enCle(new Date())}
                    />
                  )}
                </div>
                <div ref={zoneHeures} className="scroll-mt-20 border-t-2 border-trait p-5 sm:p-8 lg:border-l-2 lg:border-t-0 lg:p-10">
                  {date ? <Creneaux key={date} date={date} onChoisir={choisirHeure} /> : <HeuresEnAttente />}
                </div>
              </div>
            )}
          </div>

          {!resultat && (
            <ul className="mt-10 grid gap-x-8 gap-y-3 text-lg sm:grid-cols-3">
              <li><strong className="text-encre">En visio sur Google Meet.</strong> Un lien, et on se voit.</li>
              <li><strong className="text-encre">Confirmé tout de suite.</strong> L’e-mail arrive avec le lien.</li>
              <li><strong className="text-encre">Un rappel la veille.</strong> Pour ne pas y penser d’ici là.</li>
            </ul>
          )}
        </div>
      </main>

      <Footer site={site} social={social} />
    </>
  );
}
