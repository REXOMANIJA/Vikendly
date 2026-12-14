'use server';

import { getSupabase } from '@/lib/supabase/public';
import { getHouseBySlug } from '@/lib/data';
import { checkSelection, quoteSelection, type Selection } from '@/lib/booking';
import { stayMinNights } from '@/lib/pricing';
import { after } from 'next/server';
import { formatDate, formatStay, parseDateParam } from '@/lib/dates';
import { esc, notifyTeam, withinRateLimit } from '@/lib/notify';
import { site } from '@/lib/site';
import { pushNewLead } from '@/lib/push';

/** Telegram line for someone who already wrote in the last 7 days (no second phone notification) */
const REPEAT = '🔁 <i>Ista osoba se već javila ovih dana – vidi karticu u Sandučetu</i>';

export type OwnerApplicationResult = { ok: true } | { ok: false; error: 'invalid' | 'tooMany' | 'server' };

/** Postgres error raised by the flood guard in migration 0009 */
const isFloodGuard = (error: { code?: string }) => error.code === 'P0001';

const limits = {
  name: [2, 120],
  phone: [6, 40],
  location: [2, 200],
  description: [0, 2000], // optional: the short form on /za-vlasnike has no description
} as const;

/**
 * Saves an "Izdajte svoju kuću" application to Supabase (table owner_applications).
 * Visitors can only insert rows; the team reads them in the Supabase dashboard.
 */
export async function submitOwnerApplication(formData: FormData): Promise<OwnerApplicationResult> {
  // Hidden field humans never see; bots that fill every input get a fake "success"
  if (String(formData.get('website') ?? '').trim() !== '') return { ok: true };

  const values = {
    name: String(formData.get('name') ?? '').trim(),
    phone: String(formData.get('phone') ?? '').trim(),
    location: String(formData.get('location') ?? '').trim(),
    description: String(formData.get('description') ?? '').trim(),
  };
  const locale = formData.get('locale') === 'en' ? 'en' : 'sr';

  for (const [field, [min, max]] of Object.entries(limits)) {
    const length = values[field as keyof typeof values].length;
    if (length < min || length > max) return { ok: false, error: 'invalid' };
  }

  // At most 3 applications per hour from one visitor
  if (!(await withinRateLimit('owner', 3, 3600))) return { ok: false, error: 'tooMany' };

  // The table requires a description (migration 0001): an empty one is saved as "—"
  const { error } = await getSupabase()
    .from('owner_applications')
    .insert({ ...values, description: values.description || '—', locale });

  if (error) {
    if (isFloodGuard(error)) return { ok: false, error: 'tooMany' };
    console.error('Owner application insert failed:', error.message);
    return { ok: false, error: 'server' };
  }

  // Sent after the visitor already got the "thank you" answer, so it never slows the form down
  after(async () => {
    const { repeat } = await pushNewLead(
      { title: '🏠 Nova prijava vlasnika', body: `${values.name} · ${values.location}` },
      { phone: values.phone }
    );
    await notifyTeam(
      [
        ...(repeat ? [REPEAT] : []),
        '🏠 <b>Nova prijava vlasnika</b>',
        `👤 ${esc(values.name)}`,
        `📞 ${esc(values.phone)}`,
        `📍 ${esc(values.location)}`,
        `💬 ${esc(values.description.slice(0, 600)) || '(bez opisa – kratka prijava)'}`,
        '',
        `<a href="${site.url}/admin/sanduce">Otvorite Sanduče</a>`,
      ].join('\n')
    );
  });
  return { ok: true };
}

export type BookingRequestInput = {
  slug: string;
  checkIn: string; // yyyy-MM-dd
  checkOut: string;
  /** Which units (or the whole house), how many sleep there, how many come to a party */
  selections: Selection[];
  name: string;
  phone: string;
  email: string;
  message: string;
  locale: 'sr' | 'en';
  /** Spam trap: must stay empty */
  website: string;
};

export type BookingRequestResult =
  | { ok: true }
  | {
      ok: false;
      error: 'dates' | 'past' | 'minNights' | 'guests' | 'units' | 'party' | 'contact' | 'house' | 'tooMany' | 'server';
      minNights?: number;
    };

const MAX_NIGHTS = 60;

/** Serbian plural for Telegram messages: 1 osoba, 2 osobe, 5 osoba, 21 osoba, 22 osobe */
const osobe = (n: number) => {
  const last = n % 10;
  const lastTwo = n % 100;
  if (last === 1 && lastTwo !== 11) return `${n} osoba`;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return `${n} osobe`;
  return `${n} osoba`;
};

/** Today's date in Serbia ("yyyy-MM-dd"), whatever timezone the server runs in */
const todayInSerbia = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Belgrade' });

