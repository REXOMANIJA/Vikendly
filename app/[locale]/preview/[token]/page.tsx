import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getHousePreview } from '@/lib/data';
import HouseDetails from '@/components/house/HouseDetails';

type Params = Promise<{ locale: string; token: string }>;

// Private link from admin (e.g. for the owner before the house is published):
// always fresh, never cached, never in Google or the sitemap
export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, token } = await params;
  const house = await getHousePreview(token);
  if (!house) return { title: (await getTranslations({ locale, namespace: 'notFound' }))('metaTitle'), robots: { index: false, follow: false } };
  const t = await getTranslations({ locale, namespace: 'house.preview' });
  return {
    title: t('metaTitle', { name: house.name }),
    robots: { index: false, follow: false },
    // Picture and name when the link is sent over WhatsApp/Viber
    openGraph: { title: house.name, images: house.photos.slice(0, 1) },
  };
}

export default async function HousePreviewPage({ params }: { params: Params }) {
  const { locale, token } = await params;
  setRequestLocale(locale);
  const house = await getHousePreview(token);
  if (!house) notFound();
  const { isPublished, ...rest } = house;
  return <HouseDetails house={rest} locale={locale} preview={{ published: isPublished }} />;
}
