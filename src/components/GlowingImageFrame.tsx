'use client';

import Image from 'next/image';

interface GlowingImageFrameProps {
  src?: string;
  alt?: string;
  className?: string;
  fallbackIcon?: React.ReactNode;
}

export default function GlowingImageFrame({ src, alt, className = '', fallbackIcon }: GlowingImageFrameProps) {
  return (
    <div className={`relative group ${className}`}>
      {/* Bordure animée gradient qui tourne - légère */}
      <div className="absolute -inset-[1px] rounded-2xl overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background: '#f2a900',
          }}
        />
        {/* Masque intérieur pour créer juste la bordure fine */}
        <div className="absolute inset-[1px] rounded-2xl carte" />
      </div>

      {/* Container principal avec l'image — ratio 16:9 conforme à l'admin (1920×1080) */}
      <div className="relative aspect-video rounded-2xl overflow-hidden z-10">
        {src ? (
          <Image
            src={src}
            alt={alt || ''}
            fill
            sizes="(max-width: 768px) 100vw, 60vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
          />
        ) : (
          <>
            <div className="absolute inset-0 bg-voile"></div>
            <div className="absolute inset-0 bg-grid opacity-30"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              {fallbackIcon}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
