import Link from 'next/link';
import Image from 'next/image';
import { couleurEtiquette } from '@/lib/couleurs';
import { insecable } from '@/lib/typo';
import type { Projet } from '@/lib/api';

interface ProjetCardProps {
  projet: Projet;
  index?: number;
}

/** Une réalisation : la photo, le titre, le lieu. */
export default function ProjetCard({ projet }: ProjetCardProps) {
  return (
    <Link prefetch={false} href={`/realisations/${projet.slug}`} className="group carte piece flex flex-col overflow-hidden rounded-[1.75rem] transition-transform duration-300 hover:-translate-y-1">
      <div className="relative aspect-[4/3] overflow-hidden" style={couleurEtiquette(projet.category?.color)}>
        {projet.image?.url && (
          <Image
            src={projet.image.url}
            alt={projet.image.alt || projet.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        {projet.category && (
          <span className="absolute left-4 top-4 -rotate-2 rounded-xl px-3 py-1 text-sm font-semibold" style={couleurEtiquette(projet.category.color)}>
            {projet.category.name}
          </span>
        )}
      </div>
      <div className="p-6">
        <h3 className="text-2xl font-bold leading-tight text-encre line-clamp-3 decoration-tomate decoration-[3px] underline-offset-4 group-hover:underline">{insecable(projet.title)}</h3>
        <p className="mt-2 line-clamp-2">
          {[projet.location, projet.event_name || projet.surface].filter(Boolean).join(', ')}
        </p>
      </div>
    </Link>
  );
}
