import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { PartyPopper, Moon, PawPrint, WavesLadder, Users, BedDouble, Images, Star } from 'lucide-react';
import FavoriteButton from '@/components/FavoriteButton';
import type { LucideIcon } from 'lucide-react';
import { House, PriceCalculation } from '@/types';
import { getLowestNightlyPrice, groupOption, isVenue, maxGuestsOf, perPersonFrom, type HolidayParty } from '@/lib/pricing';
import { Link } from '@/i18n/navigation';
import { isVector } from '@/lib/images';
import VerifiedBadge from '@/components/VerifiedBadge';

interface HouseCardProps {
  house: House;
  /** e.g. "Zlatibor" (the page looks it up once and passes it in) */
  destinationName?: string;
  /** When dates are known, show the full price for the stay instead of the nightly "from" price. */
  quote?: PriceCalculation;
  /** Short text under the total, e.g. "for the weekend · 2 guests". Defaults to the number of nights. */
  quoteLabel?: string;
  /** Number of guests the quote is for; enables the per-person price. */
  guests?: number;
  /** Dates/guests to carry to the house page so its price calculator is prefilled */
  linkQuery?: Record<string, string | number>;
  /** The quote is the cheapest option, shown as "Od €X" instead of "€X ukupno" */
  fromPrice?: boolean;
  /** Show "Od €X / noć" (per party for a venue) instead of the quote's total – holiday offers */
  nightlyPrice?: number;
  /** Holiday offer that is only a party: its size, price per person and lowest total */
  holidayParty?: HolidayParty;
}

const eur = (n: number) => `€${Math.round(n)}`;

type Badge = { key: string; label: string; icon: LucideIcon; tone: 'accent' | 'primary' };

