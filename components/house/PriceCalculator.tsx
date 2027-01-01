'use client';

import { Suspense, useMemo, useState, useTransition } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Check, CircleCheck, Loader2, PawPrint, Send, Sparkles, Users } from 'lucide-react';
import type { House } from '@/types';
import { getBookables, getNightlyRates, guestLimit, hasUnits, isVenue, partyLimit, stayMinNights, UNLIMITED_GUESTS, WHOLE_HOUSE, type Bookable } from '@/lib/pricing';
import { checkSelection, quoteSelection, suggestForStay, type Selection, type SelectionProblem } from '@/lib/booking';
import { formatDateRange, parseDateParam } from '@/lib/dates';
import { submitBookingRequest, type BookingRequestResult } from '@/lib/actions';
import { trackPixel } from '@/lib/meta-pixel';
import DateRangePicker from '@/components/DateRangePicker';
import PrivacyNote from '@/components/PrivacyNote';

interface BookingBoxProps {
  house: House;
  /** Prefilled from the search the visitor came from ("yyyy-MM-dd") */
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: number;
  /** Private preview link: prices work, but no request can be sent */
  preview?: boolean;
}

/** What the visitor entered for one unit (or the whole house); numbers kept as typed */
/** People sleeping there, or (party-only space) people at the party */
type LineState = { selected: boolean; guests: string; partyGuests: string };

const eur = (n: number) => `€${Math.round(n * 100) / 100}`;

const fieldClass =
  'w-full h-11 px-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent';
const labelClass = 'block text-sm font-medium mb-1.5';

/**
 * Price + booking request. Guests don't contact owners directly: the request is saved
 * (table booking_requests), the Vikendly team checks the dates with the owner and calls back.
 * A listing split into units lets the guest pick one or more units in one request;
 * where parties are allowed, the guest can add a party with its own price.
 */
