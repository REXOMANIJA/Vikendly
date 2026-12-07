import { ExternalLink, MapPinOff } from 'lucide-react';
import { mapFallbackTexts } from '@/lib/map-style';

/**
 * Shown in place of a map when the visitor's browser can't draw one (no WebGL2: old phones,
 * some office PCs). `link` = the same spot on OpenStreetMap; never given for a house (no address).
 */
export default function MapUnavailable({ locale, link }: { locale: string; link?: { lat: number; lng: number; zoom: number } }) {
  const text = mapFallbackTexts(locale);
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-sand p-6 text-center">
      <MapPinOff className="size-8 text-primary/60" aria-hidden />
      <p className="font-medium text-primary">{text.title}</p>
      <p className="max-w-sm text-sm text-text/70">{text.text}</p>
      {link && (
        <a
          href={`https://www.openstreetmap.org/?mlat=${link.lat}&mlon=${link.lng}#map=${link.zoom}/${link.lat}/${link.lng}`}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-primary ring-1 ring-primary/15 hover:ring-primary/40"
        >
          {text.open} <ExternalLink className="size-3.5" aria-hidden />
        </a>
      )}
    </div>
  );
}
