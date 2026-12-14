'use server';

import { getSupabase } from '@/lib/supabase/public';
import { getHouseBySlug } from '@/lib/data';
import { checkSelection, quoteSelection, type Selection } from '@/lib/booking';
import { stayMinNights } from '@/lib/pricing';
import { after } from 'next/server';
import { formatDate, formatStay, parseDateParam } from '@/lib/dates';
import { withinRateLimit } from '@/lib/notify';
import { site } from '@/lib/site';
import { pushNewLead } from '@/lib/push';
import { clip, noci, osobe, pushLines } from '@/lib/push-text';

// New requests and applications reach the team as phone notifications (Vikendly Tim, lib/push.ts).
// Telegram is only used for site errors (lib/error-alert.ts).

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
    await pushNewLead(
      {
        title: '🏠 Nova prijava vlasnika',
        body: pushLines(
          `👤 ${values.name}`,
          `📍 ${values.location}`,
          `📞 ${values.phone}`,
          values.description && `💬 ${clip(values.description, 140)}`
        ),
      },
      { phone: values.phone }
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
    // Which parts were asked for, only when the listing has units ("Brvnara + Letnjikovac")
    const parts = quote.lines.map((l) => l.bookable.name).filter(Boolean);
    const people = [
      quote.guests ? `${osobe(quote.guests)}${quote.partyOnly ? '' : ' za noćenje'}` : '',
      quote.partyGuests ? `žurka ${osobe(quote.partyGuests)}` : '',
    ].filter(Boolean);
    const cover = house.photos[0];
    await pushNewLead(
      {
        title: `🏡 Novi upit · ${house.name}`,
        body: pushLines(
          quote.partyOnly
            ? `🎉 Žurka ${formatDate(checkIn, 'sr')}`
            : `📅 ${formatStay(checkIn, checkOut, 'sr')} · ${noci(quote.nights)}`,
          `👥 ${people.join(' + ')}${parts.length ? ` · ${parts.join(' + ')}` : ''}`,
          `💶 €${Math.round(quote.total)}${quote.partyOnRequest ? ' + žurka po dogovoru' : ''}`,
          `👤 ${name} · ${phone}`,
          message && `💬 ${clip(message, 120)}`
        ),
        // Big picture of the house on Android (iPhone shows text only)
        image: cover ? new URL(cover, site.url).href : undefined,
      },
      { phone, email }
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
  /** Where they need it (town, part of the city) */
  area?: string;
  /** "May be shown on the site" – the team still decides */
  wantsPublic?: boolean;
  locale: 'sr' | 'en';
  website: string;
}): Promise<AidResult> {
  if (String(input.website ?? '').trim() !== '') return { ok: true }; // bot
  const name = String(input.name ?? '').trim();
  const phone = String(input.phone ?? '').trim();
  const message = String(input.message ?? '').trim();
  const area = String(input.area ?? '').trim();
  const wantsPublic = input.wantsPublic === true;
  if (area.length > 200) return { ok: false, error: 'invalid' };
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

  const row = {
    place_id: placeId || null,
    place_title: placeTitle.slice(0, 100),
    name,
    phone,
    people,
    message: message || null,
    locale: input.locale === 'en' ? 'en' : 'sr',
  };
  let { error } = await getSupabase().from('aid_requests').insert({ ...row, area, wants_public: wantsPublic });
  // Before migration 0068 the new columns don't exist: keep the place in the message
  if (error && !isFloodGuard(error) && /area|wants_public|column/i.test(error.message)) {
    const extra = [area && `📍 ${area}`, wantsPublic && 'Može da se objavi na sajtu'].filter(Boolean).join('\n');
    ({ error } = await getSupabase().from('aid_requests').insert({ ...row, message: [message, extra].filter(Boolean).join('\n') || null }));
  }
  if (error) {
    if (isFloodGuard(error)) return { ok: false, error: 'tooMany' };
    console.error('Aid request insert failed:', error.message);
    return { ok: false, error: 'server' };
  }

  after(async () => {
    await pushNewLead(
      {
        title: '🤝 Barič · traže smeštaj',
        body: pushLines(
          `👥 ${osobe(people)}`,
          `🏠 ${placeTitle || 'Bilo koji smeštaj'}`,
          area && `📍 ${area}`,
          wantsPublic && '📢 Želi da bude na sajtu',
          `👤 ${name} · ${phone}`,
          message && `💬 ${clip(message, 120)}`
        ),
        url: '/admin/pomoc',
      },
      { phone }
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
  /** "Mogu da pomognem" on a request shown on the site */
  forRequestId?: string;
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

  // Which public request they answer (only one still shown on the site counts)
  let forLine = '';
  const forId = String(input.forRequestId ?? '');
  if (/^[0-9a-f-]{36}$/i.test(forId)) {
    const { data } = await getSupabase()
      .from('aid_requests')
      .select('public_name, people, area')
      .eq('id', forId)
      .eq('is_public', true)
      .maybeSingle();
    const r = data as { public_name: string; people: number; area: string } | null;
    if (r) forLine = `🙋 Za upit sa sajta: ${[r.public_name || 'bez imena', osobe(r.people), r.area].filter(Boolean).join(' · ')}`;
  }

  const description = [`🤝 POMOĆ BARIČ – besplatan smeštaj za ${osobe(capacity)}`, forLine, about].filter(Boolean).join('\n');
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
      {
        title: '🤝 Barič · nude besplatan smeštaj',
        body: pushLines(
          forLine,
          `👥 Za ${osobe(capacity)}`,
          `📍 ${location}`,
          `👤 ${name} · ${phone}`,
          about && `💬 ${clip(about, 120)}`
        ),
      },
      { phone }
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
    await pushNewLead({
      title: `⭐ Nova ocena · ${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}`,
      body: pushLines(
        name && `👤 ${name}`,
        comment ? `💬 ${clip(comment, 160)}` : 'Gost je ostavio ocenu bez komentara',
        '👉 Odobrite je u adminu → Ocene'
      ),
      url: '/admin/ocene',
    });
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
