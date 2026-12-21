'use client';

import { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Copy, EyeOff, Loader2, MessageCircle, MessageSquare, Phone, Send, Undo2, X } from 'lucide-react';
import { answerHolidayAsk, resetHolidayAsk } from '@/app/admin/actions';
import type { AdminHoliday, HolidayAskHouse } from '@/lib/admin-data';
import {
  ASK_STATUS_LABEL, nightCount, ownerAskMessage, shortDate, smsWithText, whatsappWithText, type AskStatus,
} from '@/lib/holiday-ask';
import { telUrl, toInternational, viberUrl, whatsappUrl } from '@/lib/phone';

const chip =
  'inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-medium text-primary ring-1 ring-primary/20 hover:bg-primary hover:text-white';
const input = 'h-10 w-full rounded-lg border border-gray-300 bg-white px-3 focus:outline-none focus:ring-2 focus:ring-primary';

type Filter = 'all' | 'todo' | 'asked' | 'free' | 'busy';
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Sve' },
  { id: 'todo', label: 'Nisu pitani' },
  { id: 'asked', label: 'Čekamo odgovor' },
  { id: 'free', label: 'Slobodne' },
  { id: 'busy', label: 'Zauzete' },
];

/** "1 kuća nema", "3 kuće nemaju", "5 kuća nema" */
function housesWithout(n: number): string {
  const ten = n % 10, hundred = n % 100;
  if (ten === 1 && hundred !== 11) return 'kuća nema';
  if (ten >= 2 && ten <= 4 && (hundred < 12 || hundred > 14)) return 'kuće nemaju';
  return 'kuća nema';
}

/** Status shown for a house: a house ticked in the offer counts as free even without an answer row */
const statusOf = (h: HolidayAskHouse): AskStatus | null => (h.in_offer ? 'free' : h.status === 'free' ? null : h.status);

export default function HolidayAsk({
  holiday,
  houses,
  answersReady,
}: {
  holiday: AdminHoliday;
  houses: HolidayAskHouse[];
  answersReady: boolean;
}) {
  const [filter, setFilter] = useState<Filter>('all');
  const [onlyPublished, setOnlyPublished] = useState(true);
  const over = holiday.check_out < new Date().toISOString().slice(0, 10);

  const shown = useMemo(() => houses.filter((h) => !onlyPublished || h.is_published || h.in_offer), [houses, onlyPublished]);
  const count = (f: Filter) =>
    shown.filter((h) => {
      const s = statusOf(h);
      return f === 'all' ? true : f === 'todo' ? s === null : s === f;
    }).length;
  const list = shown.filter((h) => {
    const s = statusOf(h);
    return filter === 'all' ? true : filter === 'todo' ? s === null : s === filter;
  });
  const noPhone = shown.filter((h) => !h.owner_phone).length;

  return (
    <>
      {(!holiday.is_active || over) && (
        <p className="mb-4 rounded-2xl bg-accent/10 p-4 text-sm text-accent-dark">
          {over
            ? 'Ovaj praznik je prošao.'
            : <>Ponuda još <strong>nije prikazana na sajtu</strong>. Kad unesete prve slobodne kuće, uključite „Prikazano na sajtu“ u Praznici → izmena.</>}
        </p>
      )}
      <p className="mb-3 text-sm text-text/70">
        Datumi: {shortDate(holiday.check_in)} – {shortDate(holiday.check_out)} ({nightCount(holiday.check_in, holiday.check_out)} noći).
        {noPhone > 0 && <> {noPhone} {housesWithout(noPhone)} telefon vlasnika – dodajte ga u kući.</>}
      </p>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" onClick={() => setFilter(f.id)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium ring-1 ${filter === f.id ? 'bg-primary text-white ring-primary' : 'bg-white text-primary ring-primary/20 hover:bg-primary/5'}`}>
            {f.label} <span className="opacity-70">{count(f.id)}</span>
          </button>
        ))}
        <label className="ml-auto inline-flex cursor-pointer items-center gap-2 text-sm text-text/80">
          <input type="checkbox" className="size-4 accent-primary" checked={onlyPublished} onChange={(e) => setOnlyPublished(e.target.checked)} />
          Samo objavljene kuće
        </label>
      </div>

      {list.length === 0 ? (
        <p className="rounded-2xl bg-white p-6 text-text/70 shadow-sm">Nema kuća u ovom delu.</p>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {list.map((h) => <HouseRow key={h.id} holiday={holiday} house={h} answersReady={answersReady} />)}
        </ul>
      )}
    </>
  );
}