/**
 * Saves a booking request (table booking_requests). The team then calls the owner and gets
 * back to the guest. Everything is checked again here, and the price is recalculated on the
 * server so the saved price always matches the house's real prices.
 */
export async function submitBookingRequest(input: BookingRequestInput): Promise<BookingRequestResult> {
  if (input.website.trim() !== '') return { ok: true }; // bot

  const house = await getHouseBySlug(input.slug);
  if (!house) return { ok: false, error: 'house' };

  const checkIn = parseDateParam(input.checkIn);
  const checkOut = parseDateParam(input.checkOut);
  if (!checkIn || !checkOut || checkOut <= checkIn) return { ok: false, error: 'dates' };
  if (input.checkIn < todayInSerbia()) return { ok: false, error: 'past' };

  const selections: Selection[] = (Array.isArray(input.selections) ? input.selections : []).slice(0, 20).map((x) => ({
    id: String(x?.id ?? ''),
    guests: Math.floor(Number(x?.guests)),
    partyGuests: Math.floor(Number(x?.partyGuests) || 0),
  }));
  const problem = checkSelection(house, selections);
  if (problem) {
    const code = problem.code === 'guests' ? 'guests' : problem.code.startsWith('party') ? 'party' : 'units';
    return { ok: false, error: code };
  }

  const quote = quoteSelection(house, checkIn, checkOut, selections);
  // A party-only booking is one day, so the minimum stay doesn't apply
  // Holiday nights can ask for a longer stay than usual
  const minNights = stayMinNights(house, checkIn, checkOut);
  if (!quote.partyOnly && quote.nights < minNights) {
    return { ok: false, error: 'minNights', minNights };
  }
  if (quote.nights > MAX_NIGHTS) return { ok: false, error: 'dates' };
  // People sleeping over; for a party-only booking, the number of people at the party
  const guests = quote.guests || quote.partyGuests;

  const name = input.name.trim();
  const phone = input.phone.trim();
  const email = input.email.trim();
  const message = input.message.trim();
  const phoneDigits = phone.replace(/\D/g, '');
  if (name.length < 2 || name.length > 120) return { ok: false, error: 'contact' };
  if (phoneDigits.length < 6 || phone.length > 40) return { ok: false, error: 'contact' };
  if (email && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200)) return { ok: false, error: 'contact' };

  // At most 5 requests per hour from one visitor
  if (!(await withinRateLimit('booking', 5, 3600))) return { ok: false, error: 'tooMany' };

  const row = {
    house_id: house.id,
    house_name: house.name,
    check_in: input.checkIn,
    check_out: input.checkOut,
    guests,
    quoted_total: quote.total,
    name,
    phone,
    email: email || null,
    message: message.slice(0, 2000) || null,
    locale: input.locale === 'en' ? 'en' : 'sr',
  };
  // Which units, party size and the price of each part (columns added in migration 0010)
  const extra = {
    party_guests: quote.partyGuests || null,
    details: {
      units: quote.lines.map((l) => ({
        id: l.bookable.id,
        name: l.bookable.name,
        guests: l.guests,
        party_guests: l.partyGuests || null,
        stay: l.stay.total,
        party: l.party,
        total: l.total,
      })),
    },
  };
  let { error } = await getSupabase().from('booking_requests').insert({ ...row, ...extra });
  // Before migration 0010: save without the new columns rather than losing the request
  if (error && /party_guests|details/.test(error.message)) {
    ({ error } = await getSupabase().from('booking_requests').insert(row));
  }

  if (error) {
    if (isFloodGuard(error)) return { ok: false, error: 'tooMany' };
    console.error('Booking request insert failed:', error.message);
    return { ok: false, error: 'server' };
  }

  after(async () => {
    const when = quote.partyOnly ? `žurka ${formatDate(checkIn, 'sr')}` : formatStay(checkIn, checkOut, 'sr');
    const { repeat } = await pushNewLead(
      { title: `🏡 Novi upit: ${house.name}`, body: `${name} · ${when} · €${Math.round(quote.total)}` },
      { phone, email }
    );
    await notifyTeam(
      [
        ...(repeat ? [REPEAT] : []),
        `🏡 <b>Novi upit: ${esc(house.name)}</b>`,
        quote.partyOnly
          ? `📅 Žurka: ${formatDate(checkIn, 'sr')}`
          : `📅 ${formatStay(checkIn, checkOut, 'sr')} (${quote.nights} ${quote.nights === 1 ? 'noć' : 'noći'})`,
        ...quote.lines.map((l) => {
          if (l.bookable.partyOnly) {
            const price = l.party === null ? 'cena po dogovoru' : `€${Math.round(l.party)}`;
            return `🎉 ${esc(l.bookable.name)}: žurka, ${osobe(l.partyGuests)} · ${price}`;
          }
          const what = l.bookable.name ? `🏠 ${esc(l.bookable.name)}: ` : '👥 ';
          // Priced by day: the number is everyone there that day (up to the beds sleep over)
          const people = l.bookable.dayPricing
            ? `${osobe(l.guests)} tog dana (spava do ${l.bookable.capacity})`
            : `${osobe(l.guests)} za noćenje`;
          return `${what}${people} · €${Math.round(l.total)}`;
        }),
        `💶 Ukupno: €${Math.round(quote.total)}${quote.partyOnRequest ? ' + žurka po dogovoru' : ''}`,
        `👤 ${esc(name)}`,
        `📞 ${esc(phone)}`,
        ...(email ? [`✉️ ${esc(email)}`] : []),
        ...(message ? [`💬 ${esc(message.slice(0, 600))}`] : []),
        '',
        `<a href="${site.url}/admin/sanduce">Otvorite Sanduče</a>`,
      ].join('\n')
    );
  });
  return { ok: true };
}

