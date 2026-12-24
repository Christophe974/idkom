'use client';

import { useEffect, useRef, useState } from 'react';
import Counter from './Counter';

interface StatCardProps {
  label: string;
  value: number | string;
  index: number;
}

export default function StatCard({ label, value, index }: StatCardProps) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Stagger: chaque carte apparaît avec un délai croissant
            setTimeout(() => setIsVisible(true), index * 150);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.3 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [index]);

  return (
    <div
      ref={ref}
      className={`group relative bg-voile border border-trait rounded-xl p-4 text-center transition-all duration-700 ease-out
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}
        hover:border-aubergine/50`}
    >
      <div className="relative">
        <p className="text-2xl font-bold titre-couleur">
          {typeof value === 'number' ? (
            <Counter
              target={value}
              className="text-2xl font-bold titre-couleur"
              suffix="+"
            />
          ) : (
            value
          )}
        </p>
        <p className="text-encre-2 text-sm capitalize mt-1">{label.replace(/_/g, ' ')}</p>
      </div>
    </div>
  );
}
