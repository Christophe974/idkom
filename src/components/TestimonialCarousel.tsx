'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import type { Testimonial } from '@/lib/api';

interface TestimonialCarouselProps {
  testimonials: Testimonial[];
  interval?: number;
}

export default function TestimonialCarousel({ testimonials, interval = 5000 }: TestimonialCarouselProps) {
  const [current, setCurrent] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const goTo = useCallback((index: number) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrent(index);
      setTimeout(() => setIsTransitioning(false), 400);
    }, 300);
  }, [isTransitioning]);

  const next = useCallback(() => {
    goTo((current + 1) % testimonials.length);
  }, [current, testimonials.length, goTo]);

  // Auto-play
  useEffect(() => {
    if (testimonials.length <= 1) return;
    const timer = setInterval(next, interval);
    return () => clearInterval(timer);
  }, [next, interval, testimonials.length]);

  if (!testimonials.length) return null;

  return (
    <div>
      {/* Toutes les citations sont empilées : la hauteur ne bouge pas d'un témoignage à l'autre */}
      <div className="grid">
        {testimonials.map((t, i) => (
          <figure
            key={i}
            aria-hidden={i !== current}
            className={`col-start-1 row-start-1 flex flex-col justify-center transition-opacity duration-300 ${
              i === current && !isTransitioning ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            <blockquote className="titre text-2xl md:text-4xl font-bold leading-snug text-encre">
              {'«\u00a0'}{t.quote.replace(/^[«"“\s]+|[»"”\s]+$/g, '')}{'\u00a0»'}
            </blockquote>
            <figcaption className="mt-7 flex items-center gap-4">
              {t.author.avatar ? (
                <Image src={t.author.avatar} alt="" width={56} height={56} className="h-14 w-14 rounded-2xl object-cover" />
              ) : (
                <span className="pave flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-bold">
                  {t.author.name.split(' ').map((n) => n[0]).join('')}
                </span>
              )}
              <span>
                <span className="block font-semibold text-encre">{t.author.name}</span>
                {[t.author.role, t.author.company].filter(Boolean).join(', ')}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      {testimonials.length > 1 && (
        <div className="mt-8 flex gap-1">
          {testimonials.map((t, i) => (
            <button key={i} type="button" onClick={() => goTo(i)} aria-label={`Témoignage de ${t.author.name}`} aria-current={i === current} className="p-2">
              <span className={`block h-4 w-4 rounded-[5px] rotate-12 transition-colors ${i === current ? 'bg-tomate' : 'bg-trait'}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
