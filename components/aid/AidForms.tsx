'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CircleCheck } from 'lucide-react';
import { submitAidOffer, submitAidRequest } from '@/lib/actions';
import { ASK_HASH } from '@/lib/aid-shared';

const inputClass =
  'w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-text placeholder:text-text/40 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent';
const labelClass = 'block text-sm font-medium text-text mb-1.5';

type Status = 'idle' | 'sending' | 'sent' | 'invalid' | 'tooMany' | 'server' | 'reload';

function Problem({ status }: { status: Status }) {
  const t = useTranslations('aid.form');
  if (!['invalid', 'tooMany', 'server', 'reload'].includes(status)) return null;
  const key = status === 'invalid' ? 'errorInvalid' : status === 'tooMany' ? 'errorTooMany' : status === 'reload' ? 'errorReload' : 'errorServer';
  return (
    <p role="alert" className="rounded-lg bg-accent/10 px-4 py-3 text-sm text-accent-dark">
      {t(key)}
    </p>
  );
}

function Done({ text }: { text: string }) {
  return (
    <div className="py-8 text-center" role="status">
      <CircleCheck className="mx-auto mb-4 size-14 text-accent-dark" strokeWidth={1.5} aria-hidden />
      <p className="font-serif text-2xl font-bold text-primary">{text}</p>
    </div>
  );
}

/** Spam trap: hidden from people, bots fill it in */
function Trap({ id }: { id: string }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
      <label htmlFor={id}>Website</label>
      <input id={id} type="text" name="website" tabIndex={-1} autoComplete="off" />
    </div>
  );
}

/** "Treba mi smeštaj": name, phone, how many people, which place (or any), message. No dates. */
export function AidRequestForm({ places }: { places: { id: string; label: string }[] }) {
  const t = useTranslations('aid.form');
  const tAid = useTranslations('aid');
  const locale = useLocale() === 'en' ? 'en' : 'sr';
  const [status, setStatus] = useState<Status>('idle');
  const [placeId, setPlaceId] = useState('');

  // "Pošaljite upit za ovaj smeštaj" on a card → that place is chosen here
  useEffect(() => {
    const pick = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (!hash.startsWith(`${ASK_HASH}-`)) return;
      const id = hash.slice(ASK_HASH.length + 1);
      if (places.some((p) => p.id === id)) setPlaceId(id);
      document.getElementById(ASK_HASH)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    pick();
    window.addEventListener('hashchange', pick);
    return () => window.removeEventListener('hashchange', pick);
  }, [places]);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setStatus('sending');
    try {
      const result = await submitAidRequest({
        placeId,
        name: String(f.get('name') ?? ''),
        phone: String(f.get('phone') ?? ''),
        people: Number(f.get('people')),
        message: String(f.get('message') ?? ''),
        locale,
        website: String(f.get('website') ?? ''),
      });
      setStatus(result.ok ? 'sent' : result.error);
    } catch {
      setStatus('reload');
    }
  };

  if (status === 'sent') return <Done text={t('success')} />;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Trap id="aid-need-website" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="aid-need-name" className={labelClass}>{t('name')}</label>
          <input id="aid-need-name" name="name" required minLength={2} maxLength={120} autoComplete="name" className={inputClass} />
        </div>
        <div>
          <label htmlFor="aid-need-phone" className={labelClass}>{t('phone')}</label>
          <input id="aid-need-phone" name="phone" type="tel" required minLength={6} maxLength={40} autoComplete="tel" placeholder="+381 6x xxx xxxx" className={inputClass} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
        <div>
          <label htmlFor="aid-need-people" className={labelClass}>{t('people')}</label>
          <input id="aid-need-people" name="people" type="number" inputMode="numeric" required min={1} max={50} defaultValue={1} className={inputClass} />
        </div>
        <div>
          <label htmlFor="aid-need-place" className={labelClass}>{t('place')}</label>
          <select id="aid-need-place" value={placeId} onChange={(e) => setPlaceId(e.target.value)} className={inputClass}>
            <option value="">{t('anyPlace')}</option>
            {places.map((p) => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="aid-need-message" className={labelClass}>{t('message')}</label>
        <textarea id="aid-need-message" name="message" rows={3} maxLength={2000} placeholder={t('messagePlaceholder')} className={`${inputClass} resize-none`} />
      </div>
      <Problem status={status} />
      <button
        type="submit"
        disabled={status === 'sending'}
        className="w-full rounded-lg bg-accent-dark py-3 font-medium text-white transition-colors hover:bg-primary disabled:cursor-wait disabled:opacity-60"
      >
        {status === 'sending' ? t('sending') : t('submit')}
      </button>
      <p className="text-xs leading-relaxed text-text/60">{tAid('privacy')}</p>
    </form>
  );
}

/** "Nudim smeštaj": becomes an owner application marked "Pomoć Barič" in Sanduče */
export function AidOfferForm() {
  const t = useTranslations('aid.form');
  const tAid = useTranslations('aid');
  const locale = useLocale() === 'en' ? 'en' : 'sr';
  const [status, setStatus] = useState<Status>('idle');

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setStatus('sending');
    try {
      const result = await submitAidOffer({
        name: String(f.get('name') ?? ''),
        phone: String(f.get('phone') ?? ''),
        location: String(f.get('location') ?? ''),
        capacity: Number(f.get('capacity')),
        description: String(f.get('description') ?? ''),
        locale,
        website: String(f.get('website') ?? ''),
      });
      setStatus(result.ok ? 'sent' : result.error);
    } catch {
      setStatus('reload');
    }
  };

  if (status === 'sent') return <Done text={t('offerSuccess')} />;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Trap id="aid-offer-website" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="aid-offer-name" className={labelClass}>{t('name')}</label>
          <input id="aid-offer-name" name="name" required minLength={2} maxLength={120} autoComplete="name" className={inputClass} />
        </div>
        <div>
          <label htmlFor="aid-offer-phone" className={labelClass}>{t('phone')}</label>
          <input id="aid-offer-phone" name="phone" type="tel" required minLength={6} maxLength={40} autoComplete="tel" placeholder="+381 6x xxx xxxx" className={inputClass} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
        <div>
          <label htmlFor="aid-offer-location" className={labelClass}>{t('location')}</label>
          <input id="aid-offer-location" name="location" required minLength={2} maxLength={200} placeholder={t('locationPlaceholder')} className={inputClass} />
        </div>
        <div>
          <label htmlFor="aid-offer-capacity" className={labelClass}>{t('capacity')}</label>
          <input id="aid-offer-capacity" name="capacity" type="number" inputMode="numeric" required min={1} max={100} defaultValue={4} className={inputClass} />
        </div>
      </div>
      <div>
        <label htmlFor="aid-offer-description" className={labelClass}>{t('description')}</label>
        <textarea id="aid-offer-description" name="description" rows={3} maxLength={1800} placeholder={t('descriptionPlaceholder')} className={`${inputClass} resize-none`} />
      </div>
      <Problem status={status} />
      <button
        type="submit"
        disabled={status === 'sending'}
        className="w-full rounded-lg bg-primary py-3 font-medium text-white transition-colors hover:bg-accent-dark disabled:cursor-wait disabled:opacity-60"
      >
        {status === 'sending' ? t('sending') : t('offerSubmit')}
      </button>
      <p className="text-xs leading-relaxed text-text/60">{tAid('privacy')}</p>
    </form>
  );
}