function HouseRow({ holiday, house, answersReady }: { holiday: AdminHoliday; house: HolidayAskHouse; answersReady: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const status = statusOf(house);

  // One price for a house rented as one, else one per bed unit (filled with what is already entered)
  const slots = house.units.length
    ? house.units.map((u) => ({ unit_id: u.id as string | null, name: u.name, perPerson: u.per_person }))
    : [{ unit_id: null as string | null, name: '', perPerson: house.per_person }];
  const [prices, setPrices] = useState<Record<string, string>>(() =>
    Object.fromEntries(slots.map((s) => [s.unit_id ?? 'house', String(house.prices.find((p) => p.unit_id === s.unit_id)?.price ?? '')]))
  );
  const [minNights, setMinNights] = useState(String(house.prices.find((p) => p.min_nights)?.min_nights ?? ''));
  const [note, setNote] = useState(house.note);

  const message = ownerAskMessage({ houseName: house.name, holidayName: holiday.name_sr, checkIn: holiday.check_in, checkOut: holiday.check_out });
  const phone = house.owner_phone;
  const intl = phone ? toInternational(phone) : null;
  const wa = phone ? whatsappUrl(phone) : null;
  const viber = phone ? viberUrl(phone) : null;

  const send = (next: AskStatus) => {
    setError('');
    const payload = {
      holidayId: holiday.id,
      houseId: house.id,
      status: next,
      note,
      ...(next === 'free'
        ? {
            prices: slots.map((s) => ({ unit_id: s.unit_id, price: Number((prices[s.unit_id ?? 'house'] || '').replace(',', '.')) || 0 })),
            min_nights: minNights.trim() ? Number(minNights) : null,
          }
        : {}),
    };
    startTransition(async () => {
      const result = await answerHolidayAsk(payload);
      if (!result.ok) return setError(result.error);
      router.refresh();
    });
  };

  const reset = () => {
    if (status === 'free' && !window.confirm(`Skinuti „${house.name}“ iz ponude i vratiti na „Nije pitan“? Uneta praznična cena ostaje u kući.`)) return;
    setError('');
    startTransition(async () => {
      const result = await resetHolidayAsk(holiday.id, house.id);
      if (!result.ok) return setError(result.error);
      router.refresh();
    });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Kopiranje nije uspelo – označite tekst ispod i kopirajte ga ručno.');
    }
  };

  const badge =
    status === 'free' ? 'bg-primary text-white'
      : status === 'busy' ? 'bg-text/10 text-text/70'
        : status === 'asked' ? 'bg-accent/15 text-accent-dark'
          : 'bg-background text-text/60';

  return (
    <li className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-primary/10">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold text-primary">{house.name}</p>
          <p className="flex flex-wrap gap-x-2 text-xs text-text/60">
            {house.destination}
            {!house.is_published && <span className="inline-flex items-center gap-1 text-accent-dark"><EyeOff className="size-3" aria-hidden /> skrivena – ne vidi se u ponudi</span>}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badge}`}>
            {status ? ASK_STATUS_LABEL[status] : 'Nije pitan'}
          </span>
          {status !== null && (
            <button type="button" disabled={pending} onClick={reset}
              className="inline-flex items-center gap-1 text-xs text-text/60 underline hover:text-accent-dark disabled:opacity-50">
              <Undo2 className="size-3" aria-hidden /> Poništi status
            </button>
          )}
        </div>
      </div>

      {/* 1. Message to the owner */}
      <div className="mt-3">
        {phone ? (
          <div className="flex flex-wrap gap-2">
            {wa && (
              <a href={whatsappWithText(wa, message)} target="_blank" rel="noopener noreferrer" className={chip}>
                <MessageCircle className="size-4" aria-hidden /> WhatsApp
              </a>
            )}
            {viber && (
              <a href={viber} onClick={copy} className={chip} title="Otvara Viber; poruka je kopirana – nalepite je">
                <MessageCircle className="size-4" aria-hidden /> Viber
              </a>
            )}
            {intl && (
              <a href={smsWithText(intl, message)} className={chip}>
                <MessageSquare className="size-4" aria-hidden /> SMS
              </a>
            )}
            <a href={telUrl(phone)} className={chip}><Phone className="size-4" aria-hidden /> {phone}</a>
            <button type="button" onClick={copy} className={chip}>
              {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />} {copied ? 'Kopirano' : 'Kopiraj poruku'}
            </button>
          </div>
        ) : (
          <p className="text-sm text-accent-dark">
            Nema telefona vlasnika.{' '}
            <Link href={`/admin/kuce/${house.id}`} className="font-medium underline">Dodajte ga u kući</Link>
          </p>
        )}
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer text-text/60">Tekst poruke</summary>
          <p className="mt-1 whitespace-pre-line rounded-lg bg-background p-3 text-text/80">{message}</p>
        </details>
        {status === null && answersReady && (
          <button type="button" disabled={pending} onClick={() => send('asked')}
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-accent/15 px-3 py-1.5 text-sm font-medium text-accent-dark hover:bg-accent/25 disabled:opacity-50">
            <Send className="size-4" aria-hidden /> Poslato – čekamo odgovor
          </button>
        )}
      </div>

      {/* 2. The owner's answer */}
      <div className="mt-4 border-t border-primary/10 pt-3">
        <p className="mb-2 text-sm font-medium text-primary">Odgovor vlasnika</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {slots.map((s) => {
            const key = s.unit_id ?? 'house';
            return (
              <label key={key} className="block text-sm">
                <span className="mb-1 block text-text/70">
                  {s.name ? `${s.name} – ` : ''}cena za noć{s.perPerson ? ' po osobi' : ''} (€)
                </span>
                <input inputMode="decimal" className={input} value={prices[key]} placeholder="npr. 150"
                  onChange={(e) => setPrices((p) => ({ ...p, [key]: e.target.value }))} />
              </label>
            );
          })}
          <label className="block text-sm">
            <span className="mb-1 block text-text/70">Najmanje noći (može prazno)</span>
            <input inputMode="numeric" className={input} value={minNights} placeholder="npr. 2"
              onChange={(e) => setMinNights(e.target.value.replace(/\D/g, ''))} />
          </label>
        </div>
        {house.units.length > 0 && (
          <p className="mt-1 text-xs text-text/60">Delove koji nisu slobodni ostavite prazne. Prostori samo za proslave zadržavaju svoje cene.</p>
        )}
        <label className="mt-2 block text-sm">
          <span className="mb-1 block text-text/70">Beleška (samo za tim)</span>
          <input className={input} maxLength={300} value={note} placeholder="npr. slobodna samo 31.12–2.1."
            onChange={(e) => setNote(e.target.value)} />
        </label>

        {error && <p role="alert" className="mt-2 rounded-lg bg-accent/10 px-3 py-2 text-sm text-accent-dark">{error}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" disabled={pending} onClick={() => send('free')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark disabled:opacity-50">
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Check className="size-4" aria-hidden />}
            {status === 'free' ? 'Sačuvaj novu cenu' : 'Slobodna – stavi u ponudu'}
          </button>
          {status !== 'busy' && (
            <button type="button" disabled={pending} onClick={() => send('busy')}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-text/70 ring-1 ring-text/15 hover:bg-background disabled:opacity-50">
              <X className="size-4" aria-hidden /> {status === 'free' ? 'Popunila se – skini iz ponude' : 'Zauzeta'}
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