// ───────────── "Pomoć za Barič" (migration 0065) ─────────────

export type AidResult = { ok: true } | { ok: false; error: 'invalid' | 'tooMany' | 'server' };

/**
 * Someone who lost their home asks for a free place: no dates, no price. Saved to aid_requests,
 * sent to Telegram and the team's phones. `placeId` empty = any place.
 */
export async function submitAidRequest(input: {
  placeId: string;
  name: string;
  phone: string;
  people: number;
  message: string;
  locale: 'sr' | 'en';
  website: string;
}): Promise<AidResult> {
  if (String(input.website ?? '').trim() !== '') return { ok: true }; // bot
  const name = String(input.name ?? '').trim();
  const phone = String(input.phone ?? '').trim();
  const message = String(input.message ?? '').trim();
  const people = Math.floor(Number(input.people));
  if (name.length < 2 || name.length > 120) return { ok: false, error: 'invalid' };
  if (phone.replace(/\D/g, '').length < 6 || phone.length > 40) return { ok: false, error: 'invalid' };
  if (!(people >= 1 && people <= 50) || message.length > 2000) return { ok: false, error: 'invalid' };

  // The chosen place must be one shown on the site
  const placeId = /^[0-9a-f-]{36}$/i.test(String(input.placeId ?? '')) ? String(input.placeId) : '';
  let placeTitle = '';
  if (placeId) {
    const { data } = await getSupabase().from('aid_places').select('title, town').eq('id', placeId).eq('is_active', true).maybeSingle();
    if (!data) return { ok: false, error: 'invalid' };
    const p = data as { title: string; town: string };
    placeTitle = p.town ? `${p.title} (${p.town})` : p.title;
  }

  if (!(await withinRateLimit('aid', 5, 3600))) return { ok: false, error: 'tooMany' };

  const { error } = await getSupabase().from('aid_requests').insert({
    place_id: placeId || null,
    place_title: placeTitle.slice(0, 100),
    name,
    phone,
    people,
    message: message || null,
    locale: input.locale === 'en' ? 'en' : 'sr',
  });
  if (error) {
    if (isFloodGuard(error)) return { ok: false, error: 'tooMany' };
    console.error('Aid request insert failed:', error.message);
    return { ok: false, error: 'server' };
  }

  after(async () => {
    await pushNewLead(
      { title: '🤝 Barič: traže smeštaj', body: `${name} · ${osobe(people)}${placeTitle ? ` · ${placeTitle}` : ''}`, url: '/admin/pomoc' },
      { phone }
    );
    await notifyTeam(
      [
        '🤝 <b>Pomoć Barič: traže smeštaj</b>',
        `👥 ${osobe(people)}`,
        `🏠 ${placeTitle ? esc(placeTitle) : 'Bilo koji smeštaj'}`,
        `👤 ${esc(name)}`,
        `📞 ${esc(phone)}`,
        ...(message ? [`💬 ${esc(message.slice(0, 600))}`] : []),
        '',
        `<a href="${site.url}/admin/pomoc">Otvorite Pomoć u adminu</a>`,
      ].join('\n')
    );
  });
  return { ok: true };
}

/**
 * Someone offers a free place for the families: saved as an owner application with source
 * 'pomoc' (shows in Sanduče and Prijave). Before migration 0065 it is saved as a normal one.
 */
