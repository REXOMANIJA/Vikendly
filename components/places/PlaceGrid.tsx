'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Star } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { skipResize } from '@/lib/images';
import type { PlaceKind } from '@/lib/places';
import { placeIcons } from '@/components/places/place-icons';

export type PlaceGridItem = {
  id: string;
  slug: string;
  name: string;
  kind: PlaceKind;
  kindLabel: string;
  main: boolean;
  /** e.g. "oko 20 min kolima od centra" */
  detail?: string;
  excerpt?: string;
  imageUrl?: string | null;
  /** Author + licence, shown on the photo (free licences require it) */
  imageCredit?: string;
};

/**
 * "Šta videti": the guide's places as cards, with buttons to show only one kind (vidikovci,
 * reke…). The buttons appear when there are at least two kinds. Texts come translated from the page.
 */
export default function PlaceGrid({
  items,
  allLabel,
  topLabel,
}: {
  items: PlaceGridItem[];
  allLabel: string;
  topLabel: string;
}) {
  const [kind, setKind] = useState<PlaceKind | ''>('');
  const kinds = [...new Map(items.map((i) => [i.kind, i.kindLabel])).entries()];
  const shown = kind ? items.filter((i) => i.kind === kind) : items;

  return (
    <>
      {kinds.length > 1 && (
        <div className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group">
          {[['', allLabel] as const, ...kinds].map(([value, text]) => (
            <button
              key={value || 'all'}
              type="button"
              aria-pressed={kind === value}
              onClick={() => setKind(value as PlaceKind | '')}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium ring-1 transition-colors ${
                kind === value ? 'bg-primary text-white ring-primary' : 'bg-white text-text/80 ring-primary/15 hover:ring-primary/40'
              }`}
            >
              {text}
            </button>
          ))}
        </div>
      )}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => {
          const Icon = placeIcons[p.kind];
          return (
            <li key={p.id}>
              <Link
                href={{ pathname: '/places/[slug]', params: { slug: p.slug } }}
                className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-primary/10 transition-shadow hover:shadow-lg"
              >
                {/* Without a photo a low band with the kind's icon, so the cards don't look empty */}
                <div className={`relative overflow-hidden bg-sand ${p.imageUrl ? 'aspect-[16/10]' : 'h-24'}`}>
                  {p.imageUrl ? (
                    <Image
                      src={p.imageUrl}
                      alt=""
                      fill
                      unoptimized={skipResize(p.imageUrl)}
                      quality={70}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center bg-gradient-to-br from-primary/15 to-sand text-primary/60">
                      <Icon className="size-9" aria-hidden />
                    </div>
                  )}
                  {p.imageUrl && p.imageCredit && (
                    <span className="absolute bottom-0 right-0 max-w-full truncate rounded-tl-md bg-black/45 px-1.5 py-0.5 text-[10px] leading-tight text-white/90">
                      {p.imageCredit}
                    </span>
                  )}
                  {p.main && (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-xs font-semibold text-accent-dark">
                      <Star className="size-3 fill-accent text-accent" aria-hidden /> {topLabel}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-accent-dark">
                    <Icon className="size-3.5" aria-hidden /> {p.kindLabel}
                  </p>
                  <h3 className="mt-1 font-serif text-lg font-bold leading-snug text-primary">{p.name}</h3>
                  {p.excerpt && <p className="mt-1 line-clamp-3 text-sm text-text/75">{p.excerpt}</p>}
                  {p.detail && <p className="mt-auto pt-2 text-sm font-medium text-text/70">{p.detail}</p>}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
