import { useTranslations } from 'next-intl';
import { HandHeart } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { AID } from '@/lib/aid';

/** Thin strip above the header on every page while AID.active (lib/aid.ts) */
export function AidStrip() {
  const t = useTranslations('aid');
  if (!AID.active) return null;
  return (
    <Link
      href="/help"
      className="flex items-center justify-center gap-2 bg-accent-dark px-4 py-2 text-center text-sm font-medium text-white hover:bg-primary"
    >
      <HandHeart className="size-4 shrink-0" aria-hidden />
      <span>
        {t('strip')} <span className="font-bold underline underline-offset-2">{t('stripLink')} →</span>
      </span>
    </Link>
  );
}

/** Homepage section under the search, while AID.active */
export function AidHomeSection() {
  const t = useTranslations('aid');
  if (!AID.active) return null;
  return (
    <section className="container mx-auto px-4 pt-10">
      <div className="flex flex-col gap-5 rounded-3xl bg-primary p-6 text-white shadow-md md:flex-row md:items-center md:justify-between md:p-10">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
            <HandHeart className="size-4" aria-hidden /> {t('eyebrow')}
          </p>
          <h2 className="mt-1 font-serif text-2xl font-bold md:text-3xl">{t('homeTitle')}</h2>
          <p className="mt-2 text-white/85">{t('homeText')}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row md:flex-col">
          <Link href="/help" className="rounded-xl bg-accent px-6 py-3 text-center font-semibold text-white hover:bg-accent-dark">
            {t('homeButton')}
          </Link>
          <Link href={{ pathname: '/help', hash: 'nudim' }} className="rounded-xl border-2 border-white/70 px-6 py-3 text-center font-semibold text-white hover:bg-white/10">
            {t('homeOffer')}
          </Link>
        </div>
      </div>
    </section>
  );
}
