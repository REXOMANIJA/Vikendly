import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getPathname } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { getDestinationById, getHouseBySlug, getHouses } from '@/lib/data';
import HouseDetails from '@/components/house/HouseDetails';

type Params = Promise<{ locale: string; slug: string }>;

// Pages are built ahead of time and refreshed from Supabase at most once an hour.
// Houses added later are built on their first visit.
export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getHouses()).map((house) => ({ slug: house.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const house = await getHouseBySlug(slug);
  if (!house) return { title: (await getTranslations({ locale, namespace: 'notFound' }))('metaTitle') };
  const t = await getTranslations({ locale, namespace: 'house' });
  const destination = await getDestinationById(house.destinationId);
  const description = house.description[locale as Locale];

  // Each language has its own URL (/kuce/… and /en/houses/…), so tell Google about both
  const url = (l: Locale) => getPathname({ locale: l, href: { pathname: '/houses/[slug]', params: { slug } } });

  return {
    title: t('metaTitle', { name: house.name, destination: destination?.name ?? '' }),
    description,
    openGraph: { title: house.name, description, images: house.photos.slice(0, 1) },
    alternates: {
      canonical: url(locale as Locale),
      languages: { sr: url('sr'), en: url('en'), 'x-default': url(routing.defaultLocale) },
    },
  };
}

export default async function HousePage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const house = await getHouseBySlug(slug);
  if (!house) notFound();
  return <HouseDetails house={house} locale={locale} />;
}
