import Gallery from '@/components/house/Gallery';
import HouseMap from '@/components/house/HouseMap';
import NearbyPlaces from '@/components/house/NearbyPlaces';
import { linesNotInNearby, localized, nearbyPlaces } from '@/lib/places';
import { getTranslations } from 'next-intl/server';
import {
  ArrowLeft,
  Check,
  X,
  Clock,
  Users,
  BedDouble,
  Bath,
  DoorOpen,
  CalendarDays,
  BadgeCheck,
  CircleDot,
  Route,
  Sparkles,
  Eye,
} from 'lucide-react';
import AmenityList from '@/components/house/AmenityList';
import { amenityIcons } from '@/components/house/amenity-icons';
import { sortAmenities } from '@/lib/amenities';
import { summarizeRules, type RuleAnswer } from '@/lib/rules';
import VerifiedBadge from '@/components/VerifiedBadge';
import { formatDate, formatDateRange, formatVisitMonth, parseDateParam } from '@/lib/dates';
import { Link, getPathname } from '@/i18n/navigation';
import type { House } from '@/types';
import { type Locale } from '@/i18n/routing';
import { site } from '@/lib/site';
import {
  getDestinations,
  getHouseReviews,
  getPlaces,
  getSimilarHouses,
  getTravelTimes,
} from '@/lib/data';
import Stars from '@/components/Stars';
import FavoriteButton from '@/components/FavoriteButton';
import ShareButton from '@/components/ShareButton';
import HouseReviews from '@/components/house/HouseReviews';
import { houseStructuredData } from '@/lib/structured-data';
import { PriceCalculatorFromUrl } from '@/components/house/PriceCalculator';
import { getLowestNightlyPrice, hasUnits, isVenue, perPersonFrom } from '@/lib/pricing';
import HouseUnits from '@/components/house/HouseUnits';
import HouseCard from '@/components/cards/HouseCard';
import MobileBookingBar from '@/components/house/MobileBookingBar';

const eur = (n: number) => `€${n}`;

/**
 * Everything on a house page. Used by the public page (/kuce/[slug]) and by the private
 * preview link (/pregled/[token]), which shows a notice on top, leaves the page out of Google's
 * data and can't send booking requests.
 */
