import { ViewTransition } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound, permanentRedirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowLeft, ArrowRight, BookOpen, House, MapPin } from 'lucide-react';
import { Link, getPathname } from '@/i18n/navigation';
import { type Locale } from '@/i18n/routing';
import { getDestinationBySlug, getHouses, getPlaceRoutes, getPlaces, getTravelTimes } from '@/lib/data';
import { localizedAlternates } from '@/lib/seo';
import { isVector } from '@/lib/images';
import { destinationPhotoCredit } from '@/lib/photo-credits';
import { MERGED_DESTINATIONS } from '@/lib/destinations';
import { recommendHouses } from '@/lib/ranking';
import { getLowestNightlyPrice } from '@/lib/pricing';
import { destinationCentre, localized, nearbyPlaces, placesForDestination } from '@/lib/places';
import { site } from '@/lib/site';
import HouseCard from '@/components/cards/HouseCard';
import PlaceGrid from '@/components/places/PlaceGrid';
import GuideMapLazy from '@/components/places/GuideMapLazy';
import type { GuidePoint } from '@/components/places/GuideMap';

type Params = Promise<{ locale: string; slug: string }>;

// Refreshed at least hourly; saving in the admin refreshes it immediately
export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const destination = await getDestinationBySlug(slug);
  if (!destination) return { title: (await getTranslations({ locale, namespace: 'notFound' }))('metaTitle') };
  const t = await getTranslations({ locale, namespace: 'guide' });
  const tagline = destination.tagline ? localized(destination.tagline, locale) : '';
  const image = destination.imageUrl && !isVector(destination.imageUrl) ? destination.imageUrl : undefined;
  return {
    title: t('metaTitle', { name: destination.name }),
    description: tagline || t('metaDescription', { name: destination.name }),
    alternates: localizedAlternates(locale, { pathname: '/destinations/[slug]', params: { slug } }),
    ...(image ? { openGraph: { title: destination.name, images: [image] } } : {}),
  };
}

/**
 * Destination guide: what the place is like (the admin's story), what's worth seeing around it
 * (admin → Mesta, timed from the destination's centre) and the houses there.
 */
