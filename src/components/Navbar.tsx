'use client';

import Link from 'next/link';
import Image from 'next/image';
import { preload } from 'react-dom';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CloseCircleIcon, HamburgerMenuIcon } from './Icons';
import Mouvement from './mouvement/Mouvement';

interface NavbarProps {
  menus?: {
    label: string;
    url: string;
  }[];
}

const defaultMenus = [
  { label: 'Séminaires', url: '/seminaire-soiree-entreprise' },
  { label: 'Animations', url: '/animations' },
  { label: 'Réalisations', url: '/realisations' },
  { label: 'Savoir-faire', url: '/savoir-faire' },
  { label: "L'Atelier", url: '/atelier' },
  { label: 'Blog', url: '/blog' },
];

// La boutique et les porte-clés NFC quittent le menu de la vitrine (ils auront leur
// propre site) : on les écarte même si le CMS (cms_menus) les liste encore.
const horsMenu = (url: string) =>
  url.includes('boutique.idkom.fr') || url.startsWith('/porte-cles-nfc');

/**
 * `data-site-public` allume l'habillage 2027 (voir app/marque-2027.css) :
 * une page qui affiche cette barre prend le fond crème, les polices et les couleurs.
 */
export default function Navbar({ menus }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const menuItems = (menus || defaultMenus).filter((m) => !horsMenu(m.url));

  preload('/polices/gabarito.woff2', { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  preload('/polices/figtree.woff2', { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });

  // Menu ouvert sur téléphone : la page derrière ne défile plus, Échap le referme.
  useEffect(() => {
    if (!isOpen) return;
    const fermer = (e: KeyboardEvent) => e.key === 'Escape' && setIsOpen(false);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', fermer);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', fermer);
    };
  }, [isOpen]);

  return (
    <nav data-site-public aria-label="Menu principal" className="s-creme fixed top-0 z-50 w-full">
      <Mouvement />
      <div className="max-w-7xl mx-auto px-6 h-[4.5rem] flex items-center justify-between gap-6">
        <Link prefetch={false} href="/" className="group flex items-center" aria-label="iDkom, accueil" onClick={() => setIsOpen(false)}>
          <Image
            src="/images/logo-2027/logo-fond-clair.svg"
            alt="iDkom"
            width={156}
            height={50}
            unoptimized
            priority
            className="h-11 w-auto -ml-1 transition-transform duration-300 group-hover:-rotate-2"
          />
        </Link>

        <div className="hidden xl:flex items-center gap-7 text-[1.02rem] font-semibold text-encre">
          {menuItems.map((item) => {
            const actif = pathname === item.url || pathname.startsWith(`${item.url}/`);
            return (
              <Link
                prefetch={false}
                key={item.url}
                href={item.url}
                aria-current={actif ? 'page' : undefined}
                className={`py-2 underline-offset-8 decoration-[3px] decoration-tomate hover:underline ${actif ? 'underline' : ''}`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <Link prefetch={false} href="/contact" className="bouton hidden sm:inline-flex items-center px-5 py-2.5">
            Parlons-en
          </Link>
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="xl:hidden text-encre p-2.5 -mr-2.5"
            aria-label={isOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={isOpen}
          >
            {isOpen ? <CloseCircleIcon size={28} /> : <HamburgerMenuIcon size={28} />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="s-creme xl:hidden h-[calc(100dvh-4.5rem)] overflow-y-auto">
          <div className="max-w-7xl mx-auto px-6 pt-4 pb-10">
            {menuItems.map((item) => (
              <Link
                prefetch={false}
                key={item.url}
                href={item.url}
                onClick={() => setIsOpen(false)}
                className="titre block py-2.5 text-4xl font-bold text-encre"
              >
                {item.label}
              </Link>
            ))}
            <Link prefetch={false} href="/contact" onClick={() => setIsOpen(false)} className="bouton mt-6 inline-flex items-center px-7 py-4 text-lg">
              Parlons-en
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
