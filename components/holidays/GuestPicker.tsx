'use client';

import { useOptimistic, useTransition } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Loader2, Minus, Plus, Users } from 'lucide-react';
import { MAX_PICKER_GUESTS } from '@/lib/search';

/** "Koliko vas je?" on a holiday page: the choice goes to the address (?guests=6), so it can be shared */
export default function GuestPicker({ guests }: { guests?: number }) {
  const t = useTranslations('holiday.picker');
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [value, setValue] = useOptimistic(guests ?? 0);

  const pick = (n: number) => {
    const next = Math.min(Math.max(n, 0), MAX_PICKER_GUESTS);
    startTransition(() => {
      setValue(next);
      router.replace(next ? `${pathname}?guests=${next}` : pathname, { scroll: false });
    });
  };

  const button =
    'flex size-11 items-center justify-center rounded-full bg-background text-primary ring-1 ring-primary/20 hover:bg-primary hover:text-white disabled:opacity-40 disabled:hover:bg-background disabled:hover:text-primary';

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="inline-flex items-center gap-2 font-semibold text-primary">
        <Users className="size-5" aria-hidden /> {t('label')}
      </span>
      <div className="flex items-center gap-2" role="group" aria-label={t('label')}>
        <button type="button" className={button} disabled={value === 0} onClick={() => pick(value - 1)} aria-label={t('less')}>
          <Minus className="size-4" aria-hidden />
        </button>
        <span className="min-w-12 text-center text-lg font-bold text-primary" aria-live="polite">
          {value || t('any')}
        </span>
        <button type="button" className={button} disabled={value === MAX_PICKER_GUESTS} onClick={() => pick(value + 1)} aria-label={t('more')}>
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
      {value > 0 && (
        <button type="button" onClick={() => pick(0)} className="text-sm font-medium text-accent-dark underline">
          {t('clear')}
        </button>
      )}
      {pending && <Loader2 className="size-4 animate-spin text-primary" aria-hidden />}
    </div>
  );
}
