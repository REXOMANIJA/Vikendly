import type { Metadata } from 'next';
import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { HandHeart, House as HouseIcon, MapPin, Phone, Users } from 'lucide-react';
import { localizedAlternates } from '@/lib/seo';
import { AID, getAidPlaces, getPublicAidRequests } from '@/lib/aid';
import { isVector } from '@/lib/images';
import { phoneDigits } from '@/lib/site';
import type { Locale } from '@/i18n/routing';
import { AidOfferForm, AidRequestForm } from '@/components/aid/AidForms';
import { ASK_HASH, OFFER_HASH } from '@/lib/aid-shared';

// New places show within a few minutes (and right away when the admin saves one)
export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'aid' });
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: localizedAlternates(locale, '/help'),
    openGraph: { title: t('title'), description: t('metaDescription') },
  };
}

/** "Pomoć za Barič": free places offered for families who lost their homes (lib/aid.ts) */
export default async function HelpPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('aid');
  const [places, requests] = await Promise.all([getAidPlaces(), getPublicAidRequests()]);
  const requestLabel = (r: (typeof requests)[number]) =>
    [r.name || t('requestAnonymous'), t('requestPeople', { count: r.people }), r.area].filter(Boolean).join(' · ');
  const description = (p: (typeof places)[number]) => p.description[locale as Locale] || p.description.sr;
  const steps = ['one', 'two', 'three'] as const;

  return (
    <div className="container mx-auto px-4 py-6 md:py-10">
      {/* Top */}
      <section className="rounded-3xl bg-primary px-5 py-8 text-white shadow-md md:px-12 md:py-14">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent md:text-sm">
          <HandHeart className="size-4" aria-hidden /> {t('eyebrow')}
        </p>
        <h1 className="mt-2 max-w-3xl font-serif text-3xl font-bold text-balance md:text-5xl">{t('title')}</h1>
        <p className="mt-4 max-w-3xl text-white/85 md:text-lg">{t('intro')}</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a href={`#${ASK_HASH}`} className="rounded-xl bg-accent px-6 py-3 text-center font-semibold text-white hover:bg-accent-dark">
            {t('needButton')}
          </a>
          <a href={`#${OFFER_HASH}`} className="rounded-xl border-2 border-white/70 px-6 py-3 text-center font-semibold text-white hover:bg-white/10">
            {t('offerButton')}
          </a>
          <a href={`tel:${phoneDigits(AID.phone)}`} className="inline-flex items-center justify-center gap-2 px-2 py-3 font-medium text-white/90 hover:text-white">
            <Phone className="size-4" aria-hidden /> {t('call', { phone: AID.phone })}
          </a>
        </div>
      </section>

      {/* How it works */}
      <section className="mt-10">
        <h2 className="font-serif text-2xl font-bold text-primary md:text-3xl">{t('stepsTitle')}</h2>
        <ol className="mt-4 grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-primary/10">
              <span className="flex size-9 items-center justify-center rounded-full bg-accent/15 font-bold text-accent-dark">{i + 1}</span>
              <p className="mt-3 font-semibold text-primary">{t(`steps.${s}.title`)}</p>
              <p className="mt-1 text-sm text-text/75">{t(`steps.${s}.text`)}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* People looking for a place (shown only when the team approves) */}
      {requests.length > 0 && (
        <section className="mt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-serif text-2xl font-bold text-primary md:text-3xl">{t('requestsTitle')}</h2>
            <p className="text-sm text-text/70">{t('requestsCount', { count: requests.length })}</p>
          </div>
          <p className="mt-1 max-w-3xl text-text/75">{t('requestsText')}</p>
          <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {requests.map((r) => (
              <li key={r.id} className="flex flex-col rounded-2xl border-l-4 border-accent bg-white p-5 shadow-sm ring-1 ring-primary/10">
                <h3 className="font-serif text-xl font-bold text-primary">{r.name || t('requestAnonymous')}</h3>
                <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-text/75">
                  <span className="inline-flex items-center gap-1"><Users className="size-4 text-accent-dark" aria-hidden /> {t('requestPeople', { count: r.people })}</span>
                  {r.area && (
                    <span className="inline-flex items-center gap-1"><MapPin className="size-4 text-accent-dark" aria-hidden /> {r.area}</span>
                  )}
                </p>
                {r.text && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-text/80">{r.text}</p>}
                <a href={`#${OFFER_HASH}-${r.id}`} className="mt-auto inline-flex items-center gap-2 pt-4 font-semibold text-accent-dark hover:underline">
                  <HandHeart className="size-4" aria-hidden /> {t('canHelp')} →
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Places */}
      <section className="mt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-2xl font-bold text-primary md:text-3xl">{t('placesTitle')}</h2>
          {places.length > 0 && <p className="text-sm text-text/70">{t('placesCount', { count: places.length })}</p>}
        </div>
        {places.length === 0 ? (
          <p className="mt-4 max-w-3xl rounded-2xl bg-white p-6 text-text/80 shadow-sm ring-1 ring-primary/10">{t('placesEmpty')}</p>
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {places.map((p) => (
              <li key={p.id} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-primary/10">
                {p.imageUrl ? (
                  <div className="relative aspect-[4/3]">
                    <Image src={p.imageUrl} alt="" fill unoptimized={isVector(p.imageUrl)} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                  </div>
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center bg-sand">
                    <HouseIcon className="size-14 text-primary/30" strokeWidth={1.25} aria-hidden />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-xl font-bold text-primary">{p.title}</h3>
                    <span className="shrink-0 rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-accent-dark">{t('free')}</span>
                  </div>
                  <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-text/75">
                    {p.town && (
                      <span className="inline-flex items-center gap-1"><MapPin className="size-4 text-accent-dark" aria-hidden /> {p.town}</span>
                    )}
                    <span className="inline-flex items-center gap-1"><Users className="size-4 text-accent-dark" aria-hidden /> {t('capacity', { count: p.capacity })}</span>
                  </p>
                  {description(p) && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-text/80">{description(p)}</p>}
                  <a href={`#${ASK_HASH}-${p.id}`} className="mt-auto pt-4 font-semibold text-accent-dark hover:underline">
                    {t('askThis')} →
                  </a>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Forms */}
      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <section id={ASK_HASH} className="scroll-mt-24 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-primary/10 md:p-8">
          <h2 className="font-serif text-2xl font-bold text-primary">{t('needTitle')}</h2>
          <p className="mb-5 mt-1 text-text/75">{t('needText')}</p>
          <AidRequestForm places={places.map((p) => ({ id: p.id, label: p.town ? `${p.title} · ${p.town}` : p.title }))} />
        </section>
        <section id={OFFER_HASH} className="scroll-mt-24 rounded-3xl bg-sand p-6 shadow-sm ring-1 ring-primary/10 md:p-8">
          <h2 className="font-serif text-2xl font-bold text-primary">{t('offerTitle')}</h2>
          <p className="mb-5 mt-1 text-text/75">{t('offerText')}</p>
          <AidOfferForm requests={requests.map((r) => ({ id: r.id, label: requestLabel(r) }))} />
        </section>
      </div>
    </div>
  );
}
