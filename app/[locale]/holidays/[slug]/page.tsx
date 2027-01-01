import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowLeft, CalendarDays, Sparkles } from 'lucide-react';
import { Link, getPathname } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { getDestinations, getHolidayBySlug, getHolidayHouses } from '@/lib/data';
import { countNights, fitsGroup, holidayParty } from '@/lib/pricing';
import { formatDateRange, parseDateParam } from '@/lib/dates';
import { isVector } from '@/lib/images';
import GuestPicker from '@/components/holidays/GuestPicker';
import { HOLIDAY_FALLBACK_IMAGE, HolidayHouseCards } from '@/components/sections/HolidayOffer';
import { MAX_PICKER_GUESTS } from '@/lib/search';
import type { House } from '@/types';

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const holiday = await getHolidayBySlug(slug);
  if (!holiday) return { title: (await getTranslations({ locale, namespace: 'notFound' }))('metaTitle') };
  const t = await getTranslations({ locale, namespace: 'holiday' });
  const name = holiday.name[locale as Locale] || holiday.name.sr;
  const url = (l: Locale) => getPathname({ locale: l, href: { pathname: '/holidays/[slug]', params: { slug } } });
  const image = holiday.imageUrl && !isVector(holiday.imageUrl) ? holiday.imageUrl : undefined;
  return {
    title: t('metaTitle', { name }),
    description: holiday.text[locale as Locale] || holiday.text.sr || undefined,
    alternates: {
      canonical: url(locale as Locale),
      languages: { sr: url('sr'), en: url('en'), 'x-default': url(routing.defaultLocale) },
    },
    ...(image ? { openGraph: { title: name, images: [image] } } : {}),
  };
}

/**
 * Holiday page: all houses the team ticked as free, with the lowest price per night. `?guests=N`
 * (people picker) keeps only the houses with room for N people and prices them for that group.
 */
export default async function HolidayPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<{ guests?: string | string[] }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const holiday = await getHolidayBySlug(slug);
  if (!holiday) notFound();

  const t = await getTranslations('holiday');
  const asked = Number((await searchParams).guests);
  const guests = Number.isInteger(asked) && asked >= 1 && asked <= MAX_PICKER_GUESTS ? asked : undefined;
  const [allHouses, destinations] = await Promise.all([getHolidayHouses(holiday), getDestinations()]);
  const name = holiday.name[locale as Locale] || holiday.name.sr;
  const text = holiday.text[locale as Locale] || holiday.text.sr;
  const checkIn = parseDateParam(holiday.checkIn)!;
  const checkOut = parseDateParam(holiday.checkOut)!;
  // A house offered for the holiday only as a party is judged by the party's size, not by its beds
  const fits = (h: House, people: number) =>
    holidayParty(h, checkIn, checkOut) ? !!holidayParty(h, checkIn, checkOut, people) : fitsGroup(h, people);
  const houses = guests ? allHouses.filter((h) => fits(h, guests)) : allHouses;
  const image = holiday.imageUrl || HOLIDAY_FALLBACK_IMAGE;

  return (
    <div className="container mx-auto px-4 pb-10 pt-3 md:py-8">
      <Link href="/search" className="mb-4 hidden items-center gap-1.5 text-sm font-medium text-text/70 hover:text-primary md:inline-flex">
        <ArrowLeft className="size-4" aria-hidden />
        {t('back')}
      </Link>

      <div className="relative mb-3 h-36 overflow-hidden rounded-2xl shadow-md md:mb-5 md:h-60 md:rounded-3xl">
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
        <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4 text-white md:p-8">
          <p className="hidden items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent md:inline-flex md:text-sm">
            <Sparkles className="size-4" aria-hidden /> {t('eyebrow')}
          </p>
          <h1 className="font-serif text-2xl font-bold text-balance md:mt-1 md:text-5xl">{name}</h1>
          <p className="mt-1 inline-flex flex-wrap items-center gap-x-2 text-sm text-white/90 md:mt-2 md:text-lg">
            <CalendarDays className="size-4 text-accent" aria-hidden />
            {t('nights', { count: countNights(checkIn, checkOut), dates: formatDateRange(checkIn, checkOut, locale) })}
            <span className="text-white/50" aria-hidden>·</span>
            {t('freeCount', { count: allHouses.length })}
          </p>
        </div>
      </div>

      {allHouses.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl bg-white px-4 py-2.5 shadow-sm ring-1 ring-primary/10">
          <GuestPicker guests={guests} />
          <p className={`text-sm text-text/70 ${guests ? '' : 'hidden md:block'}`} aria-live="polite">
            {guests ? t('fitCount', { count: houses.length, people: guests }) : t('pickHint')}
          </p>
        </div>
      )}

      {houses.length > 0 ? (
        <HolidayHouseCards holiday={holiday} houses={houses} destinations={destinations} guests={guests} />
      ) : (
        <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-primary/10">
          <p className="text-text/80">{allHouses.length > 0 ? t('noFit') : t('empty')}</p>
          <Link href="/contact" className="mt-4 inline-block font-semibold text-accent-dark hover:underline">
            {t('contact')}
          </Link>
        </div>
      )}

      {/* Below the houses: people who come from an ad should see houses first */}
      {text && <p className="mt-10 max-w-3xl text-lg leading-relaxed text-text/85">{text}</p>}
      {allHouses.length > 0 && <p className="mt-3 max-w-3xl text-sm text-text/70">{t('howItWorks')}</p>}
    </div>
  );
}
