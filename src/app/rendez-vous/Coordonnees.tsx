'use client';

import { useState } from 'react';
import { CHAMP, LIBELLE, enPrenom } from '@/lib/formulaire';

const VIDE = { prenom: '', nom: '', email: '', telephone: '', entreprise: '' };
export type CoordonneesValeurs = typeof VIDE;

interface CoordonneesProps {
  onEnvoyer: (valeurs: CoordonneesValeurs) => void;
  envoi: boolean;
  erreur: string;
}

export default function Coordonnees({ onEnvoyer, envoi, erreur }: CoordonneesProps) {
  const [c, setC] = useState(VIDE);
  const champ = (nom: keyof CoordonneesValeurs) => ({
    id: nom,
    name: nom,
    value: c[nom],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setC((avant) => ({ ...avant, [nom]: e.target.value })),
    className: CHAMP,
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onEnvoyer({ prenom: enPrenom(c.prenom), nom: c.nom.trim().toUpperCase(), email: c.email.trim(), telephone: c.telephone.trim(), entreprise: c.entreprise.trim() });
      }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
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
          <label htmlFor="telephone" className={LIBELLE}>Téléphone *</label>
          <input type="tel" required autoComplete="tel" {...champ('telephone')} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="entreprise" className={LIBELLE}>Entreprise</label>
          <input type="text" autoComplete="organization" {...champ('entreprise')} />
        </div>
      </div>

      {erreur && <p role="alert" className="mt-6 rounded-xl border-2 border-tomate bg-white px-4 py-3 text-encre">{erreur}</p>}

      <button type="submit" disabled={envoi} className="bouton mt-7 w-full px-6 py-4 text-lg disabled:opacity-60">
        {envoi ? 'On réserve…' : 'Confirmer le rendez-vous'}
      </button>
    </form>
  );
}
