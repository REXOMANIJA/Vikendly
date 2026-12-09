import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowLeft, ExternalLink, Navigation, Route, Star } from 'lucide-react';
import { Link, getPathname } from '@/i18n/navigation';
import { type Locale } from '@/i18n/routing';
import { getDestinations, getHouses, getPlaceBySlug, getPlaceRoutes, getPlaces, getTravelTimes } from '@/lib/data';
import { localizedAlternates } from '@/lib/seo';
import { isVector, skipResize } from '@/lib/images';
import { getLowestNightlyPrice } from '@/lib/pricing';
import { closestHouses, directionsUrl, housesNearPlace, localized, placesNearPlace, type TravelMode } from '@/lib/places';
import { site } from '@/lib/site';
import HouseCard from '@/components/cards/HouseCard';
import GuideMapLazy from '@/components/places/GuideMapLazy';
import type { GuidePoint } from '@/components/places/GuideMap';
import { placeIcons, travelIcons } from '@/components/places/place-icons';

type Params = Promise<{ locale: string; slug: string }>;

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const place = await getPlaceBySlug(slug);
  if (!place) return { title: (await getTranslations({ locale, namespace: 'notFound' }))('metaTitle') };
  const [t, tPlaces] = await Promise.all([
    getTranslations({ locale, namespace: 'guide' }),
    getTranslations({ locale, namespace: 'places' }),
  ]);
  const name = localized(place.name, locale);
  const kind = tPlaces(`kinds.${place.kind}`);
  const description = localized(place.description, locale);
  const image = place.imageUrl && !isVector(place.imageUrl) ? place.imageUrl : undefined;
  return {
    title: t('placeMeta', { name, kind }),
    description: description ? description.slice(0, 160) : t('placeMetaDescription', { name, kind }),
    alternates: localizedAlternates(locale, { pathname: '/places/[slug]', params: { slug } }),
    ...(image ? { openGraph: { title: name, images: [image] } } : {}),
  };
}

/** Is this a link to a trail on Wikiloc? Then the button says so. */
const isWikiloc = (url: string) => {
  try {
    return /(^|\.)wikiloc\.com$/i.test(new URL(url).hostname);
  } catch {
    return false;
  }
};