export async function submitAidOffer(input: {
  name: string;
  phone: string;
  location: string;
  capacity: number;
  description: string;
  locale: 'sr' | 'en';
  website: string;
}): Promise<AidResult> {
  if (String(input.website ?? '').trim() !== '') return { ok: true }; // bot
  const name = String(input.name ?? '').trim();
  const phone = String(input.phone ?? '').trim();
  const location = String(input.location ?? '').trim();
  const about = String(input.description ?? '').trim();
  const capacity = Math.floor(Number(input.capacity));
  if (name.length < 2 || name.length > 120) return { ok: false, error: 'invalid' };
  if (phone.replace(/\D/g, '').length < 6 || phone.length > 40) return { ok: false, error: 'invalid' };
  if (location.length < 2 || location.length > 200) return { ok: false, error: 'invalid' };
  if (!(capacity >= 1 && capacity <= 100) || about.length > 1800) return { ok: false, error: 'invalid' };

  if (!(await withinRateLimit('aid-offer', 5, 3600))) return { ok: false, error: 'tooMany' };

  const description = [`🤝 POMOĆ BARIČ – besplatan smeštaj za ${osobe(capacity)}`, about].filter(Boolean).join('\n');
  const row = { name, phone, location, description, locale: input.locale === 'en' ? 'en' : 'sr' };
  let { error } = await getSupabase().from('owner_applications').insert({ ...row, source: 'pomoc', campaign: 'Pomoć Barič' });
  // Before migration 0065 'pomoc' is refused: save it as a normal application (the text says what it is)
  if (error && !isFloodGuard(error)) ({ error } = await getSupabase().from('owner_applications').insert(row));
  if (error) {
    if (isFloodGuard(error)) return { ok: false, error: 'tooMany' };
    console.error('Aid offer insert failed:', error.message);
    return { ok: false, error: 'server' };
  }

  after(async () => {
    await pushNewLead(
      { title: '🤝 Barič: nude smeštaj', body: `${name} · ${location} · ${osobe(capacity)}` },
      { phone }
    );
    await notifyTeam(
      [
        '🤝 <b>Pomoć Barič: nude besplatan smeštaj</b>',
        `👥 Za ${osobe(capacity)}`,
        `📍 ${esc(location)}`,
        `👤 ${esc(name)}`,
        `📞 ${esc(phone)}`,
        ...(about ? [`💬 ${esc(about.slice(0, 600))}`] : []),
        '',
        `<a href="${site.url}/admin/pomoc">Dodajte ga u adminu → Pomoć Barič</a>`,
      ].join('\n')
    );
  });
  return { ok: true };
}

export type ReviewResult ={ ok: true } | { ok: false; error: 'invalid' | 'used' | 'tooMany' | 'server' };

/**
 * Saves a guest's review from their private link (/ocena/[token]). The review is only shown
 * on the site after the team approves it in admin → Ocene.
 */
export async function submitReview(input: {
  token: string;
  rating: number;
  comment: string;
  name: string;
  locale: 'sr' | 'en';
}): Promise<ReviewResult> {
  const rating = Math.round(Number(input.rating));
  const comment = String(input.comment ?? '').trim();
  const name = String(input.name ?? '').trim();
  if (!/^[0-9a-f-]{36}$/i.test(String(input.token)) || !(rating >= 1 && rating <= 5)) return { ok: false, error: 'invalid' };
  if (comment.length > 1500 || name.length > 60) return { ok: false, error: 'invalid' };
  if (!(await withinRateLimit('review', 5, 3600))) return { ok: false, error: 'tooMany' };

  const { data, error } = await getSupabase().rpc('submit_review', {
    p_token: input.token,
    p_rating: rating,
    p_comment: comment,
    p_name: name,
    p_locale: input.locale === 'en' ? 'en' : 'sr',
  });
  if (error) {
    console.error('Review submit failed:', error.message);
    return { ok: false, error: 'server' };
  }
  if (data !== true) return { ok: false, error: 'used' };

  after(async () => {
    await pushNewLead({ title: `⭐ Nova ocena: ${'★'.repeat(rating)}`, body: comment.slice(0, 120) || name || 'Gost je ostavio ocenu', url: '/admin/ocene' });
    await notifyTeam(
      [
        `⭐ <b>Nova ocena gosta: ${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}</b>`,
        ...(name ? [`👤 ${esc(name)}`] : []),
        ...(comment ? [`💬 ${esc(comment.slice(0, 600))}`] : []),
        '',
        `<a href="${site.url}/admin/ocene">Odobrite je u adminu</a>`,
      ].join('\n')
    );
  });
  return { ok: true };
}

/**
 * A page crashed in a visitor's browser (error page shown). Server errors are reported by
 * instrumentation.ts; this covers errors that only happen in the browser. Limited per visitor.
 */
export async function reportClientError(input: { message: string; path: string }): Promise<void> {
  const message = String(input?.message ?? '').slice(0, 500);
  const path = String(input?.path ?? '').slice(0, 200);
  if (!message) return;
  if (!(await withinRateLimit('client-error', 5, 3600))) return;
  const { alertError } = await import('@/lib/error-alert');
  after(() => alertError({ kind: 'browser', message, where: path }));
}
