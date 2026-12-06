import type { ReactNode } from 'react';
import s from './home.module.css';

interface SectionTitleProps {
  surtitre: string;
  titre: ReactNode;
  texte?: ReactNode;
  centre?: boolean;
}

/** Titre de section de la page d'accueil : un surtitre, le titre, une phrase. */
export default function SectionTitle({ surtitre, titre, texte, centre = false }: SectionTitleProps) {
  return (
    <div className={centre ? 'text-center' : ''}>
      <p className={`${s.surtitre} ${centre ? 'justify-center' : ''}`}>
        <span className={s.surtitreTrait} aria-hidden="true" />
        {surtitre}
      </p>
      <h2 className="mt-3 text-3xl md:text-4xl font-bold text-white tracking-tight">{titre}</h2>
      {texte && <p className="text-zinc-500 mt-2">{texte}</p>}
    </div>
  );
}