/** One place of the guide: what it is, where (map), the houses near it and what else is close */
export default async function PlacePage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const place = await getPlaceBySlug(slug);
  if (!place) notFound();

  const [t, tPlaces, houses, places, destinations, routes, travelTimes] = await Promise.all([
    getTranslations('guide'),
    getTranslations('places'),
    getHouses(),
    getPlaces(),
    getDestinations(),
    getPlaceRoutes([place.id]),
    getTravelTimes(),
  ]);
  const km = (n: number) => n.toLocaleString(locale === 'en' ? 'en-GB' : 'sr-RS', { maximumFractionDigits: 1 });
  const name = localized(place.name, locale);
  const description = localized(place.description, locale);
  const destination = destinations.find((d) => d.id === place.destinationId);
  const destinationName = (id: string) => destinations.find((d) => d.id === id)?.name;
  // Houses that list this place; if none, still the closest houses within an hour's drive
  const listing = housesNearPlace(place, houses, travelTimes);
  const near = listing.length > 0 ? listing : closestHouses(place, houses, 6, travelTimes);
  const alsoNear = placesNearPlace(place, places, 6, travelTimes);
  const Icon = placeIcons[place.kind];
  const houseHref = (s: string) => getPathname({ locale: locale as Locale, href: { pathname: '/houses/[slug]', params: { slug: s } } });
  const placeHref = (s: string) => getPathname({ locale: locale as Locale, href: { pathname: '/places/[slug]', params: { slug: s } } });
  const tripText = (trip: { minutes: number; mode: TravelMode }) =>
    `${tPlaces('time', { minutes: trip.minutes })} ${tPlaces(`modesShort.${trip.mode}`)}`;

  const points: GuidePoint[] = [
    { id: place.id, kind: 'focus', lat: place.lat, lng: place.lng, name, label: tPlaces(`kinds.${place.kind}`) },
    ...near.map(({ house, trip }) => ({
      id: house.id,
      kind: 'house' as const,
      lat: house.location.lat!,
      lng: house.location.lng!,
      name: house.name,
      label: tripText(trip),
      detail: t('priceFrom', { price: getLowestNightlyPrice(house) }),
      href: houseHref(house.slug),
      photo: house.photos[0],
    })),
    ...alsoNear.map((p) => ({
      id: p.id,
      kind: 'place' as const,
      main: p.importance === 3,
      lat: p.lat,
      lng: p.lng,
      name: localized(p.name, locale),
      label: tPlaces(`kinds.${p.kind}`),
      detail: tripText(p),
      href: placeHref(p.slug),
    })),
  ];

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'TouristAttraction',
    name,
    ...(description ? { description } : {}),
    url: site.url + placeHref(place.slug),
    geo: { '@type': 'GeoCoordinates', latitude: place.lat, longitude: place.lng },
    ...(place.imageUrl && !isVector(place.imageUrl) ? { image: place.imageUrl } : {}),
  };

  return (
    <div className="container mx-auto px-4 py-6 md:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      {destination ? (
        <Link
          href={{ pathname: '/destinations/[slug]', params: { slug: destination.slug } }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-text/70 hover:text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t('placeBack', { name: destination.name })}
        </Link>
      ) : (
        <Link href="/destinations" className="inline-flex items-center gap-1.5 text-sm font-medium text-text/70 hover:text-primary">
          <ArrowLeft className="size-4" aria-hidden />
          {t('back')}
        </Link>
      )}

      <div className="mt-4 grid gap-6 lg:grid-cols-2 lg:gap-10">
        <div>
          <p className="inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wide text-accent-dark">
            <Icon className="size-4" aria-hidden /> {tPlaces(`kinds.${place.kind}`)}
            {destination && <span className="text-text/50">· {destination.name}</span>}
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-balance text-primary md:text-5xl">{name}</h1>
          {place.routeKm != null && (
            <p className="mt-2 inline-flex items-center gap-1.5 font-medium text-primary">
              <Route className="size-4 text-accent-dark" aria-hidden /> {t('trailLength', { km: km(place.routeKm) })}
            </p>
          )}
          {place.importance === 3 && (
            <p className="mt-2 ml-2 inline-flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-0.5 text-sm font-semibold text-accent-dark">
              <Star className="size-3.5 fill-accent text-accent" aria-hidden /> {tPlaces('top')}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href={directionsUrl(place)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-white hover:bg-accent-dark"
            >
              <Navigation className="size-4" aria-hidden />
              {tPlaces('directionsFull')}
            </a>
            {place.linkUrl && (
              <a
                href={place.linkUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-primary ring-1 ring-primary/20 hover:ring-primary/40"
              >
                {isWikiloc(place.linkUrl) ? t('openWikiloc') : place.kind === 'trail' ? tPlaces('openTrail') : t('openLink')}
                <ExternalLink className="size-4" aria-hidden />
              </a>
            )}
          </div>
          {description && (
            <div className="mt-5 space-y-3 text-base leading-relaxed text-text/85 md:text-lg">
              {description.split(/\n\s*\n/).map((para, i) => (
                <p key={i} className="whitespace-pre-line">{para.trim()}</p>
              ))}
            </div>
          )}
        </div>

        {place.imageUrl ? (
          // Photo first on phones; on wide screens it stays in view next to the longer text
          <figure className="order-first lg:order-none lg:sticky lg:top-24 lg:self-start">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-sand shadow-md">
              <Image
                src={place.imageUrl}
                alt={name}
                fill
                priority
                unoptimized={skipResize(place.imageUrl)}
                quality={75}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            {place.imageCredit && <figcaption className="mt-1.5 text-xs text-text/55">{place.imageCredit}</figcaption>}
          </figure>
        ) : (
          <div className="aspect-[4/3] overflow-hidden rounded-2xl ring-1 ring-primary/10">
            <GuideMapLazy points={points} routes={routes} openLabel={t('open')} label={t('mapPlaceLabel', { name })} />
          </div>
        )}
      </div>
      {routes.length > 0 && place.routeSource.startsWith('osm:') && (
        <p className="mt-2 text-xs text-text/55">{t('routeCredit')}</p>
      )}

      {/* Houses near */}
      <section className="mt-12">
        <h2 className="font-serif text-2xl font-bold text-primary md:text-3xl">{t('housesTitle')}</h2>
        <p className="mb-6 mt-1 text-text/70">{listing.length > 0 ? t('housesSubtitle') : near.length > 0 ? t('closestSubtitle') : t('noNearHouses')}</p>
        {near.length > 0 && (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {near.slice(0, 9).map(({ house, trip }) => {
              const ModeIcon = travelIcons[trip.mode];
              return (
                <li key={house.id} className="flex flex-col gap-2">
                  <HouseCard house={house} destinationName={destinationName(house.destinationId)} />
                  <p className="inline-flex items-center gap-1.5 px-1 text-sm font-medium text-primary">
                    <ModeIcon className="size-4 text-accent-dark" aria-hidden /> {t('toHere', { time: tripText(trip) })}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
        {near.length === 0 && destination && (
          <Link
            href={{ pathname: '/destinations/[slug]', params: { slug: destination.slug } }}
            className="inline-flex items-center gap-2 font-semibold text-accent-dark hover:underline"
          >
            {t('placeBack', { name: destination.name })}
          </Link>
        )}
      </section>

      {/* Map with houses and other places (when the photo took the map's place above) */}
      {place.imageUrl && (
        <section className="mt-12">
          <h2 className="mb-4 font-serif text-2xl font-bold text-primary md:text-3xl">{t('mapTitle')}</h2>
          <div className="h-[55vh] min-h-72 overflow-hidden rounded-2xl ring-1 ring-primary/10 md:h-[28rem]">
            <GuideMapLazy points={points} routes={routes} openLabel={t('open')} label={t('mapPlaceLabel', { name })} />
          </div>
        </section>
      )}

      {/* Other places close by */}
      {alsoNear.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 font-serif text-2xl font-bold text-primary md:text-3xl">{t('alsoTitle')}</h2>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {alsoNear.map((p) => {
              const PIcon = placeIcons[p.kind];
              return (
                <li key={p.id}>
                  <Link
                    href={{ pathname: '/places/[slug]', params: { slug: p.slug } }}
                    className="flex items-center gap-3 rounded-xl bg-white px-3 py-2.5 ring-1 ring-primary/10 hover:ring-primary/30"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <PIcon className="size-4.5" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium leading-snug text-text [overflow-wrap:anywhere]">{localized(p.name, locale)}</span>
                      <span className="block text-xs text-text/65">{tPlaces(`kinds.${p.kind}`)}</span>
                    </span>
                    <span className="shrink-0 whitespace-nowrap text-sm font-medium text-primary">{tPlaces('time', { minutes: p.minutes })}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <p className="mt-8 text-xs text-text/60">
        {t([...near.map((x) => x.trip), ...alsoNear].some((x) => x.measured) ? 'estimateRoads' : 'estimate')}
      </p>
    </div>
  );
}