export default async function DestinationGuidePage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  // A destination merged into a bigger one: its old address moves there for good
  const mergedInto = MERGED_DESTINATIONS[slug];
  if (mergedInto) {
    permanentRedirect(getPathname({ locale: locale as Locale, href: { pathname: '/destinations/[slug]', params: { slug: mergedInto } } }));
  }
  const destination = await getDestinationBySlug(slug);
  if (!destination) notFound();

  const [t, tPlaces, tDest, allHouses, allPlaces, travelTimes] = await Promise.all([
    getTranslations('guide'),
    getTranslations('places'),
    getTranslations('destinations'),
    getHouses(),
    getPlaces(),
    getTravelTimes(),
  ]);
  const houses = recommendHouses(allHouses.filter((h) => h.destinationId === destination.id));
  const centre = destinationCentre(destination, houses);
  const places = placesForDestination(destination.id, centre, allPlaces, travelTimes);
  const routes = await getPlaceRoutes(places.filter((p) => p.kind === 'trail').map((p) => p.id));
  const km = (n: number) => n.toLocaleString(locale === 'en' ? 'en-GB' : 'sr-RS', { maximumFractionDigits: 1 });
  const story = destination.story ? localized(destination.story, locale) : '';
  const tagline = destination.tagline ? localized(destination.tagline, locale) : '';
  const image = destination.imageUrl ?? `/images/destination-${destination.slug}.svg`;
  const photoCredit = destinationPhotoCredit(destination.imageUrl);
  const placeHref = (s: string) => getPathname({ locale: locale as Locale, href: { pathname: '/places/[slug]', params: { slug: s } } });
  const houseHref = (s: string) => getPathname({ locale: locale as Locale, href: { pathname: '/houses/[slug]', params: { slug: s } } });
  const fromCentre = (p: (typeof places)[number]) =>
    centre && p.minutes > 0 ? t('fromCentre', { minutes: p.minutes, mode: tPlaces(`modesShort.${p.mode}`) }) : undefined;

  const points: GuidePoint[] = [
    ...places.map((p) => ({
      id: p.id,
      kind: 'place' as const,
      main: p.importance === 3,
      lat: p.lat,
      lng: p.lng,
      name: localized(p.name, locale),
      label: tPlaces(`kinds.${p.kind}`),
      detail: fromCentre(p),
      href: placeHref(p.slug),
      photo: p.imageUrl ?? undefined,
      photoCredit: p.imageCredit || undefined,
    })),
    ...houses
      .filter((h) => h.location.lat != null && h.location.lng != null)
      .map((h) => ({
        id: h.id,
        kind: 'house' as const,
        lat: h.location.lat!,
        lng: h.location.lng!,
        name: h.name,
        detail: t('priceFrom', { price: getLowestNightlyPrice(h) }),
        href: houseHref(h.slug),
        photo: h.photos[0],
      })),
  ];

  // Under each house: the two most important places closest to it
  const nearLine = (house: (typeof houses)[number]) => {
    const near = nearbyPlaces(house.location, allPlaces, 50, travelTimes)
      .sort((a, b) => b.importance - a.importance || a.minutes - b.minutes)
      .slice(0, 2);
    if (near.length === 0) return '';
    return t('nearLine', {
      places: near.map((p) => `${localized(p.name, locale)} ${tPlaces('time', { minutes: p.minutes })}`).join(' · '),
    });
  };

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name: destination.name,
    ...(tagline || story ? { description: tagline || story.slice(0, 300) } : {}),
    url: site.url + getPathname({ locale: locale as Locale, href: { pathname: '/destinations/[slug]', params: { slug } } }),
    ...(centre ? { geo: { '@type': 'GeoCoordinates', latitude: centre.lat, longitude: centre.lng } } : {}),
    ...(places.length
      ? {
          includesAttraction: places.slice(0, 20).map((p) => ({
            '@type': 'TouristAttraction',
            name: localized(p.name, locale),
            url: site.url + placeHref(p.slug),
          })),
        }
      : {}),
  };

  return (
    <div className="container mx-auto px-4 pb-24 pt-6 md:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <Link href="/destinations" className="inline-flex items-center gap-1.5 text-sm font-medium text-text/70 hover:text-primary">
        <ArrowLeft className="size-4" aria-hidden />
        {t('back')}
      </Link>

      {/* Hero: the same photo grows out of the destination tile */}
      <div className="relative mt-4 h-64 overflow-hidden rounded-2xl shadow-md md:h-[26rem] md:rounded-3xl">
        <ViewTransition name={`destination-${destination.id}`} share="vk-morph" default="none">
          <Image
            src={image}
            alt=""
            fill
            priority
            unoptimized={isVector(image)}
            quality={70}
            sizes="(min-width: 1280px) 1280px, 100vw"
            className="object-cover"
          />
        </ViewTransition>
        <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-white md:p-10">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent md:text-sm">
            <BookOpen className="size-4" aria-hidden /> {t('eyebrow')} · {tDest(`countries.${destination.country}`)}
          </p>
          <h1 className="mt-1 font-serif text-4xl font-bold text-balance md:text-6xl">{destination.name}</h1>
          {tagline && <p className="mt-2 max-w-2xl text-white/90 md:text-lg">{tagline}</p>}
        </div>
      </div>
      {photoCredit && <p className="mt-1.5 text-right text-xs text-text/50">{t('photoCredit', { credit: photoCredit })}</p>}

      {/* Quick links */}
      <nav aria-label={t('sections')} className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {[
          { id: 'gde-odsesti', label: t('stayTitle') },
          places.length > 0 && { id: 'sta-videti', label: t('seeTitle') },
          points.length > 0 && { id: 'mapa', label: t('mapTitle') },
        ]
          .filter((x): x is { id: string; label: string } => Boolean(x))
          .map((x) => (
            <a key={x.id} href={`#${x.id}`} className="shrink-0 rounded-full bg-white px-4 py-2 text-sm font-medium text-primary ring-1 ring-primary/15 hover:ring-primary/40">
              {x.label}
            </a>
          ))}
      </nav>

      {/* Story: the first paragraph, the rest folded so the houses come right after */}
      <section className="mt-8 max-w-3xl">
        {story ? (
          <div className="space-y-4 text-lg leading-relaxed text-text/85">
            {(() => {
              const [first, ...rest] = story.split(/\n\s*\n/).map((para) => para.trim()).filter(Boolean);
              return (
                <>
                  <p className="whitespace-pre-line">{first}</p>
                  {rest.length > 0 && (
                    <details className="group">
                      <summary className="cursor-pointer list-none text-base font-semibold text-accent-dark hover:text-primary [&::-webkit-details-marker]:hidden">
                        <span className="group-open:hidden">{t('readMore')} ↓</span>
                        <span className="hidden group-open:inline">{t('readLess')} ↑</span>
                      </summary>
                      <div className="mt-4 space-y-4">
                        {rest.map((para, i) => (
                          <p key={i} className="whitespace-pre-line">{para}</p>
                        ))}
                      </div>
                    </details>
                  )}
                </>
              );
            })()}
          </div>
        ) : (
          <p className="text-lg leading-relaxed text-text/80">{t('noStory', { name: destination.name })}</p>
        )}
      </section>

      {/* Where to stay – right after the intro, so nobody has to scroll past the whole guide */}
      <section id="gde-odsesti" className="mt-12 scroll-mt-28">
        <h2 className="font-serif text-2xl font-bold text-primary md:text-3xl">{t('stayTitle')}</h2>
        <p className="mb-6 mt-1 text-text/70">{houses.length > 0 ? t('staySubtitle') : t('noHouses')}</p>
        {houses.length > 0 && (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {houses.map((house) => {
              const line = nearLine(house);
              return (
                <li key={house.id} className="flex flex-col gap-2">
                  <HouseCard house={house} destinationName={destination.name} />
                  {line && (
                    <p className="inline-flex items-start gap-1.5 px-1 text-sm text-text/75">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-accent-dark" aria-hidden /> {line}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <Link
          href={houses.length > 0 ? { pathname: '/search', query: { destination: destination.slug } } : '/destinations'}
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-white hover:bg-accent-dark"
        >
          {houses.length > 0 ? t('searchAll', { name: destination.name }) : t('back')}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>

      {/* What to see */}
      {places.length > 0 && (
        <section id="sta-videti" className="mt-12 scroll-mt-28">
          <h2 className="font-serif text-2xl font-bold text-primary md:text-3xl">{t('seeTitle')}</h2>
          <p className="mb-5 mt-1 text-text/70">{t('seeSubtitle')}</p>
          <PlaceGrid
            allLabel={t('all')}
            topLabel={tPlaces('top')}
            items={places.map((p) => ({
              id: p.id,
              slug: p.slug,
              name: localized(p.name, locale),
              kind: p.kind,
              kindLabel: tPlaces(`kinds.${p.kind}`),
              main: p.importance === 3,
              detail: [p.routeKm != null ? t('trailLength', { km: km(p.routeKm) }) : '', fromCentre(p) ?? ''].filter(Boolean).join(' · ') || undefined,
              excerpt: localized(p.description, locale),
              imageUrl: p.imageUrl,
              imageCredit: p.imageCredit,
            }))}
          />
          {centre && <p className="mt-3 text-xs text-text/60">{t(places.some((p) => p.measured) ? 'estimateRoads' : 'estimate')}</p>}
        </section>
      )}

      {/* Map */}
      {points.length > 0 && (
        <section id="mapa" className="mt-12 scroll-mt-28">
          <h2 className="mb-4 font-serif text-2xl font-bold text-primary md:text-3xl">{t('mapTitle')}</h2>
          <div className="h-[60vh] min-h-80 overflow-hidden rounded-2xl ring-1 ring-primary/10 md:h-[32rem]">
            <GuideMapLazy points={points} routes={routes} openLabel={t('open')} label={t('mapLabel', { name: destination.name })} />
          </div>
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-text/60">
            <MapPin className="size-3.5" aria-hidden /> {t('mapLegend')}
          </p>
          {routes.length > 0 && <p className="mt-1 text-xs text-text/55">{t('routeCredit')}</p>}
        </section>
      )}

      {/* Phones: a button that always leads back to the houses */}
      {houses.length > 0 && (
        <a
          href="#gde-odsesti"
          className="fixed inset-x-4 bottom-4 z-30 flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 font-semibold text-white shadow-lg md:hidden"
        >
          <House className="size-4" aria-hidden /> {t('housesButton', { count: houses.length })}
        </a>
      )}
    </div>
  );
}