export default function PriceCalculator({
  house,
  initialCheckIn = '',
  initialCheckOut = '',
  initialGuests,
  preview = false,
}: BookingBoxProps) {
  const t = useTranslations('house.calculator');
  const tb = useTranslations('house.booking');
  const tDates = useTranslations('datePicker');
  const tu = useTranslations('house.units');
  const locale = useLocale();
  const { pricing } = house;
  const multi = hasUnits(house);
  // The parts are offers of the same whole house: the guest picks one (0078)
  const oneOffer = house.oneOffer === true;
  const bookables = useMemo(() => getBookables(house), [house]);

  // Event venue (only party spaces): one day, and the group size is the number of people at the party
  const venue = isVenue(house);
  // Places with beds together: the most people a guest can book them for (who sleeps, or for a
  // place priced by day everyone there that day)
  const bedCapacity = bookables.filter((b) => !b.partyOnly).reduce((sum, b) => sum + guestLimit(b), 0);

  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  // How many people (asked first, together with the dates). For a house rented as one this is
  // its guest count; with units it is used to suggest the cheapest units that fit.
  const [group, setGroup] = useState(initialGuests ? String(initialGuests) : '');
  // Group size the current unit choice was suggested for (null = the guest chose it themselves)
  const [suggestedFor, setSuggestedFor] = useState<number | null>(() =>
    multi && initialGuests &&
    suggestForStay(house, parseDateParam(initialCheckIn), parseDateParam(initialCheckOut), initialGuests).length
      ? initialGuests
      : null
  );

  /** Line states for a suggestion: the suggested units ticked, others unticked (an added party space stays) */
  const linesFrom = (suggestion: Selection[], current?: Record<string, LineState>) =>
    Object.fromEntries(
      bookables.map((b) => {
        const p = suggestion.find((x) => x.id === b.id);
        if (!p && current && b.partyOnly && !venue) return [b.id, current[b.id]];
        return [
          b.id,
          {
            selected: !multi || !!p,
            guests: p?.guests ? String(p.guests) : '',
            partyGuests: p?.partyGuests ? String(p.partyGuests) : '',
          },
        ];
      })
    ) as Record<string, LineState>;

  const [lines, setLines] = useState<Record<string, LineState>>(() => {
    if (!multi) return linesFrom(initialGuests ? [{ id: WHOLE_HOUSE, guests: initialGuests, partyGuests: 0 }] : []);
    // Coming from search with dates and a group size: preselect the cheapest units that fit
    const suggested = initialGuests
      ? suggestForStay(house, parseDateParam(initialCheckIn), parseDateParam(initialCheckOut), initialGuests)
      : [];
    // One offer per booking: a suggestion that needs several parts can't be booked
    const suggestion = oneOffer && suggested.length > 1 ? [] : suggested;
    // A venue with a single party space: that space is always the one being booked
    if (!suggestion.length && venue && bookables.length === 1) return linesFrom([{ id: bookables[0].id, guests: 0, partyGuests: 0 }]);
    return linesFrom(suggestion);
  });
  const [contact, setContact] = useState({ name: '', phone: '', email: '', message: '', website: '' });
  // 'reload': the send itself failed in the browser – usually the page was opened before a new
  // version of the site went live (its form no longer matches the server), or the connection dropped
  const [result, setResult] = useState<BookingRequestResult | { ok: false; error: 'reload'; minNights?: undefined } | null>(null);
  const [pending, startTransition] = useTransition();

  /** The guest changed a unit themselves: from now on their choice is kept */
  const update = (id: string, changes: Partial<LineState>) => {
    setLines((all) => {
      const next = { ...all, [id]: { ...all[id], ...changes } };
      // One offer per booking: choosing one clears the others
      if (oneOffer && changes.selected) for (const key of Object.keys(next)) if (key !== id) next[key] = { ...next[key], selected: false };
      return next;
    });
    setSuggestedFor(null);
    setResult(null);
  };

  /** Ticks the cheapest units for this group and these dates (listings with units only) */
  const suggest = (nextIn: string, nextOut: string, nextGroup: string) => {
    const people = parseInt(nextGroup, 10) || 0;
    if (!multi || people < 1) return;
    const found = suggestForStay(house, parseDateParam(nextIn), parseDateParam(nextOut), people);
    const suggestion = oneOffer && found.length > 1 ? [] : found;
    if (!suggestion.length) {
      // Venue whose price for this size is agreed in person: still fill in the people
      if (venue) {
        setLines((all) =>
          Object.fromEntries(
            bookables.map((b) => [b.id, all[b.id].selected ? { ...all[b.id], partyGuests: String(Math.min(people, partyLimit(b))) } : all[b.id]])
          )
        );
      }
      return;
    }
    setLines((all) => linesFrom(suggestion, all));
    setSuggestedFor(people);
  };

  const onGroupChange = (value: string) => {
    setGroup(value);
    setResult(null);
    if (!multi) {
      setLines((all) => ({ ...all, [WHOLE_HOUSE]: { ...all[WHOLE_HOUSE], guests: value } }));
      return;
    }
    // A new group size is a fresh start: suggest again even if units were changed by hand
    suggest(checkIn, checkOut, value);
  };

  const onDatesChange = (nextIn: string, nextOut: string) => {
    setCheckIn(nextIn);
    setCheckOut(nextOut);
    setResult(null);
    // Keep a choice the guest made by hand; otherwise suggest for the new dates
    const untouched = suggestedFor !== null || bookables.every((b) => !lines[b.id].selected);
    if (untouched) suggest(nextIn, nextOut, group);
  };

  const inDate = parseDateParam(checkIn);
  const outDate = parseDateParam(checkOut);
  const selections: Selection[] = bookables
    .filter((b) => lines[b.id].selected)
    .map((b) =>
      b.partyOnly
        ? { id: b.id, guests: 0, partyGuests: parseInt(lines[b.id].partyGuests, 10) || 0 }
        : { id: b.id, guests: parseInt(lines[b.id].guests, 10) || 0, partyGuests: 0 }
    );
  const isPartyOnly = (id: string) => bookables.find((b) => b.id === id)?.partyOnly === true;
  // A venue, or only party-only spaces chosen: the guest picks one day instead of a stay
  const oneDay = venue || (selections.length > 0 && selections.every((s) => isPartyOnly(s.id)));
  const groupSize = parseInt(group, 10) || 0;
  // Most people this listing takes at once (beds, or for a venue its biggest party space)
  const groupMax = venue ? Math.max(0, ...bookables.map(partyLimit)) : bedCapacity;
  // Price only once every chosen unit has its numbers filled in
  const complete =
    selections.length > 0 && selections.every((s) => (isPartyOnly(s.id) ? s.partyGuests > 0 : s.guests > 0));

  const problemText = (p: SelectionProblem) => {
    const unit = 'unit' in p && p.unit ? p.unit : t('thisHouse');
    const count = 'max' in p ? p.max : 'min' in p ? p.min : 0;
    return t(`problems.${p.code}`, { unit, count });
  };
  const problem = useMemo(() => {
    if (inDate && outDate && outDate <= inDate) return t('invalidDates');
    if (multi && groupSize > groupMax) return t('tooManyGuests', { count: groupMax });
    // Check what has been typed so far (e.g. too many guests) without waiting for every field
    const typed = selections.filter((s) => s.guests > 0 || s.partyGuests > 0);
    const found = typed.length ? checkSelection(house, typed) : null;
    return found ? problemText(found) : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inDate?.getTime(), outDate?.getTime(), JSON.stringify(selections), house, groupSize]);

  const quote = inDate && outDate && complete && !problem ? quoteSelection(house, inDate, outDate, selections) : undefined;
  // Holiday nights can ask for a longer stay than usual
  const minNights = inDate && outDate ? stayMinNights(house, inDate, outDate) : pricing.minNights;
  const tooShort = quote && !quote.partyOnly && quote.nights < minNights;
  // Some chosen nights are at a holiday price
  const specialNights = quote ? Math.max(0, ...quote.lines.map((l) => l.stay.specialNights ?? 0)) : 0;
  const canSend = Boolean(quote && !tooShort) && !preview;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSend) return;
    setResult(null);
    startTransition(async () => {
      try {
        const sent = await submitBookingRequest({
          slug: house.slug,
          checkIn,
          checkOut,
          selections,
          ...contact,
          locale: locale === 'en' ? 'en' : 'sr',
        });
        setResult(sent);
        // Meta Pixel (only with cookie consent): a request was sent. No name or phone goes to Meta.
        if (sent.ok) trackPixel('Lead', { content_name: house.slug, content_category: 'booking_request' });
      } catch {
        setResult({ ok: false, error: 'reload' });
      }
    });
  };

  // ── After sending: confirmation instead of the form ──
  if (result?.ok && inDate && outDate) {
    return (
      <div id="cena" className="rounded-2xl border border-primary/10 bg-white p-6 shadow-lg scroll-mt-24 text-center" role="status">
        <CircleCheck className="mx-auto mb-3 size-12 text-primary" strokeWidth={1.5} aria-hidden />
        <h2 className="font-serif text-2xl font-bold text-primary">{tb('sentTitle', { name: contact.name.split(' ')[0] })}</h2>
        <p className="mt-3 text-text/80">
          {tb('sentSummary', {
            house: house.name,
            dates: formatDateRange(inDate, outDate, locale),
            guests: quote ? quote.guests || quote.partyGuests : selections.reduce((sum, s) => sum + s.guests, 0),
          })}
        </p>
        <p className="mt-2 text-text/80">{tb('sentNext', { phone: contact.phone })}</p>
        <button
          type="button"
          onClick={() => {
            setResult(null);
            setContact((c) => ({ ...c, message: '' }));
          }}
          className="mt-5 rounded-lg border-2 border-primary px-4 py-2 font-medium text-primary hover:bg-primary hover:text-white"
        >
          {tb('sendAnother')}
        </button>
      </div>
    );
  }

  const errorText =
    result && !result.ok
      ? result.error === 'minNights'
        ? t('tooFewNights', { count: result.minNights ?? pricing.minNights })
        : tb(`errors.${result.error}`)
      : null;

  const whole = bookables[0];
  const wholeLine = lines[whole.id];
  const wholeMax = guestLimit(whole);
  const onlyStay = quote && !multi && quote.partyGuests === 0;
  // "1 noć radnim danima × €90", or per person "1 noć radnim danima × 3 osobe × €30"
  const perPersonLine = (kind: 'weekday' | 'weekend', count: number, rate: number, people?: number) =>
    people
      ? t(kind === 'weekday' ? 'weekdayLinePerPerson' : 'weekendLinePerPerson', { count, people, price: eur(rate / people) })
      : t(kind === 'weekday' ? 'weekdayLine' : 'weekendLine', { count, price: eur(rate) });

  return (
    <form
      id="cena"
      onSubmit={onSubmit}
      className="rounded-2xl border border-primary/10 bg-white p-5 md:p-6 shadow-lg scroll-mt-24"
    >
      <h2 className="font-serif text-2xl font-bold text-primary">{tb('title')}</h2>

      {/* 1. When and how many (people think "when?" first) */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <DateRangePicker
          id="calc-dates"
          label={oneDay ? t('partyDate') : tDates('label')}
          single={oneDay}
          align="right"
          checkIn={checkIn}
          checkOut={checkOut}
          onChange={onDatesChange}
          sundayWeekend={house.pricing.sundayWeekend === true}
          className="col-span-2"
        />
        <div className="col-span-2">
          <label htmlFor="calc-guests" className={labelClass}>
            {venue ? t('venueGuests') : !multi && whole.dayPricing ? t('dayPeopleLabel') : t('guestsLabel')}
          </label>
          <input
            id="calc-guests"
            type="number"
            min="1"
            max={multi ? groupMax : wholeMax}
            inputMode="numeric"
            value={group}
            // A house rented as one needs the number; with units it only drives the suggestion
            required={!multi}
            onChange={(e) => onGroupChange(e.target.value)}
            placeholder={`1–${multi ? groupMax : wholeMax}`}
            className={fieldClass}
          />
        </div>
        {!multi && partyLimit(whole) > whole.capacity && (
          <p className="col-span-2 flex items-start gap-2 rounded-lg bg-background px-3 py-2 text-sm text-text/80">
            <Users className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            {whole.dayPricing
              ? t('dayPricingNote', { day: partyLimit(whole), sleeps: whole.capacity })
              : t('dayGuestsNote', { day: partyLimit(whole), sleeps: whole.capacity })}
          </p>
        )}
      </div>

      {/* 2. What: units (suggested automatically) or the house's prices */}
      {multi ? (
        <fieldset className="mt-5">
          <legend className="font-semibold text-primary">{oneOffer ? t('offersTitle') : bookables.every((b) => b.partyOnly) ? t('offersTitle') : t('unitsTitle')}</legend>
          {suggestedFor ? (
            <p className="mt-1 flex items-start gap-1.5 text-sm text-primary">
              <Sparkles className="mt-0.5 size-4 shrink-0" aria-hidden />
              {t('suggested', { count: suggestedFor })}
            </p>
          ) : (
            <p className="text-sm text-text/60">{oneOffer ? t('offersHint') : bookables.some((b) => b.partyOnly) ? t('mixedHint') : t('unitsHint')}</p>
          )}
          <div className="mt-3 space-y-3">
            {bookables.map((b) => {
              const line = lines[b.id];
              return (
                <div
                  key={b.id}
                  className={`rounded-xl p-3 ring-1 transition-colors ${line.selected ? 'bg-primary/5 ring-2 ring-primary' : 'ring-primary/15'}`}
                >
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type={oneOffer ? 'radio' : 'checkbox'}
                      name={oneOffer ? 'offer' : undefined}
                      className="mt-1 size-5 accent-primary"
                      checked={line.selected}
                      onChange={(e) => update(b.id, { selected: e.target.checked })}
                    />
                    <span className="flex-1">
                      <span className="block font-semibold text-primary">{b.name}</span>
                      {b.partyOnly ? (
                        <span className="block text-xs text-text/70">
                          {t('partyOnlyCard', { count: partyLimit(b) })}
                          {b.pricing.perPerson
                            ? ` · ${t('fromPerPerson', { price: eur(Math.min(b.pricing.weekdayPrice, b.pricing.weekendPrice)) })}`
                            : b.partyPrices.length > 0 &&
                              ` · ${t('fromPrice', { price: eur(Math.min(...b.partyPrices.map((p) => p.weekdayPrice))) })}`}
                        </span>
                      ) : (
                      <span className="block text-xs text-text/70">
                        {t('unitSleeps', { count: b.capacity })} ·{' '}
                        {b.pricing.perPerson
                          ? b.pricing.weekdayPrice === b.pricing.weekendPrice
                            ? t('unitPricePerPerson', { price: eur(b.pricing.weekdayPrice) })
                            : t('unitPricesPerPerson', { weekday: eur(b.pricing.weekdayPrice), weekend: eur(b.pricing.weekendPrice) })
                          : b.pricing.weekdayPrice === b.pricing.weekendPrice
                            ? t('unitPrice', { price: eur(b.pricing.weekdayPrice) })
                            : t('unitPrices', { weekday: eur(b.pricing.weekdayPrice), weekend: eur(b.pricing.weekendPrice) })}
                        {(b.pricing.minGuests ?? 0) > 1 && ` · ${t('minGuestsNote', { count: b.pricing.minGuests! })}`}
                        {(b.pricing.tiers ?? []).length > 0 &&
                          ` · ${t('fromGroup', { price: eur(Math.min(...b.pricing.tiers!.map((x) => x.weekdayPrice))) })}`}
                      </span>
                      )}
                      <span className="mt-1 flex flex-wrap gap-x-3 text-xs text-text/60">
                        {!b.partyOnly && partyLimit(b) > b.capacity && (
                          <span className="inline-flex items-center gap-1">
                            <Users className="size-3.5" aria-hidden />{' '}
                            {b.dayPricing ? t('dayPricingUnit', { count: partyLimit(b) }) : t('dayGuests', { count: partyLimit(b) })}
                          </span>
                        )}
                        {b.rules.petsAllowed && (
                          <span className="inline-flex items-center gap-1">
                            <PawPrint className="size-3.5" aria-hidden /> {tu('pets')}
                          </span>
                        )}
                      </span>
                    </span>
                  </label>
                  {line.selected && (
                    <div className="mt-3 space-y-3 border-t border-primary/10 pt-3">
                      {b.partyOnly ? (
                        <PartyOnlyFields bookable={b} value={line.partyGuests} onChange={(partyGuests) => update(b.id, { partyGuests })} />
                      ) : (
                      <div>
                        <label htmlFor={`guests-${b.id}`} className={labelClass}>
                          {b.dayPricing ? t('dayPeopleLabel') : t('unitGuests')}
                        </label>
                        <input
                          id={`guests-${b.id}`}
                          type="number"
                          min="1"
                          max={guestLimit(b)}
                          inputMode="numeric"
                          value={line.guests}
                          required
                          placeholder={`1–${guestLimit(b)}`}
                          onChange={(e) => update(b.id, { guests: e.target.value })}
                          className={fieldClass}
                        />
                      </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </fieldset>
      ) : (
        <WholeHouseRates house={house} limit={wholeMax} dayPricing={whole.dayPricing} guestCount={parseInt(wholeLine.guests, 10) || 0} />
      )}

      {/* 3. Price */}
      <div className="mt-5" aria-live="polite">
        {problem ? (
          <p className="rounded-lg bg-accent/10 px-4 py-3 text-sm text-accent-dark">{problem}</p>
        ) : quote ? (
          <>
            <dl className="space-y-2 text-sm">
              {onlyStay ? (
                <>
                  {quote.lines[0].stay.weekdayNights > 0 && (
                    <Row
                      label={perPersonLine('weekday', quote.lines[0].stay.weekdayNights, quote.lines[0].stay.weekdayRate, quote.lines[0].stay.perPersonPeople)}
                      value={eur(quote.lines[0].stay.weekdayNights * quote.lines[0].stay.weekdayRate)}
                    />
                  )}
                  {quote.lines[0].stay.weekendNights > 0 && (
                    <Row
                      label={perPersonLine('weekend', quote.lines[0].stay.weekendNights, quote.lines[0].stay.weekendRate, quote.lines[0].stay.perPersonPeople)}
                      value={eur(quote.lines[0].stay.weekendNights * quote.lines[0].stay.weekendRate)}
                    />
                  )}
                  {(quote.lines[0].stay.specialNights ?? 0) > 0 && (
                    <Row
                      label={t('specialLine', { count: quote.lines[0].stay.specialNights! })}
                      value={eur(quote.lines[0].stay.specialTotal!)}
                    />
                  )}
                </>
              ) : (
                quote.lines.map((l) => (
                  <div key={l.bookable.id} className="space-y-1">
                    {l.bookable.partyOnly ? (
                      <Row
                        label={t('linePartyOnly', { name: l.bookable.name, count: l.partyGuests })}
                        value={l.party === null ? t('linePartyOnRequest') : eur(l.party)}
                      />
                    ) : (
                    <Row
                      label={
                        l.bookable.name
                          ? t('lineStay', { name: l.bookable.name, nights: l.stay.nights, guests: l.guests })
                          : t('lineStayWhole', { nights: l.stay.nights, guests: l.guests })
                      }
                      value={eur(l.stay.total)}
                    />
                    )}
                  </div>
                ))
              )}
            </dl>
            <div className="mt-4 flex items-baseline justify-between border-t border-primary/10 pt-4">
              <span className="font-semibold text-primary">{t('total')}</span>
              <span className="text-2xl font-bold text-primary">{eur(quote.total)}</span>
            </div>
            {quote.partyOnRequest && <p className="mt-1 text-right text-sm text-text/70">{t('totalPlusParty')}</p>}
            {quote.lines.some((l) => (l.stay.perPersonPeople ?? 0) > l.guests && !l.bookable.partyOnly) && (
              <p className="mt-1 text-right text-sm text-text/70">
                {t('minGuestsApplied', {
                  count: Math.max(...quote.lines.map((l) => l.bookable.pricing.minGuests ?? 0)),
                })}
              </p>
            )}
            {onlyStay && quote.guests > 1 && (
              <p className="mt-1 text-right text-sm font-medium text-accent-dark">
                {t('perPerson', { price: eur(Math.round(quote.total / quote.guests)) })}
              </p>
            )}
            {specialNights > 0 && !onlyStay && (
              <p className="mt-1 text-right text-sm text-text/70">{t('specialIncluded', { count: specialNights })}</p>
            )}
            {tooShort && (
              <p className="mt-3 rounded-lg bg-accent/10 px-4 py-3 text-sm text-accent-dark">
                {minNights > pricing.minNights
                  ? t('tooFewNightsHoliday', { count: minNights })
                  : t('tooFewNights', { count: minNights })}
              </p>
            )}
          </>
        ) : (
          <p className="text-sm text-text/70">
            {multi && inDate && outDate && selections.length === 0 ? t('problems.none') : t(inDate && outDate ? 'pickGuests' : 'pickDates')}
          </p>
        )}
      </div>

      {/* 4. Guest contact: only once there is a price, so the box doesn't start as a long form */}
      {canSend && (
      <fieldset className="mt-6 space-y-3 border-t border-primary/10 pt-5 vk-menu-in">
        <legend className="sr-only">{tb('contactLegend')}</legend>
        <p className="font-semibold text-primary" aria-hidden>{tb('contactTitle')}</p>
        <p className="text-sm text-text/70">{tb('howItWorks')}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="req-name" className={labelClass}>{tb('name')}</label>
            <input id="req-name" required minLength={2} maxLength={120} autoComplete="name" value={contact.name}
              onChange={(e) => setContact({ ...contact, name: e.target.value })} className={fieldClass} />
          </div>
          <div>
            <label htmlFor="req-phone" className={labelClass}>{tb('phone')}</label>
            <input id="req-phone" type="tel" required minLength={6} maxLength={40} autoComplete="tel"
              placeholder="+381 6x xxx xxxx" value={contact.phone}
              onChange={(e) => setContact({ ...contact, phone: e.target.value })} className={fieldClass} />
          </div>
        </div>
        <div>
          <label htmlFor="req-email" className={labelClass}>
            {tb('email')} <span className="font-normal text-text/60">({tb('optional')})</span>
          </label>
          <input id="req-email" type="email" maxLength={200} autoComplete="email" value={contact.email}
            onChange={(e) => setContact({ ...contact, email: e.target.value })} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="req-message" className={labelClass}>
            {tb('message')} <span className="font-normal text-text/60">({tb('optional')})</span>
          </label>
          <textarea id="req-message" rows={3} maxLength={2000} value={contact.message}
            placeholder={tb('messagePlaceholder')}
            onChange={(e) => setContact({ ...contact, message: e.target.value })}
            className={`${fieldClass} h-auto resize-none py-2`} />
        </div>
      </fieldset>
      )}
      {/* Spam trap: hidden from people, bots fill it in */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
        <label htmlFor="req-website">Website</label>
        <input id="req-website" tabIndex={-1} autoComplete="off" value={contact.website}
          onChange={(e) => setContact({ ...contact, website: e.target.value })} />
      </div>

      {errorText && (
        <p role="alert" className="mt-4 rounded-lg bg-accent/10 px-4 py-3 text-sm text-accent-dark">{errorText}</p>
      )}

      <button
        type="submit"
        disabled={!canSend || pending}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-accent-dark py-3 font-medium text-white transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
        {pending ? tb('sending') : tb('submit')}
      </button>
      {!canSend && !pending && (
        <p className="mt-2 text-center text-xs text-text/60">{preview ? tb('previewNoSend') : tb('pickFirst')}</p>
      )}
      <PrivacyNote kind="booking" className="mt-3 text-center" />
    </form>
  );
}

/**
 * Nightly rates of a house rented as one: two prices, or a table when price depends on group size.
 * `limit` = most people it can be booked for (beds, or the daytime limit when priced by day).
 */
function WholeHouseRates({
  house,
  limit,
  dayPricing,
  guestCount,
}: {
  house: House;
  limit: number;
  dayPricing: boolean;
  guestCount: number;
}) {
  const t = useTranslations('house.calculator');
  const { pricing, capacity } = house;
  // Group prices below the whole-house price (prices for the full capacity are the house price);
  // none for a per-person price
  const tiers = pricing.perPerson ? [] : (pricing.tiers ?? []).filter((tier) => tier.maxGuests < limit);
  const rate = pricing.perPerson ? 'perPersonNight' : 'perNight';
  const activeTierMax = getNightlyRates(house, guestCount).tier?.maxGuests ?? limit;

  if (tiers.length === 0) {
    return (
      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-background p-3">
          <dt className="text-xs text-text/70">{t('weekdayRate')}</dt>
          <dd className="font-semibold text-primary">{t(rate, { price: eur(pricing.weekdayPrice) })}</dd>
        </div>
        <div className="rounded-xl bg-background p-3">
          <dt className="text-xs text-text/70">{t(pricing.sundayWeekend ? 'weekendRateSunday' : 'weekendRate')}</dt>
          <dd className="font-semibold text-primary">{t(rate, { price: eur(pricing.weekendPrice) })}</dd>
        </div>
        {pricing.perPerson && (pricing.minGuests ?? 0) > 1 && (
          <p className="col-span-2 -mt-1 text-sm text-text/70">{t('minGuestsNote', { count: pricing.minGuests! })}</p>
        )}
      </dl>
    );
  }

  const rows = [
    ...tiers.map((tier) => ({ key: tier.maxGuests, label: t('tierRow', { count: tier.maxGuests }), ...tier })),
    {
      key: limit,
      // Priced by day: the last level is "up to 30 people"; otherwise the full house
      label: dayPricing ? t('tierRow', { count: limit }) : t('wholeHouse', { count: capacity }),
      maxGuests: limit,
      weekdayPrice: pricing.weekdayPrice,
      weekendPrice: pricing.weekendPrice,
    },
  ];
  return (
    <table className="mt-4 w-full overflow-hidden rounded-xl bg-background text-sm">
      <caption className="mb-2 text-left text-sm font-medium text-text/80">
        {dayPricing ? t('dayPriceTableTitle') : t('priceTableTitle')}
      </caption>
      <thead>
        <tr className="text-xs text-text/60">
          <th scope="col" className="px-3 pt-2 text-left font-normal"><span className="sr-only">{t('priceTableTitle')}</span></th>
          <th scope="col" className="px-3 pt-2 text-right font-normal">{t('columnWeekday')}</th>
          <th scope="col" className="px-3 pt-2 text-right font-normal">{t(pricing.sundayWeekend ? 'columnWeekendSunday' : 'columnWeekend')}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const active = guestCount > 0 && activeTierMax === row.maxGuests;
          return (
            <tr key={row.key} className={active ? 'bg-primary text-white' : ''} aria-current={active || undefined}>
              <th scope="row" className="px-3 py-2 text-left font-medium">{row.label}</th>
              <td className="px-3 py-2 text-right">{eur(row.weekdayPrice)}</td>
              <td className="px-3 py-2 text-right">{eur(row.weekendPrice)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** Party-only space: how many people come, and the price levels (weekday / weekend) */
function PartyOnlyFields({
  bookable,
  value,
  onChange,
}: {
  bookable: Bookable;
  value: string;
  onChange: (value: string) => void;
}) {
  const t = useTranslations('house.calculator');
  const id = `party-${bookable.id}`;
  const limit = partyLimit(bookable);
  return (
    <div className="space-y-2">
      <div>
        <label htmlFor={id} className={labelClass}>{t('partyPeople')}</label>
        <input
          id={id}
          type="number"
          min={1}
          max={limit}
          inputMode="numeric"
          value={value}
          required
          placeholder={limit >= UNLIMITED_GUESTS ? undefined : `1–${limit}`}
          onChange={(e) => onChange(e.target.value)}
          className={fieldClass}
        />
      </div>
      {bookable.pricing.perPerson ? (
        <div className="rounded-xl bg-background p-3 text-sm">
          <p className="text-xs font-medium text-text/70">{t('partyPerPerson')}</p>
          <p className="mt-1 font-medium text-primary">
            {eur(bookable.pricing.weekdayPrice)} / {eur(bookable.pricing.weekendPrice)}
          </p>
          {(bookable.pricing.minGuests ?? 0) > 1 && (
            <p className="mt-1 text-xs text-text/60">{t('minGuestsNote', { count: bookable.pricing.minGuests! })}</p>
          )}
          <p className="mt-1 text-xs text-text/60">{t(bookable.pricing.sundayWeekend ? 'partyWeekendHintSunday' : 'partyWeekendHint')}</p>
        </div>
      ) : bookable.partyPrices.length > 0 ? (
        <div className="rounded-xl bg-background p-3 text-sm">
          <p className="text-xs font-medium text-text/70">{t('partyLevels')}</p>
          <ul className="mt-1 space-y-0.5">
            {bookable.partyPrices.map((p) => (
              <li key={p.maxGuests} className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-text/80">
                  <Check className="size-3.5 text-primary" aria-hidden />
                  {t('partyLevel', { count: p.maxGuests })}
                </span>
                <span className="font-medium text-primary">
                  {eur(p.weekdayPrice)} / {eur(p.weekendPrice)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-xs text-text/60">{t(bookable.pricing.sundayWeekend ? 'partyWeekendHintSunday' : 'partyWeekendHint')}</p>
        </div>
      ) : (
        <p className="text-sm text-text/70">{t('partyOnRequest')}</p>
      )}
    </div>
  );
}

/**
 * Prefills dates and guests from the URL (?checkIn=…&checkOut=…&guests=…) when the visitor
 * comes from search. Reading the URL on the client keeps the house page itself static.
 */
function WithSearchParams(props: Omit<BookingBoxProps, 'initialCheckIn' | 'initialCheckOut' | 'initialGuests'>) {
  const sp = useSearchParams();
  const guests = parseInt(sp.get('guests') ?? '', 10);
  return (
    <PriceCalculator
      {...props}
      initialCheckIn={parseDateParam(sp.get('checkIn') ?? undefined) ? sp.get('checkIn')! : ''}
      initialCheckOut={parseDateParam(sp.get('checkOut') ?? undefined) ? sp.get('checkOut')! : ''}
      initialGuests={Number.isFinite(guests) && guests > 0 ? guests : undefined}
    />
  );
}

export function PriceCalculatorFromUrl(
  props: Omit<BookingBoxProps, 'initialCheckIn' | 'initialCheckOut' | 'initialGuests'>
) {
  return (
    <Suspense fallback={<PriceCalculator {...props} />}>
      <WithSearchParams {...props} />
    </Suspense>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-text/80">{label}</dt>
      <dd className="font-medium text-text">{value}</dd>
    </div>
  );
}
