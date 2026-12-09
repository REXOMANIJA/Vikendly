import { getTranslations } from 'next-intl/server';
import { ExternalLink, Navigation, Star } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { directionsUrl, localized, type NearbyPlace, type TravelMode } from '@/lib/places';
import { placeIcons, travelIcons } from '@/components/places/place-icons';

const MODES: TravelMode[] = ['walk', 'car'];

/**
 * "Šta je u blizini" on a house page: places from the guide (admin → Mesta) worked out from the
 * house pin, grouped by how you'd get there. Times are estimates, so they read "about 12 min".
 */
export default async function NearbyPlaces({ places, locale }: { places: NearbyPlace[]; locale: string }) {
  if (places.length === 0) return null;
  const t = await getTranslations('places');

  return (
    <div className="mt-6">
      <h3 className="font-semibold text-primary">{t('title')}</h3>
      <p className="mt-1 text-sm text-text/70">{t('intro')}</p>
      <div className="mt-4 space-y-5">
        {MODES.map((mode) => {
          const group = places.filter((p) => p.mode === mode);
          if (group.length === 0) return null;
          const ModeIcon = travelIcons[mode];
          return (
            <div key={mode}>
              <p className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-text/80">
                <ModeIcon className="size-4 text-accent-dark" aria-hidden />
                {t(`modes.${mode}`)}
              </p>
              <ul className="grid gap-2 sm:grid-cols-2">
                {group.map((p) => {
                  const Icon = placeIcons[p.kind];
                  const name = localized(p.name, locale);
                  return (
                    <li key={p.id} className="flex items-center gap-3 rounded-xl bg-white px-3 py-2.5 ring-1 ring-primary/5">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <Icon className="size-4.5" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium leading-snug text-text [overflow-wrap:anywhere]">
                          <Link
                            href={{ pathname: '/places/[slug]', params: { slug: p.slug } }}
                            className="underline-offset-2 hover:text-primary hover:underline"
                          >
                            {name}
                          </Link>
                          {p.importance === 3 && (
                            <Star className="ml-1 inline size-3.5 -translate-y-px fill-accent text-accent" aria-label={t('top')} />
                          )}
                        </span>
                        <span className="block text-xs text-text/65">
                          {t(`kinds.${p.kind}`)}
                          {' · '}
                          <a
                            href={directionsUrl(p, p.mode)}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${t('directionsFull')}: ${name}`}
                            className="inline-flex items-center gap-0.5 font-medium text-accent-dark underline-offset-2 hover:underline"
                          >
                            <Navigation className="size-3" aria-hidden />
                            {t('directions')}
                          </a>
                          {p.linkUrl && (
                            <>
                              {' · '}
                              <a
                                href={p.linkUrl}
                                target="_blank"
                                rel="noopener noreferrer nofollow"
                                className="inline-flex items-center gap-0.5 font-medium text-accent-dark underline-offset-2 hover:underline"
                              >
                                {p.kind === 'trail' ? t('openTrail') : t('more')}
                                <ExternalLink className="size-3" aria-hidden />
                              </a>
                            </>
                          )}
                        </span>
                      </span>
                      <span className="shrink-0 whitespace-nowrap text-sm font-medium text-primary">
                        {t('time', { minutes: p.minutes })}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
      {places.some((p) => p.measured) && <p className="mt-3 text-xs text-text/55">{t('credit')}</p>}
    </div>
  );
}