export default function HouseCard({
  house,
  destinationName,
  quote,
  quoteLabel,
  guests,
  linkQuery,
  fromPrice = false,
  nightlyPrice,
  holidayParty,
}: HouseCardProps) {
  const locale = useLocale();
  const t = useTranslations('houseCard');
  const { capacity, name, rules } = house;
  // Event venue: no beds, priced per party
  const venue = isVenue(house);

  // When the guest chose a number of people, a listing with several units shows only what that
  // group would book (4 people → "Noćenje: do 6 osoba · Za vas: Šale 1"), not all 29 beds.
  // With dates the units come from the price (quote); without dates from groupOption.
  const option = guests && !venue ? groupOption(house, guests) : undefined;
  // Priced per person: cards say "Od €30 po osobi / noć"
  const perPerson = perPersonFrom(house);
  const pickedNames = quote?.units && !quote.partyDay ? quote.units : option?.units ?? [];
  const pickedBeds = pickedNames.length
    ? (house.units ?? []).filter((u) => pickedNames.includes(u.name)).reduce((sum, u) => sum + u.capacity, 0)
    : capacity;
  const showPicked = pickedNames.length > 0 && pickedBeds < capacity;

  // House rules are a core promise of Vikendly, so they're visible on every card
  const badges: Badge[] = [
    rules.partiesAllowed
      ? { key: 'party', label: t('badges.partiesAllowed'), icon: PartyPopper, tone: 'accent' }
      : { key: 'quiet', label: t('badges.quiet'), icon: Moon, tone: 'primary' },
  ];
  if (house.categoryIds.includes('pool')) {
    badges.push({ key: 'pool', label: t('badges.pool'), icon: WavesLadder, tone: 'primary' });
  }
  if (rules.petsAllowed) {
    badges.push({ key: 'pets', label: t('badges.pets'), icon: PawPrint, tone: 'primary' });
  }

  return (
    <article className="group relative flex flex-col bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow focus-within:ring-2 focus-within:ring-accent-dark">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={house.photos[0]}
          alt={name}
          fill
          unoptimized={isVector(house.photos[0])}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {house.verifiedAt && <VerifiedBadge variant="photo" className="absolute left-2 top-2" />}
        {/* Above the card-wide link, so tapping the heart saves instead of opening the house */}
        <FavoriteButton slug={house.slug} name={name} className="absolute right-2 top-2" />
        {house.photos.length > 1 && (
          <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-xs font-medium text-white">
            <Images className="size-3.5" aria-hidden />
            {house.photos.length}
          </span>
        )}
      </div>
      <div className="flex flex-col flex-1 p-5">
        {destinationName && (
          <p className="text-xs font-semibold uppercase tracking-wide text-accent-dark mb-1">
            {destinationName}
          </p>
        )}
        {house.rating && (
          <p className="mb-1 inline-flex items-center gap-1 text-sm font-semibold text-primary">
            <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden />
            {house.rating.average.toFixed(1)}
            <span className="font-normal text-text/60">{t('reviews', { count: house.rating.count })}</span>
          </p>
        )}
        <h3 className="font-serif text-xl font-bold text-primary mb-2">
          {/* The link covers the whole card (after:inset-0), so anywhere on the card opens the house */}
          <Link
            href={{ pathname: '/houses/[slug]', params: { slug: house.slug }, query: linkQuery }}
            transitionTypes={['nav-forward']}
            className="after:absolute after:inset-0 focus:outline-none group-hover:text-accent-dark transition-colors"
          >
            {name}
          </Link>
        </h3>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-text/70 mb-3">
          {holidayParty ? (
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-4" aria-hidden />
              {t('holidayParty', {
                date:
                  locale === 'en'
                    ? holidayParty.day.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })
                    : `${holidayParty.day.getDate()}.${holidayParty.day.getMonth() + 1}.`,
                count: holidayParty.maxGuests,
              })}
            </span>
          ) : venue ? (
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-4" aria-hidden />
              {t('partyCapacity', { count: maxGuestsOf(house) })}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="size-4" aria-hidden />
              {t('sleeps', { count: showPicked ? pickedBeds : capacity })}
            </span>
          )}
          {!holidayParty && showPicked && (
            <span className="basis-full text-xs text-text/60">
              <span className="font-medium text-primary">
                {t('pickedUnits', { count: pickedNames.length, names: pickedNames.join(', ') })}
              </span>
              {' · '}
              {t('wholePlace', { count: capacity })}
            </span>
          )}
          {!holidayParty && !venue && house.dayCapacity && house.dayCapacity > capacity && (
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-4" aria-hidden />
              {t('dayCapacity', { count: house.dayCapacity })}
            </span>
          )}
        </div>

        <ul className="flex flex-wrap gap-2 mb-4">
          {badges.map(({ key, label, icon: Icon, tone }) => (
            <li
              key={key}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                tone === 'accent' ? 'bg-accent/15 text-accent-dark' : 'bg-primary/8 text-primary'
              }`}
            >
              <Icon className="size-3.5" aria-hidden />
              {label}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-4 border-t border-primary/10">
          {holidayParty ? (
            <>
              <p>
                <span className="text-lg font-bold text-primary">{t('from', { price: eur(holidayParty.perPerson) })}</span>
                <span className="text-sm text-text/70">{t('perPersonParty')}</span>
              </p>
              <p className="mt-1 text-xs text-text/60">{t('partyMinimum', { price: eur(holidayParty.minTotal) })}</p>
            </>
          ) : nightlyPrice !== undefined ? (
            <p>
              <span className="text-lg font-bold text-primary">{t('from', { price: eur(nightlyPrice) })}</span>
              <span className="text-sm text-text/70">{venue ? t('perParty') : t('perNight')}</span>
            </p>
          ) : quote ? (
            <>
              <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span>
                  {fromPrice ? (
                    <span className="text-xl font-bold text-primary">{t('from', { price: eur(quote.total) })}</span>
                  ) : (
                    <>
                      <span className="text-xl font-bold text-primary">{eur(quote.total)}</span>
                      <span className="text-sm text-text/70"> {t('totalWord')}</span>
                    </>
                  )}
                </span>
                {guests && guests > 1 && (
                  <span className="text-sm font-medium text-accent-dark">
                    {t('perPerson', { price: eur(quote.total / guests) })}
                  </span>
                )}
              </p>
              <p className="text-xs text-text/60 mt-1">
                {quote.partyDay ? t('partyDay') : (quoteLabel ?? t('nights', { count: quote.nights }))}
              </p>
            </>
          ) : (
            <p>
              <span className="text-lg font-bold text-primary">
                {t('from', { price: eur(option?.weekdayPrice ?? perPerson ?? getLowestNightlyPrice(house)) })}
              </span>
              <span className="text-sm text-text/70">
                {!option && perPerson !== undefined
                  ? venue ? t('perPersonParty') : t('perPersonNight')
                  : venue ? t('perParty') : t('perNight')}
              </span>
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