export default async function HouseDetails({
  house,
  locale,
  preview,
}: {
  house: House;
  locale: string;
  /** Private preview link: whether the house is already published */
  preview?: { published: boolean };
}) {
  const slug = house.slug;
  const t = await getTranslations('house');
  const tAmenity = await getTranslations('amenities');
  // Catalogue order; ids without a label (removed options) are skipped
  const amenityIds = sortAmenities(house.amenities).filter((id) => tAmenity.has(id as 'wifi'));
  const tCountry = await getTranslations('destinations.countries');
  const [destinations, similar, reviews, places, travelTimes] = await Promise.all([
    getDestinations(),
    getSimilarHouses(house),
    getHouseReviews(house.id),
    getPlaces(),
    getTravelTimes(),
  ]);
  // Guide places near the house (admin → Mesta), worked out from the house pin
  const nearby = nearbyPlaces(house.location, places, 12, travelTimes);
  const tPlaces = await getTranslations('places');
  const destinationOf = (id: string) => destinations.find((d) => d.id === id);
  const destination = destinationOf(house.destinationId);
  const tVerified = await getTranslations('verified');
  const verifiedOn = parseDateParam(house.verifiedAt);
  const hasDayCapacity = house.dayCapacity != null && house.dayCapacity > house.capacity;
  // A listing with units shows each unit's rules in its own card instead of one list here
  const withUnits = hasUnits(house);
  // Event venue: nobody sleeps there, booked per party day
  const venue = isVenue(house);
  // Admin's rules text; the English page falls back to Serbian when no English text was written
  const rulesText = house.rulesText ? house.rulesText[locale as Locale] || house.rulesText.sr : '';

  // Parties, pets, smoking and times for the whole listing (combined from the units when it has them)
  const ruleSummary = summarizeRules(house);
  const ruleLabel = (answer: RuleAnswer, yes: string, no: string, some: string) =>
    answer.state === 'yes' ? yes : answer.state === 'no' ? no : t(some as 'partiesSome', { units: answer.units.join(', ') });
  const ruleItems = [
    { state: ruleSummary.parties.state, label: ruleLabel(ruleSummary.parties, t('partiesAllowed'), t('partiesNotAllowed'), 'partiesSome') },
    { state: ruleSummary.pets.state, label: ruleLabel(ruleSummary.pets, t('petsAllowed'), t('petsNotAllowed'), 'petsSome') },
    { state: ruleSummary.smoking.state, label: ruleLabel(ruleSummary.smoking, t('smokingAllowed'), t('smokingNotAllowed'), 'smokingSome') },
  ];
  // Holiday prices still to come, for the whole house or per unit (shown as arrival – departure)
  const today = new Date().toISOString().slice(0, 10);
  const specialLines = [
    ...(house.pricing.specials ?? []).map((s) => ({ s, unit: '', partyPerPerson: false as boolean | undefined })),
    ...(house.units ?? []).flatMap((u) => (u.specials ?? []).map((s) => ({ s, unit: u.name, partyPerPerson: u.partyOnly && u.perPerson }))),
  ]
    .filter(({ s }) => s.lastNight >= today)
    .sort((a, b) => a.s.firstNight.localeCompare(b.s.firstNight))
    .map(({ s, unit, partyPerPerson }) => {
      const first = parseDateParam(s.firstNight)!;
      // Party price: for a party on any day from first to last (days, not nights)
      if (s.maxGuests != null) {
        const last = parseDateParam(s.lastNight)!;
        return t('specialLineParty', {
          label: s.label || t('specialDefault'),
          unit,
          count: s.maxGuests,
          dates: s.firstNight === s.lastNight ? formatDate(first, locale) : formatDateRange(first, last, locale),
          price: eur(s.price),
        });
      }
      if (partyPerPerson) {
        const last = parseDateParam(s.lastNight)!;
        return t('specialLinePerPerson', {
          label: s.label || t('specialDefault'),
          unit,
          dates: s.firstNight === s.lastNight ? formatDate(first, locale) : formatDateRange(first, last, locale),
          price: eur(s.price),
        });
      }
      const departure = parseDateParam(s.lastNight)!;
      departure.setDate(departure.getDate() + 1);
      const values = {
        label: s.label || t('specialDefault'),
        unit,
        dates: formatDateRange(first, departure, locale),
        price: eur(s.price),
      };
      const line = unit ? t('specialLineUnit', values) : t('specialLine', values);
      return s.minNights ? `${line} (${t('specialMin', { count: s.minNights })})` : line;
    });
  // Distances and nearby places (admin → "Udaljenosti"), one per line
  const nearbyText = house.nearby ? house.nearby[locale as Locale] || house.nearby.sr : '';
  // Lines about a place the automatic "Šta je u blizini" list already shows are left out (no two times)
  const nearbyLines = linesNotInNearby(nearbyText.split('\n').map((line) => line.trim()).filter(Boolean), nearby);

  // Quick links to the parts of this page (desktop)
  const sectionLinks = [
    { id: 'opis', label: t('nav.about') },
    amenityIds.length > 0 && { id: 'sadrzaj', label: t('nav.amenities') },
    withUnits && { id: 'delovi', label: t('nav.units') },
    { id: 'pravila', label: t('nav.rules') },
    house.rating && { id: 'ocene', label: t('nav.reviews') },
    { id: 'lokacija', label: t('nav.location') },
  ].filter((x): x is { id: string; label: string } => Boolean(x));

  // Lets Google show the house with photo, place, price and stars in search results (G8)
  const structuredData = preview ? null : houseStructuredData({
    house,
    reviews,
    destinationName: destination?.name,
    country: destination?.country,
    url: site.url + getPathname({ locale: locale as Locale, href: { pathname: '/houses/[slug]', params: { slug } } }),
    description: house.description[locale as Locale],
  });

  return (
    <>
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
        />
      )}
      {preview && (
        <div role="status" className="bg-primary text-white">
          <div className="container mx-auto flex items-start gap-3 px-4 py-3 text-sm">
            <Eye className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
            <p>
              <strong className="font-semibold">{t('preview.title')}</strong>{' '}
              {preview.published ? t('preview.published') : t('preview.notPublished')}
            </p>
          </div>
        </div>
      )}
      <div className="container mx-auto px-4 pt-6 pb-16">
        <Link
          href="/search"
          transitionTypes={['nav-back']}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-text/70 hover:text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t('back')}
        </Link>

        {/* Title */}
        <header className="mt-4 mb-6">
          {destination && (
            <p className="text-sm font-semibold uppercase tracking-wider text-accent-dark">
              {/* The destination opens its guide (what to see around, other houses) */}
              <Link
                href={{ pathname: '/destinations/[slug]', params: { slug: destination.slug } }}
                className="underline-offset-4 hover:underline"
              >
                {destination.name}
              </Link>{' '}
              · {tCountry(destination.country)}
            </p>
          )}
          {/* Save + share sit on the title's line (below it on phones when the name is long) */}
          <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <h1 className="min-w-0 font-serif text-3xl md:text-5xl font-bold text-primary text-balance">
              {house.name}
            </h1>
            <span className="flex shrink-0 gap-2">
              <FavoriteButton slug={house.slug} name={house.name} variant="pill" />
              <ShareButton
                title={house.name}
                text={t('shareText', { name: house.name, destination: destination?.name ?? '' })}
              />
            </span>
          </div>
          {(verifiedOn || house.rating) && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {verifiedOn && <VerifiedBadge />}
            {house.rating && (
              <a href="#ocene" className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-primary ring-1 ring-primary/15 hover:bg-primary/5">
                <Stars value={house.rating.average} label={t('reviews.starsLabel', { average: house.rating.average })} />
                {house.rating.average.toLocaleString(locale === 'en' ? 'en' : 'sr-Latn', { minimumFractionDigits: 1 })}
                <span className="font-normal text-text/60">({house.rating.count})</span>
              </a>
            )}
          </div>
          )}
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-text/80">
            {!venue && (
              <li className="inline-flex items-center gap-1.5">
                <BedDouble className="size-4" aria-hidden /> {t('sleeps', { count: house.capacity })}
              </li>
            )}
            {hasDayCapacity && (
              <li className="inline-flex items-center gap-1.5">
                <Users className="size-4" aria-hidden /> {t('dayCapacity', { count: house.dayCapacity! })}
              </li>
            )}
            {house.bedrooms != null && (
              <li className="inline-flex items-center gap-1.5">
                <DoorOpen className="size-4" aria-hidden /> {t('bedrooms', { count: house.bedrooms })}
              </li>
            )}
            {house.bathrooms != null && (
              <li className="inline-flex items-center gap-1.5">
                <Bath className="size-4" aria-hidden /> {t('bathrooms', { count: house.bathrooms })}
              </li>
            )}
          </ul>
        </header>

        <Gallery photos={house.photos} name={house.name} />

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          {/* Details */}
          <div className="space-y-10 lg:col-span-7">
            {/* Desktop: links to each part of the page, stay under the header while scrolling */}
            <nav
              aria-label={t('nav.label')}
              className="sticky top-16 z-20 -mx-2 hidden border-b border-primary/10 bg-background/95 px-2 backdrop-blur lg:block"
            >
              <ul className="flex gap-1">
                {sectionLinks.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="inline-block border-b-2 border-transparent px-3 py-3 text-sm font-semibold text-text/70 transition-colors hover:border-accent hover:text-primary"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            {verifiedOn && (
              <section className="flex gap-4 rounded-2xl border border-primary/15 bg-primary/5 p-5">
                <BadgeCheck className="size-8 shrink-0 text-primary" strokeWidth={1.75} aria-hidden />
                <div>
                  <h2 className="font-serif text-xl font-bold text-primary">{tVerified('title')}</h2>
                  <p className="mt-1 text-text/85">
                    {tVerified('text', { month: formatVisitMonth(verifiedOn, locale) })}
                  </p>
                </div>
              </section>
            )}
            <section id="opis" className="scroll-mt-40">
              <h2 className="font-serif text-2xl font-bold text-primary">{t('aboutTitle')}</h2>
              <p className="mt-3 text-lg leading-relaxed text-text/85">
                {house.description[locale as Locale]}
              </p>
            </section>

            {amenityIds.length > 0 && (
              <section id="sadrzaj" className="scroll-mt-40">
                <h2 className="font-serif text-2xl font-bold text-primary">{t('amenitiesTitle')}</h2>
                <AmenityList
                  moreLabel={t('amenitiesMore', { count: amenityIds.length })}
                  lessLabel={t('amenitiesLess')}
                >
                  {amenityIds.map((id) => {
                    const Icon = amenityIcons[id] ?? Check;
                    return (
                      <span key={id} className="contents">
                        <Icon className="size-5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden />
                        <span>{tAmenity(id as 'wifi')}</span>
                      </span>
                    );
                  })}
                </AmenityList>
              </section>
            )}

            {withUnits && (
              <div id="delovi" className="scroll-mt-40">
                <HouseUnits units={house.units!} sundayWeekend={house.pricing.sundayWeekend === true} oneOffer={house.oneOffer === true} />
              </div>
            )}

            {specialLines.length > 0 && (
              <section className="rounded-2xl bg-primary p-5 text-white">
                <h2 className="inline-flex items-center gap-2 font-serif text-xl font-bold">
                  <Sparkles className="size-5 text-accent" aria-hidden /> {t('specialTitle')}
                </h2>
                <ul className="mt-3 space-y-1.5 text-white/90">
                  {specialLines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </section>
            )}

            <section id="pravila" className="scroll-mt-40">
              <h2 className="font-serif text-2xl font-bold text-primary">{t('rulesTitle')}</h2>
              <ul className="mt-4 space-y-3">
                {ruleSummary.times.map((time) => (
                  <li key={time.unit ?? 'all'} className="flex items-center gap-3">
                    <Clock className="size-5 shrink-0 text-primary" aria-hidden />
                    {time.unit
                      ? t('rulesTimesUnit', { unit: time.unit, in: time.checkIn, out: time.checkOut })
                      : `${t('checkInTime', { time: time.checkIn })} · ${t('checkOutTime', { time: time.checkOut })}`}
                  </li>
                ))}
                {/* A venue is booked for one day, so there is no minimum stay; one night is no rule worth showing */}
                {!venue && house.pricing.minNights > 1 && (
                  <li className="flex items-center gap-3">
                    <CalendarDays className="size-5 text-primary" aria-hidden />
                    {t('minNights', { count: house.pricing.minNights })}
                  </li>
                )}
                {hasDayCapacity && !withUnits && (
                  <li className="flex items-start gap-3">
                    <Users className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                    {t('capacityNote', {
                      sleeps: t('upTo', { count: house.capacity }),
                      day: t('upTo', { count: house.dayCapacity! }),
                    })}
                  </li>
                )}
                {ruleItems.map(({ state, label }) => (
                  <li key={label} className="flex items-start gap-3">
                    {state === 'yes' ? (
                      <Check className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                    ) : state === 'no' ? (
                      <X className="mt-0.5 size-5 shrink-0 text-accent-dark" aria-hidden />
                    ) : (
                      <CircleDot className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                    )}
                    {label}
                  </li>
                ))}
              </ul>
              {/* Everything else, in the owner's words (admin → "Pravila kuće") */}
              {rulesText && (
                <div className="mt-5 rounded-2xl bg-white p-5 ring-1 ring-primary/10">
                  <p className="whitespace-pre-line leading-relaxed text-text/85">{rulesText}</p>
                </div>
              )}
            </section>

            {house.rating && <HouseReviews reviews={reviews} summary={house.rating} locale={locale} />}

            <section id="lokacija" className="scroll-mt-40">
              <h2 className="mb-4 font-serif text-2xl font-bold text-primary">{t('locationTitle')}</h2>
              <HouseMap
                name={house.name}
                lat={house.location.lat}
                lng={house.location.lng}
                placeLabel={destination ? `${destination.name}, ${tCountry(destination.country)}` : undefined}
                places={nearby.map((p) => ({
                  id: p.id,
                  lat: p.lat,
                  lng: p.lng,
                  close: p.mode !== 'car',
                  label: `${localized(p.name, locale)} · ${tPlaces('time', { minutes: p.minutes })} ${tPlaces(`modesShort.${p.mode}`)}`,
                }))}
              />
              <NearbyPlaces places={nearby} locale={locale} />
              {nearbyLines.length > 0 && (
                <div className="mt-5">
                  <h3 className="font-semibold text-primary">{nearby.length > 0 ? t('nearbyMoreTitle') : t('nearbyTitle')}</h3>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {nearbyLines.map((line) => (
                      <li key={line} className="flex items-start gap-2.5 rounded-xl bg-white px-3 py-2.5 text-sm text-text/85">
                        <Route className="mt-0.5 size-4 shrink-0 text-accent-dark" aria-hidden />
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </div>

          {/* Price + contact, sticks while scrolling on desktop. Taller than the screen (several
              units, contact form)? It scrolls on its own while the mouse is over it, then the page
              carries on. Padding keeps the box shadow visible; while the date calendar is open the
              box stops clipping so the calendar isn't cut off. */}
          <aside id="booking-box" className="lg:col-span-5">
            <div className="lg:sticky lg:top-24 lg:-mx-4 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:px-4 lg:pb-4 lg:[scrollbar-width:thin] lg:has-[[role=dialog]]:overflow-visible">
              <PriceCalculatorFromUrl house={house} preview={Boolean(preview)} />
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="mt-16">
            <h2 className="font-serif text-2xl md:text-3xl font-bold text-primary mb-6">{t('similarTitle')}</h2>
            {/* Phones: one row you swipe sideways, like "Izdvojeno za ovaj vikend"; wider screens: a grid */}
            <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
              {similar.map((h) => (
                <div key={h.id} className={`${similar.length > 1 ? 'w-[85%]' : 'w-full'} shrink-0 snap-start sm:w-auto`}>
                  <HouseCard house={h} destinationName={destinationOf(h.destinationId)?.name} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Phones: price and a shortcut to the calculator, hidden while the calculator is on screen */}
      <MobileBookingBar
        targetId="booking-box"
        price={
          perPersonFrom(house) !== undefined
            ? t(venue ? 'mobilePricePerPersonParty' : 'mobilePricePerPerson', { price: eur(perPersonFrom(house)!) })
            : t(venue ? 'mobilePriceParty' : 'mobilePrice', { price: eur(getLowestNightlyPrice(house)) })
        }
        cta={t('mobileCta')}
      />
    </>
  );
}
