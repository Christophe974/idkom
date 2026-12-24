'use client';

import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@iconify/react';
import s from './realisation/realisation.module.css';

interface GalleryImage {
  url: string;
  alt?: string;
  width?: number;
  height?: number;
}

interface ProjectGalleryProps {
  images: GalleryImage[];
}

export default function ProjectGallery({ images }: ProjectGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const isOpen = lightboxIndex !== null;
  // Au-delà de neuf photos : deux rangées qui se croisent.
  const moitie = Math.ceil(images.length / 2);
  const rangees = images.length > 9 ? [images.slice(0, moitie), images.slice(moitie)] : [images];

  // Necessaire pour createPortal (SSR)
  useEffect(() => setMounted(true), []);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const goNext = useCallback(() => {
    setLightboxIndex((prev) => prev !== null ? (prev + 1) % images.length : null);
  }, [images.length]);

  const goPrev = useCallback(() => {
    setLightboxIndex((prev) => prev !== null ? (prev - 1 + images.length) % images.length : null);
  }, [images.length]);

  // Bloquer le scroll quand la lightbox est ouverte
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // Raccourcis clavier
  useEffect(() => {
    if (!isOpen) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, closeLightbox, goNext, goPrev]);

  const lightbox = isOpen ? (
    <div
      className="fixed inset-0 nuit bg-nuit/95 backdrop-blur-md flex items-center justify-center"
      style={{ zIndex: 99999 }}
      onClick={closeLightbox}
    >
      {/* Bouton fermer */}
      <button
        onClick={closeLightbox}
        className="absolute top-4 right-4 flex items-center gap-2 px-4 py-2 bg-voile hover:bg-voile text-encre hover:text-encre rounded-full transition-colors backdrop-blur-sm"
      >
        <Icon icon="solar:close-circle-linear" width={20} />
        <span className="text-sm font-medium">Fermer</span>
        <kbd className="text-xs text-encre-2 ml-1 px-1.5 py-0.5 bg-voile rounded">Esc</kbd>
      </button>

      {/* Navigation */}
      {images.length > 1 && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); goPrev(); }}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-voile hover:bg-voile text-encre hover:text-encre rounded-full transition-colors backdrop-blur-sm"
          >
            <Icon icon="solar:arrow-left-linear" width={24} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); goNext(); }}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-voile hover:bg-voile text-encre hover:text-encre rounded-full transition-colors backdrop-blur-sm"
          >
            <Icon icon="solar:arrow-right-linear" width={24} />
          </button>
        </>
      )}

      {/* Image */}
      <img
        src={images[lightboxIndex].url}
        alt={images[lightboxIndex].alt || ''}
        className="max-w-[90vw] max-h-[85vh] object-contain rounded-lg"
        onClick={(e) => e.stopPropagation()}
      />

      {/* Compteur */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4">
        <span className="text-encre-2 text-sm">
          {lightboxIndex + 1} / {images.length}
        </span>
        {images.length > 1 && (
          <span className="text-encre-3 text-xs flex items-center gap-1">
            <Icon icon="solar:arrow-left-linear" width={12} />
            <Icon icon="solar:arrow-right-linear" width={12} />
            pour naviguer
          </span>
        )}
      </div>
    </div>
  ) : null;

  return (
    <>
      {/* Pellicule : sur ordinateur elle avance avec la molette, sur téléphone on la fait glisser */}
      <div className={`${s.pellicule} ${rangees.length > 1 ? s.double : ''}`} data-immobile>
        {rangees.map((rangee, r) => (
          <div key={r} className={s.rangee}>
            {rangee.map((img) => {
              const i = images.indexOf(img);
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setLightboxIndex(i)}
                  className={s.photo}
                  style={{ aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : '16 / 9' }}
                  aria-label={`Agrandir : ${img.alt || `photo ${i + 1}`}`}
                >
                  <img src={img.url} alt={img.alt || `Photo ${i + 1}`} loading="lazy" />
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Lightbox rendue dans document.body via portail */}
      {mounted && lightbox && createPortal(lightbox, document.body)}
    </>
  );
}
