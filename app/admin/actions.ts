'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createAdminClient, getAdminUser } from '@/lib/supabase/server';
import { SLUG_PATTERN, slugify } from '@/lib/slug';
import { parseCoordinates, type LatLng } from '@/lib/maps';
import { PLACE_KINDS } from '@/lib/places';
import { osmRelationId, osmRelationToLines, routeLengthKm, simplifyRoute, type RouteLines } from '@/lib/routes';
import type { SpecialPriceInput } from '@/lib/admin-data';
import { holidayNights, type AskStatus } from '@/lib/holiday-ask';
import { updateTravelTimes, type TravelUpdate } from '@/lib/travel-times';
import { publishMissing, publishMissingSentence, type PublishCheckInput } from '@/lib/house-publish';

export type HouseInput = {
  id?: string;
  /** New house made from an owner application: that application moves on to "U dogovoru" (status value 'visited') */
  application_id?: string;
  slug: string;
  name: string;
  destination_id: string;
  /** Guests who can stay overnight */
  capacity: number;
  /** Guests allowed for a party / daytime gathering (optional) */
  day_capacity: number | null;
  /**
   * Price by everyone there that day (up to day_capacity), not only by who sleeps: group prices
   * may go up to day_capacity and the house price is for day_capacity people (migration 0027)
   */
  day_pricing?: boolean;
  /**
   * Prices are per person (migration 0046): weekday/weekend/holiday prices are for one person per
   * night. Group prices are not used then.
   */
  per_person?: boolean;
  /** Per person: the fewest people charged (optional) */
  min_guests?: number | null;
  /** The weekend price also applies on Sunday (nights and parties), migration 0057 */
  sunday_weekend?: boolean;
  /** The units are offers of the same whole house: a guest books only one (migration 0078) */
  one_offer?: boolean;
  bedrooms: number | null;
  bathrooms: number | null;
  /** Whole-house price */
  weekday_price: number;
  weekend_price: number;
  min_nights: number;
  description_sr: string;
  description_en: string;
  /** House rules as free text, shown under "Pravila kuće" (optional, migration 0014) */
  rules_sr: string;
  rules_en: string;
  /** Distances / places nearby, one per line, shown under the map (optional, migration 0015) */
  nearby_sr: string;
  nearby_en: string;
  parties_allowed: boolean;
  pets_allowed: boolean;
  smoking_allowed: boolean;
  check_in_time: string;
  check_out_time: string;
  address: string;
  /** Map pin (optional; without it the map uses the address) */
  lat: number | null;
  lng: number | null;
  /** Private owner phone (not shown on the site) */
  owner_phone: string;
  is_published: boolean;
  featured_rank: number | null;
  /** Day we visited the house ("yyyy-MM-dd"); null = not verified */
  verified_at: string | null;
  category_ids: string[];
  amenity_ids: string[];
  photos: string[];
  /** Cheaper prices for smaller groups ("up to max_guests people") */
  price_tiers: { max_guests: number; weekday_price: number; weekend_price: number }[];
  /** Party price levels for a listing without units */
  party_prices: PartyPriceInput[];
  /** Separately rented units; empty = the listing is rented as one */
  units: UnitInput[];
  /** Holiday prices for chosen nights (migration 0016) */
  special_prices?: SpecialPriceInput[];
};

/** Party price level: up to max_guests people at the party, once per stay */
export type PartyPriceInput = { max_guests: number; weekday_price: number; weekend_price: number };
/** Cheaper nightly price for a smaller group in a unit */
export type GroupPriceInput = { max_guests: number; weekday_price: number; weekend_price: number };

export type UnitInput = {
  /** Existing unit id; missing for a new unit */
  id?: string;
  name: string;
  capacity: number;
  day_capacity: number | null;
  /** Price by everyone there that day (see HouseInput.day_pricing) */
  day_pricing?: boolean;
  /**
   * Prices per person (see HouseInput.per_person). For a party-only space: weekday/weekend price
   * per person for the party day, instead of party_prices.
   */
  per_person?: boolean;
  min_guests?: number | null;
  weekday_price: number;
  weekend_price: number;
  parties_allowed: boolean;
  pets_allowed: boolean;
  smoking_allowed: boolean;
  check_in_time: string;
  check_out_time: string;
  party_prices: PartyPriceInput[];
  price_tiers: GroupPriceInput[];
  /** Rented only for parties: no beds, priced by number of people */
  party_only: boolean;
};

export type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string; field?: keyof HouseInput };

// Error texts are shown in the (Serbian) admin panel
const fail = (error: string, field?: keyof HouseInput): ActionResult<never> => ({ ok: false, error, field });

/** Public pages are cached; refresh them so changes show up immediately */
function refreshPublicSite() {
  revalidatePath('/', 'layout');
}

/**
 * After a pin may have changed (house, place, destination): measure the new trips for "Šta je u
 * blizini" with OpenRouteService. A few requests at most; never makes the save fail.
 */
async function refreshTravelTimes(supabase: Awaited<ReturnType<typeof createAdminClient>>) {
  try {
    const result = await updateTravelTimes(supabase, { maxRequests: 6 });
    if (result.ok && result.measured + result.removed > 0) refreshPublicSite();
    else if (!result.ok && result.reason === 'error') console.error('Travel times:', result.error);
  } catch (e) {
    console.error('Travel times:', e);
  }
}

/** Admin → Mesta → "Izračunaj vremena puta": every trip not measured yet */
export async function computeTravelTimes(): Promise<TravelUpdate> {
  await requireAdmin();
  const supabase = await createAdminClient();
  const result = await updateTravelTimes(supabase, { maxRequests: 30 });
  if (result.ok) {
    refreshPublicSite();
    revalidatePath('/admin/mesta');
  }
  return result;
}

/**
 * Inbox (migration 0041): whoever moves a request/application on from "new" takes the person,
 * if nobody handles them yet. Does nothing before the migration.
 */
async function claimContact(
  supabase: Awaited<ReturnType<typeof createAdminClient>>,
  table: 'booking_requests' | 'owner_applications',
  id: string
) {
  const [{ data: row }, { data: auth }] = await Promise.all([
    supabase.from(table).select('contact_id').eq('id', id).maybeSingle(),
    supabase.auth.getUser(),
  ]);
  const contactId = (row as { contact_id?: string | null } | null)?.contact_id;
  if (!contactId || !auth.user) return;
  await supabase.from('contacts').update({ assigned_to: auth.user.id }).eq('id', contactId).is('assigned_to', null);
}

async function requireAdmin() {
  const user = await getAdminUser();
  if (!user) throw new Error('Niste prijavljeni kao administrator.');
}

/**
 * Most people group prices can be set for: the beds, or for a place priced by everyone there
 * that day its daytime limit. Null when day pricing is on without a daytime limit above the beds.
 */
function groupPriceLimit(x: { capacity: number; day_capacity: number | null; day_pricing?: boolean }): number | null {
  if (!x.day_pricing) return x.capacity;
  return x.day_capacity !== null && x.day_capacity > x.capacity ? x.day_capacity : null;
}

/** Problem with group prices: whole numbers below the limit (the limit's price is the main price) */
function groupPricesProblem(
  tiers: GroupPriceInput[],
  x: { capacity: number; day_capacity: number | null; day_pricing?: boolean },
  where: string
): string | null {
  const limit = groupPriceLimit(x);
  if (limit === null) {
    return `${where}za cenu po broju ljudi tokom dana unesite „tokom dana najviše“ veće od broja osoba za noćenje.`;
  }
  const groups = new Set<number>();
  for (const t of tiers) {
    if (!Number.isInteger(t.max_guests) || t.max_guests < 1 || t.max_guests >= limit) {
      return x.day_pricing
        ? `${where}cene po broju ljudi: broj mora biti između 1 i ${limit - 1} (cena za ${limit} je glavna cena).`
        : `${where}cene za manje grupe: broj osoba mora biti između 1 i ${limit - 1} (cena za ${limit} je cena cele kuće).`;
    }
    if (groups.has(t.max_guests)) return `${where}cena za do ${t.max_guests} osoba je uneta dva puta.`;
    groups.add(t.max_guests);
    if (![t.weekday_price, t.weekend_price].every((p) => Number.isFinite(p) && p >= 0)) {
      return `${where}cene za grupe: unesite iznose u evrima.`;
    }
  }
  return null;
}

/** Party price levels: whole numbers of people within the party limit, no level twice, prices in euros */
function partyPricesProblem(prices: PartyPriceInput[], limit: number, where: string): string | null {
  const seen = new Set<number>();
  for (const p of prices) {
    if (!Number.isInteger(p.max_guests) || p.max_guests < 1 || p.max_guests > limit) {
      return `${where}cena žurke: broj osoba mora biti između 1 i ${limit}.`;
    }
    if (seen.has(p.max_guests)) return `${where}cena žurke za do ${p.max_guests} osoba je uneta dva puta.`;
    seen.add(p.max_guests);
    if (![p.weekday_price, p.weekend_price].every((x) => Number.isFinite(x) && x >= 0)) {
      return `${where}cena žurke: unesite iznose u evrima (radnim danima i vikendom).`;
    }
  }
  return null;
}

/**
 * Per person: the fewest people charged must be a whole number from 1 up to the most people the
 * place takes (`limit`), or empty
 */
function minGuestsProblem(min: number | null | undefined, limit: number, where: string): string | null {
  if (min == null) return null;
  if (!Number.isInteger(min) || min < 1 || (limit > 0 && min > limit)) {
    return `${where}„najmanje osoba“ mora biti ceo broj od 1 do ${limit || '…'}, ili ostavite prazno.`;
  }
  return null;
}

/** Lowest price for the fewest people a place takes (per person: price × minimum people) */
const lowestFor = (price: number, x: { per_person?: boolean; min_guests?: number | null }) =>
  x.per_person ? price * Math.max(1, x.min_guests ?? 1) : price;

function validateUnits(units: UnitInput[]): string | null {
  const names = new Set<string>();
  for (const [i, u] of units.entries()) {
    const where = `Jedinica ${i + 1}${u.name.trim() ? ` („${u.name.trim()}“)` : ''}: `;
    if (u.name.trim().length < 1 || u.name.trim().length > 80) return `${where}unesite naziv.`;
    const key = u.name.trim().toLowerCase();
    if (names.has(key)) return `${where}dve jedinice ne mogu imati isti naziv.`;
    names.add(key);
    if (u.party_only) {
      if (!Number.isInteger(u.day_capacity) || (u.day_capacity as number) < 1) {
        return `${where}unesite koliko najviše osoba može biti na žurci.`;
      }
      if (u.per_person) {
        // One price per person instead of price levels
        if (![u.weekday_price, u.weekend_price].every((p) => Number.isFinite(p) && p >= 0)) {
          return `${where}unesite cenu po osobi u evrima (radnim danima i vikendom).`;
        }
        const minProblem = minGuestsProblem(u.min_guests, u.day_capacity as number, where);
        if (minProblem) return minProblem;
        continue;
      }
      const problem = partyPricesProblem(u.party_prices, u.day_capacity as number, where);
      if (problem) return problem;
      continue; // no beds, nightly prices or check-in times to check
    }
    if (!Number.isInteger(u.capacity) || u.capacity < 1) return `${where}broj osoba za noćenje mora biti ceo broj, najmanje 1.`;
    if (u.day_capacity !== null && (!Number.isInteger(u.day_capacity) || u.day_capacity < u.capacity)) {
      return `${where}„tokom dana najviše“ mora biti bar koliko i broj osoba za noćenje, ili ostavite prazno.`;
    }
    if (![u.weekday_price, u.weekend_price].every((p) => Number.isFinite(p) && p >= 0)) return `${where}unesite cene u evrima.`;
    for (const t of [u.check_in_time, u.check_out_time]) if (!/^\d{2}:\d{2}$/.test(t)) return `${where}vreme upišite kao 15:00.`;
    if (u.per_person) {
      // No group prices; only the day limit (when priced by day) and the minimum to check
      if (u.day_pricing && groupPriceLimit(u) === null) {
        return `${where}za cenu po broju ljudi tokom dana unesite „tokom dana najviše“ veće od broja osoba za noćenje.`;
      }
      const minProblem = minGuestsProblem(u.min_guests, groupPriceLimit(u) ?? u.capacity, where);
      if (minProblem) return minProblem;
      continue;
    }
    const groupsProblem = groupPricesProblem(u.price_tiers ?? [], u, where);
    if (groupsProblem) return groupsProblem;
  }
  // Only party-only spaces = an event venue (no beds); allowed since migration 0013
  return null;
}

/**
 * A listing with units: its own capacity, prices and rules (used on cards and in search)
 * follow from the units, so admins only enter them once, per unit.
 */
function withUnitTotals(h: HouseInput): HouseInput {
  // Clean each unit for its type: party-only spaces have no beds or nightly prices,
  // places with beds have no party prices
  // Per person: no group prices or party levels; otherwise no minimum number of people
  const perPerson = <T extends { per_person?: boolean; min_guests?: number | null }>(x: T) =>
    x.per_person === true ? { per_person: true, min_guests: x.min_guests ?? null } : { per_person: false, min_guests: null };
  const units = h.units.map((u) =>
    u.party_only
      ? u.per_person
        ? { ...u, ...perPerson(u), capacity: 0, party_prices: [], price_tiers: [], parties_allowed: true, day_pricing: false }
        : { ...u, ...perPerson(u), capacity: 0, weekday_price: 0, weekend_price: 0, price_tiers: [], parties_allowed: true, day_pricing: false }
      : { ...u, ...perPerson(u), party_prices: [], price_tiers: u.per_person ? [] : u.price_tiers, day_pricing: u.day_pricing === true }
  );
  const beds = units.filter((u) => !u.party_only);
  if (units.length === 0) {
    return {
      ...h,
      ...perPerson(h),
      units,
      party_prices: [],
      price_tiers: h.per_person ? [] : h.price_tiers,
      day_pricing: h.day_pricing === true,
    };
  }
  if (beds.length === 0) {
    // Event venue: nobody sleeps there. "Prices" are the lowest party prices (for sorting),
    // the daytime limit is the biggest party space.
    const weekday = units.flatMap((u) => (u.per_person ? [lowestFor(u.weekday_price, u)] : u.party_prices.map((p) => p.weekday_price)));
    const weekend = units.flatMap((u) => (u.per_person ? [lowestFor(u.weekend_price, u)] : u.party_prices.map((p) => p.weekend_price)));
    return {
      ...h,
      units,
      per_person: false,
      min_guests: null,
      capacity: 0,
      day_capacity: Math.max(...units.map((u) => u.day_capacity ?? 0)),
      weekday_price: weekday.length ? Math.min(...weekday) : 0,
      weekend_price: weekend.length ? Math.min(...weekend) : 0,
      parties_allowed: true,
      pets_allowed: units.some((u) => u.pets_allowed),
      smoking_allowed: units.some((u) => u.smoking_allowed),
      min_nights: 1,
      price_tiers: [],
      party_prices: [],
      day_pricing: false,
    };
  }
  const capacity = beds.reduce((sum, u) => sum + u.capacity, 0);
  // The most people allowed at once anywhere on the property (shown as "Druženje: do …")
  const biggest = Math.max(...units.map((u) => u.day_capacity ?? u.capacity));
  return {
    ...h,
    units,
    capacity,
    day_capacity: biggest > capacity ? biggest : null,
    weekday_price: Math.min(...beds.flatMap((u) => [lowestFor(u.weekday_price, u), ...(u.price_tiers ?? []).map((t) => t.weekday_price)])),
    weekend_price: Math.min(...beds.map((u) => lowestFor(u.weekend_price, u))),
    // Per person is set per unit
    per_person: false,
    min_guests: null,
    parties_allowed: units.some((u) => u.parties_allowed),
    pets_allowed: units.some((u) => u.pets_allowed),
    smoking_allowed: units.some((u) => u.smoking_allowed),
    check_in_time: beds[0].check_in_time,
    check_out_time: beds[0].check_out_time,
    price_tiers: [],
    party_prices: [],
    // Day pricing is set per unit
    day_pricing: false,
  };
}

function validateHouse(h: HouseInput): ActionResult<never> | null {
  const unitsProblem = validateUnits(h.units);
  if (unitsProblem) return fail(unitsProblem, 'units');
  if (h.name.trim().length < 2) return fail('Unesite naziv kuće.', 'name');
  if (!SLUG_PATTERN.test(h.slug)) return fail('Adresa (slug) sme da sadrži samo mala slova, brojeve i crtice.', 'slug');
  if (!h.destination_id) return fail('Izaberite destinaciju.', 'destination_id');
  // An event venue (only party-only units) has nobody sleeping over
  const venue = h.units.length > 0 && h.units.every((u) => u.party_only);
  // A hidden house (draft) may still have 0 people; publishing checks it below
  const ints: [keyof HouseInput, number, string, boolean][] = [
    ['capacity', venue || !h.is_published ? 0 : 1, 'Broj osoba za noćenje', true],
    ['day_capacity', 1, 'Broj osoba za žurku/druženje', false],
    ['bedrooms', 0, 'Broj spavaćih soba', false],
    ['bathrooms', 0, 'Broj kupatila', false],
    ['min_nights', 1, 'Minimalan broj noći', true],
  ];
  for (const [field, min, label, required] of ints) {
    const v = h[field] as number | null;
    if (v === null && !required) continue;
    if (!Number.isInteger(v) || (v as number) < min) return fail(`${label} mora biti ceo broj, najmanje ${min}.`, field);
  }
  if (h.day_capacity !== null && h.day_capacity < h.capacity) {
    return fail('Za žurku/druženje unesite broj veći od broja osoba za noćenje, ili ostavite prazno.', 'day_capacity');
  }
  const prices: [keyof HouseInput, string][] = [
    ['weekday_price', 'Cena radnim danima'],
    ['weekend_price', 'Cena vikendom'],
  ];
  for (const [field, label] of prices) {
    const v = h[field] as number;
    if (!Number.isFinite(v) || v < 0) return fail(`${label}: unesite iznos u evrima.`, field);
  }
  if (h.units.length === 0) {
    if (h.day_pricing && groupPriceLimit(h) === null) {
      return fail('Za cenu po broju ljudi tokom dana unesite „Tokom dana najviše“ veće od broja osoba za noćenje.', 'day_capacity');
    }
    if (h.per_person) {
      const minProblem = minGuestsProblem(h.min_guests, groupPriceLimit(h) ?? h.capacity, '');
      if (minProblem) return fail(minProblem.charAt(0).toUpperCase() + minProblem.slice(1), 'min_guests');
    } else {
      const tiersProblem = groupPricesProblem(h.price_tiers, h, '');
      if (tiersProblem) return fail(tiersProblem.charAt(0).toUpperCase() + tiersProblem.slice(1), 'price_tiers');
    }
  }
  if ((h.rules_sr ?? '').trim().length > 4000) return fail('Pravila na srpskom su predugačka (najviše 4000 znakova).', 'rules_sr');
  if ((h.rules_en ?? '').trim().length > 4000) return fail('Pravila na engleskom su predugačka (najviše 4000 znakova).', 'rules_en');
  if ((h.nearby_sr ?? '').trim().length > 1000) return fail('Udaljenosti na srpskom su predugačke (najviše 1000 znakova).', 'nearby_sr');
  if ((h.nearby_en ?? '').trim().length > 1000) return fail('Udaljenosti na engleskom su predugačke (najviše 1000 znakova).', 'nearby_en');
  for (const field of ['check_in_time', 'check_out_time'] as const) {
    if (!/^\d{2}:\d{2}$/.test(h[field])) return fail('Vreme upišite kao 15:00.', field);
  }
  const phoneDigits = h.owner_phone.replace(/\D/g, '').length;
  if (h.owner_phone.trim().length > 40 || (phoneDigits > 0 && phoneDigits < 6)) {
    return fail('Telefon vlasnika nije ispravan.', 'owner_phone');
  }
  if ((h.lat === null) !== (h.lng === null)) return fail('Unesite obe koordinate ili nijednu.', 'lat');
  if (h.lat !== null && h.lng !== null) {
    if (!Number.isFinite(h.lat) || Math.abs(h.lat) > 90 || !Number.isFinite(h.lng) || Math.abs(h.lng) > 180) {
      return fail('Koordinate nisu ispravne.', 'lat');
    }
  }
  if (h.verified_at !== null) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(h.verified_at)) return fail('Datum provere nije ispravan.', 'verified_at');
    // One day of slack: the server runs on UTC, Serbia is 1–2 hours ahead
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    if (h.verified_at > tomorrow) return fail('Datum provere ne može biti u budućnosti.', 'verified_at');
  }
  if (h.is_published) {
    const missing = publishMissing({ ...h, units: h.units.length, photos: h.photos.length });
    if (missing.length) {
      return fail(`${publishMissingSentence(missing)} Dopunite, ili sačuvajte kuću kao skrivenu (nacrt).`, missing[0].field as keyof HouseInput);
    }
  }
  return null;
}

/** A hidden house (draft) may leave numbers empty: they are saved as 0 (1 night) until filled in */
function withDraftDefaults(h: HouseInput): HouseInput {
  if (h.is_published) return h;
  const or = (v: number, fallback: number) => (Number.isFinite(v) ? v : fallback);
  return {
    ...h,
    capacity: or(h.capacity, 0),
    weekday_price: or(h.weekday_price, 0),
    weekend_price: or(h.weekend_price, 0),
    min_nights: or(h.min_nights, 1),
  };
}

export async function saveHouse(raw: HouseInput): Promise<ActionResult<{ id: string }>> {
  await requireAdmin();
  const input = withUnitTotals(withDraftDefaults({ ...raw, units: raw.units ?? [], party_prices: raw.party_prices ?? [] }));
  const invalid = validateHouse(input) ?? validateSpecialPrices(input);
  if (invalid) return invalid;

  const supabase = await createAdminClient();
  // Per-person prices need migration 0046: without it they would be saved as whole-house prices
  if (input.per_person || input.units.some((u) => u.per_person)) {
    const check = await supabase.from('house_units').select('per_person').limit(1);
    if (check.error) {
      return fail('Cena po osobi još ne radi: prvo pokrenite migraciju 0046 u Supabase-u. Kuća nije sačuvana.', 'weekday_price');
    }
  }
  const { data, error } = await supabase.rpc('admin_save_house', {
    payload: {
      ...input,
      id: input.id ?? '',
      name: input.name.trim(),
      description_sr: input.description_sr.trim(),
      description_en: input.description_en.trim(),
      rules_sr: (input.rules_sr ?? '').trim(),
      rules_en: (input.rules_en ?? '').trim(),
      nearby_sr: (input.nearby_sr ?? '').trim(),
      nearby_en: (input.nearby_en ?? '').trim(),
      address: input.address.trim(),
      featured_rank: input.featured_rank ?? '',
      verified_at: input.verified_at ?? '',
      day_pricing: input.day_pricing === true,
      per_person: input.per_person === true,
      min_guests: input.min_guests ?? '',
      // Houses rented as one have no party price (only the daytime limit)
      party_prices: [],
      units: input.units.map((u) => ({
        ...u,
        id: u.id ?? '',
        name: u.name.trim(),
        day_capacity: u.day_capacity ?? '',
        day_pricing: u.day_pricing === true,
        per_person: u.per_person === true,
        min_guests: u.min_guests ?? '',
        party_prices: u.party_only ? u.party_prices : [],
        price_tiers: u.price_tiers ?? [],
        party_only: u.party_only === true,
      })),
    },
  });

  if (error) {
    if (error.code === '23505') return fail('Već postoji kuća sa ovom adresom (slug). Promenite je.', 'slug');
    console.error('admin_save_house failed:', error);
    return fail(`Čuvanje nije uspelo: ${error.message}`);
  }

  // Saved apart from admin_save_house, so the save keeps working before migration 0078
  const oneOffer = await supabase.from('houses').update({ one_offer: input.one_offer === true }).eq('id', data as string);
  if (oneOffer.error && input.one_offer) {
    console.error('one_offer save failed:', oneOffer.error);
    return fail('Kuća je sačuvana, ali „bira se samo jedna ponuda“ još ne radi: prvo pokrenite migraciju 0078 u Supabase-u.');
  }

  if (!input.id && input.application_id) await markApplicationVisited(supabase, input.application_id);
  const savedSpecials = await saveSpecialPrices(supabase, data as string, input.special_prices ?? []);
  refreshPublicSite();
  await refreshTravelTimes(supabase);
  if (!savedSpecials.ok) return savedSpecials;
  return { ok: true, data: { id: data as string } };
}

/** House made from an application: the application moves on to "U dogovoru" (only from "Nova"/"Poslata poruka / pozvan") */
async function markApplicationVisited(supabase: Awaited<ReturnType<typeof createAdminClient>>, id: string) {
  const { error } = await supabase.from('owner_applications').update({ status: 'visited' }).eq('id', id).in('status', ['new', 'contacted']);
  if (!error) await claimContact(supabase, 'owner_applications', id);
  revalidatePath('/admin', 'layout');
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Checks the holiday prices before anything is saved */
function validateSpecialPrices(h: HouseInput): ActionResult | null {
  const rows = h.special_prices ?? [];
  if (rows.length > 60) return fail('Previše posebnih cena (najviše 60).', 'special_prices');
  for (const s of rows) {
    const name = s.label.trim() || `${s.first_night} – ${s.last_night}`;
    if (!DATE.test(s.first_night) || !DATE.test(s.last_night)) return fail('Posebne cene: izaberite prvu i poslednju noć.', 'special_prices');
    if (s.last_night < s.first_night) return fail(`Posebne cene („${name}“): poslednja noć je pre prve.`, 'special_prices');
    if (s.label.trim().length > 60) return fail('Posebne cene: naziv je predugačak (najviše 60 znakova).', 'special_prices');
    if (!Number.isFinite(s.price) || s.price < 0) return fail(`Posebne cene („${name}“): unesite cenu u evrima.`, 'special_prices');
    if (s.min_nights !== null && (!Number.isInteger(s.min_nights) || s.min_nights < 1 || s.min_nights > 30)) {
      return fail(`Posebne cene („${name}“): najkraći boravak je od 1 do 30 noći.`, 'special_prices');
    }
    const units = h.units ?? [];
    const unit = s.unit_index === null ? undefined : units[s.unit_index];
    // Places with beds: a nightly price; party-only spaces: a party price for one of their sizes
    const fits = units.length === 0
      ? s.unit_index === null && s.max_guests === null
      : !!unit && (unit.party_only && !unit.per_person
        ? s.max_guests !== null && unit.party_prices.some((p) => p.max_guests === s.max_guests)
        : s.max_guests === null);
    if (!fits) {
      return fail(`Posebne cene („${name}“): proverite delove objekta.`, 'special_prices');
    }
  }
  return null;
}

/**
 * Replaces the house's holiday prices. Units are matched by their position, because new units
 * only get an id when the house is saved.
 */
async function saveSpecialPrices(
  supabase: Awaited<ReturnType<typeof createAdminClient>>,
  houseId: string,
  rows: SpecialPriceInput[]
): Promise<ActionResult> {
  const missingTable = (message: string) => /house_special_prices/.test(message);
  let unitIds: string[] = [];
  if (rows.some((r) => r.unit_index !== null)) {
    const { data } = await supabase.from('house_units').select('id').eq('house_id', houseId).order('sort_order');
    unitIds = (data ?? []).map((u: { id: string }) => u.id);
  }
  const removed = await supabase.from('house_special_prices').delete().eq('house_id', houseId);
  if (removed.error) {
    // Before migration 0016 there is nothing to save, unless prices were entered
    if (missingTable(removed.error.message) && rows.length === 0) return { ok: true };
    return fail(
      missingTable(removed.error.message)
        ? 'Kuća je sačuvana, ali posebne cene nisu: prvo pokrenite migraciju 0016 u Supabase-u.'
        : `Kuća je sačuvana, ali posebne cene nisu: ${removed.error.message}`,
      'special_prices'
    );
  }
  if (rows.length === 0) return { ok: true };
  const { error } = await supabase.from('house_special_prices').insert(
    rows.map((r) => ({
      house_id: houseId,
      unit_id: r.unit_index === null ? null : unitIds[r.unit_index],
      label: r.label.trim(),
      first_night: r.first_night,
      last_night: r.last_night,
      price: r.price,
      min_nights: r.min_nights,
      // Only sent when set, so prices for places with beds save before migration 0017 too
      ...(r.max_guests !== null ? { max_guests: r.max_guests } : {}),
    }))
  );
  if (error) {
    // Party prices need the max_guests column from migration 0017
    const message = /max_guests/.test(error.message) ? 'za cene žurki prvo pokrenite migraciju 0017 u Supabase-u.' : error.message;
    return fail(`Kuća je sačuvana, ali posebne cene nisu: ${message}`, 'special_prices');
  }
  return { ok: true };
}

export async function setHousePublished(id: string, published: boolean): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createAdminClient();
  if (published) {
    // The owner's phone is private: it lives in house_owner_contacts, not on houses
    const [{ data: house, error: houseError }, photos, units] = await Promise.all([
      supabase.from('houses')
        .select('capacity, weekday_price, weekend_price, description_sr, description_en, address, house_owner_contacts(phone)')
        .eq('id', id).maybeSingle(),
      supabase.from('house_photos').select('id', { count: 'exact', head: true }).eq('house_id', id),
      supabase.from('house_units').select('id', { count: 'exact', head: true }).eq('house_id', id),
    ]);
    if (!house) return fail(houseError ? `Kuća nije pronađena: ${houseError.message}` : 'Kuća nije pronađena.');
    type Contact = { phone: string | null };
    const { house_owner_contacts: contact, ...fields } = house as unknown as Omit<PublishCheckInput, 'owner_phone' | 'photos' | 'units'> & {
      house_owner_contacts: Contact | Contact[] | null;
    };
    const owner_phone = (Array.isArray(contact) ? contact[0]?.phone : contact?.phone) ?? '';
    const missing = publishMissing({ ...fields, owner_phone, photos: photos.count ?? 0, units: units.count ?? 0 });
    if (missing.length) return fail(`${publishMissingSentence(missing)} Otvorite kuću i dopunite.`);
  }
  const { error } = await supabase.from('houses').update({ is_published: published }).eq('id', id);
  if (error) return fail(error.message);
  await refreshTravelTimes(supabase); // destination centres follow the published houses
  refreshPublicSite();
  revalidatePath('/admin/kuce');
  return { ok: true };
}

export async function deleteHouse(id: string): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createAdminClient();

  // Remove uploaded photos from storage too (local /images/… files are left alone)
  const { data: photos } = await supabase.from('house_photos').select('url').eq('house_id', id);
  const marker = '/storage/v1/object/public/house-photos/';
  const paths = (photos ?? [])
    .map((p) => (p.url.includes(marker) ? p.url.split(marker)[1] : null))
    .filter((p): p is string => Boolean(p));

  const { error } = await supabase.from('houses').delete().eq('id', id);
  if (error) return fail(error.message);
  if (paths.length) {
    // The house is already gone, so don't fail the action; just make leftovers visible in the logs
    const { data: removed, error: storageError } = await supabase.storage.from('house-photos').remove(paths);
    if (storageError || (removed?.length ?? 0) < paths.length) {
      console.error(
        `Deleted house ${id}, but only ${removed?.length ?? 0} of ${paths.length} photo files were removed from Storage.`,
        storageError?.message ?? ''
      );
    }
  }

  await refreshTravelTimes(supabase);
  refreshPublicSite();
  revalidatePath('/admin/kuce');
  return { ok: true };
}

export async function setApplicationStatus(
  id: string,
  status: 'new' | 'contacted' | 'visited' | 'published' | 'rejected'
): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createAdminClient();
  const { error } = await supabase.from('owner_applications').update({ status }).eq('id', id);
  if (error) return fail(error.message);
  if (status !== 'new') await claimContact(supabase, 'owner_applications', id);
  revalidatePath('/admin', 'layout');
  return { ok: true };
}

export async function deleteApplication(id: string): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createAdminClient();
  const { error } = await supabase.from('owner_applications').delete().eq('id', id);
  if (error) return fail(error.message);
  revalidatePath('/admin', 'layout');
  return { ok: true };
}

// ───────────── Maps ─────────────

const GOOGLE_HOSTS = /^(maps\.app\.goo\.gl|goo\.gl|(www\.|maps\.)?google\.[a-z.]+|consent\.google\.[a-z.]+)$/i;

/**
 * Gets coordinates from a Google Maps link, including short links from the phone app
 * (maps.app.goo.gl/…), which only reveal coordinates after following their redirect.
 * Only Google addresses are ever fetched.
 */
export async function resolveMapsLink(input: string): Promise<{ ok: true; data: LatLng } | { ok: false; error: string }> {
  await requireAdmin();
  const direct = parseCoordinates(input);
  if (direct) return { ok: true, data: direct };

  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return { ok: false, error: 'To nije link sa Google mapa niti koordinate (npr. 43.72, 19.70).' };
  }

  for (let hop = 0; hop < 5; hop++) {
    if (url.protocol !== 'https:' || !GOOGLE_HOSTS.test(url.hostname)) {
      return { ok: false, error: 'Prihvataju se samo linkovi sa Google mapa.' };
    }
    // Google's cookie-consent page wraps the real link in ?continue=
    const wrapped = url.hostname.startsWith('consent.') ? url.searchParams.get('continue') : null;
    if (wrapped) {
      url = new URL(wrapped);
      continue;
    }
    const found = parseCoordinates(url.toString());
    if (found) return { ok: true, data: found };

    const response = await fetch(url, { redirect: 'manual', cache: 'no-store' }).catch(() => null);
    const next = response?.headers.get('location');
    if (!next) break;
    url = new URL(next, url);
  }
  return {
    ok: false,
    error: 'U ovom linku nema lokacije. Na Google mapama dodirnite tačno mesto kuće (da se pojavi pin), pa kopirajte link.',
  };
}

// ───────────── Destinations ─────────────

export type DestinationInput = {
  /** Empty for a new destination */
  id?: string;
  name: string;
  country: 'SR' | 'HR' | 'BA' | 'ME';
  image_url: string;
  sort_order: number;
  /** Guide page (migration 0032); optional so older callers keep working */
  tagline_sr?: string;
  tagline_en?: string;
  story_sr?: string;
  story_en?: string;
  lat?: number | null;
  lng?: number | null;
};

/** The column doesn't exist (migration not run yet) */
const isMissingColumn = (error: { code?: string }) => error.code === '42703' || error.code === 'PGRST204';

export async function saveDestination(input: DestinationInput): Promise<ActionResult<{ id: string }>> {
  await requireAdmin();
  const name = input.name.trim();
  if (name.length < 2 || name.length > 60) return { ok: false, error: 'Unesite naziv destinacije.' };
  if (!['SR', 'HR', 'BA', 'ME'].includes(input.country)) return { ok: false, error: 'Izaberite državu.' };
  if (!Number.isInteger(input.sort_order) || input.sort_order < 0) return { ok: false, error: 'Redosled mora biti ceo broj.' };

  const supabase = await createAdminClient();
  // New destinations without a picture get a neutral landscape until one is uploaded
  const image_url = input.image_url.trim() || '/images/hero.svg';

  const guide = {
    tagline_sr: (input.tagline_sr ?? '').trim(),
    tagline_en: (input.tagline_en ?? '').trim(),
    story_sr: (input.story_sr ?? '').trim(),
    story_en: (input.story_en ?? '').trim(),
    lat: input.lat ?? null,
    lng: input.lng ?? null,
  };
  if (guide.tagline_sr.length > 160 || guide.tagline_en.length > 160) return { ok: false, error: 'Kratak opis može imati najviše 160 znakova.' };
  if (guide.story_sr.length > 8000 || guide.story_en.length > 8000) return { ok: false, error: 'Priča može imati najviše 8000 znakova.' };
  const hasGuide = Boolean(guide.tagline_sr || guide.tagline_en || guide.story_sr || guide.story_en || guide.lat != null);
  const noGuideColumns = 'Ostalo je sačuvano, ali priča i centar nisu: pokrenite migraciju 0032_places.sql u Supabase-u.';

  if (input.id) {
    let { error } = await supabase
      .from('destinations')
      .update({ name, country: input.country, image_url, sort_order: input.sort_order, ...guide })
      .eq('id', input.id);
    if (error && isMissingColumn(error)) {
      ({ error } = await supabase
        .from('destinations')
        .update({ name, country: input.country, image_url, sort_order: input.sort_order })
        .eq('id', input.id));
      if (!error && hasGuide) {
        refreshPublicSite();
        return { ok: false, error: noGuideColumns };
      }
    }
    if (error) return { ok: false, error: `Čuvanje nije uspelo: ${error.message}` };
    await refreshTravelTimes(supabase);
    refreshPublicSite();
    revalidatePath('/admin', 'layout');
    return { ok: true, data: { id: input.id } };
  }

  // The id doubles as the URL name (?destination=…), so it's fixed once created
  const id = slugify(name);
  if (!id) return { ok: false, error: 'Naziv mora sadržati bar jedno slovo.' };
  const basic = { id, slug: id, name, country: input.country, image_url, sort_order: input.sort_order };
  let { error } = await supabase.from('destinations').insert({ ...basic, ...guide });
  if (error && isMissingColumn(error)) {
    ({ error } = await supabase.from('destinations').insert(basic));
    if (!error && hasGuide) {
      refreshPublicSite();
      revalidatePath('/admin', 'layout');
      return { ok: false, error: noGuideColumns };
    }
  }
  if (error) {
    if (error.code === '23505') return { ok: false, error: `Destinacija „${name}“ već postoji.` };
    return { ok: false, error: `Čuvanje nije uspelo: ${error.message}` };
  }
  await refreshTravelTimes(supabase);
  refreshPublicSite();
  revalidatePath('/admin', 'layout');
  return { ok: true, data: { id } };
}

export async function deleteDestination(id: string): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createAdminClient();
  const { count } = await supabase
    .from('houses')
    .select('id', { count: 'exact', head: true })
    .eq('destination_id', id);
  if (count) {
    return { ok: false, error: `Na ovoj destinaciji ima kuća (${count}). Prvo ih premestite na drugu destinaciju ili obrišite.` };
  }
  const { error } = await supabase.from('destinations').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  refreshPublicSite();
  revalidatePath('/admin', 'layout');
  return { ok: true };
}

// ───────────── Places (guide: viewpoints, rivers, trails…, migration 0032) ─────────────

export type PlaceInput = {
  /** Empty for a new place */
  id?: string;
  name_sr: string;
  name_en: string;
  kind: string;
  importance: number;
  lat: number | null;
  lng: number | null;
  description_sr: string;
  description_en: string;
  destination_id: string;
  image_url: string;
  image_credit: string;
  link_url: string;
  is_published: boolean;
  /** Trails: the path (from OpenStreetMap or a GPX file); null = none */
  route: RouteLines | null;
  route_source: string;
};

const MISSING_PLACES_TABLE = 'Tabela „Mesta“ još ne postoji. Pokrenite migraciju 0032_places.sql u Supabase-u.';

export async function savePlace(input: PlaceInput): Promise<ActionResult<{ id: string }>> {
  await requireAdmin();
  const name_sr = input.name_sr.trim();
  if (name_sr.length < 2 || name_sr.length > 80) return { ok: false, error: 'Unesite naziv mesta (2–80 slova).' };
  if (input.name_en.trim().length > 80) return { ok: false, error: 'Engleski naziv je predugačak.' };
  if (!(PLACE_KINDS as readonly string[]).includes(input.kind)) return { ok: false, error: 'Izaberite vrstu mesta.' };
  if (![1, 2, 3].includes(input.importance)) return { ok: false, error: 'Izaberite važnost.' };
  if (input.lat == null || input.lng == null || !Number.isFinite(input.lat) || !Number.isFinite(input.lng)) {
    return { ok: false, error: 'Dodajte lokaciju (link sa Google mapa ili koordinate).' };
  }
  if (input.description_sr.length > 6000 || input.description_en.length > 6000) {
    return { ok: false, error: 'Opis može imati najviše 6000 znakova.' };
  }
  const link_url = input.link_url.trim();
  if (link_url && !/^https:\/\/\S+$/.test(link_url)) return { ok: false, error: 'Link mora počinjati sa https://' };
  const image_url = input.image_url.trim() || null;
  const image_credit = input.image_credit.trim();
  if (image_url && !image_credit) return { ok: false, error: 'Upišite autora i licencu slike (npr. „Foto: Ime Prezime, Unsplash“).' };
  // A path only for trails; checked and trimmed so a bad file can't bloat the page
  const route =
    input.kind === 'trail' && Array.isArray(input.route) && input.route.length > 0
      ? simplifyRoute(
          input.route
            .filter((line) => Array.isArray(line))
            .map((line) => line.filter((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)).map((p) => [p[0], p[1]] as [number, number]))
            .filter((line) => line.length > 1),
        )
      : null;

  const row = {
    name_sr,
    name_en: input.name_en.trim(),
    kind: input.kind,
    importance: input.importance,
    lat: input.lat,
    lng: input.lng,
    description_sr: input.description_sr.trim(),
    description_en: input.description_en.trim(),
    destination_id: input.destination_id || null,
    image_url,
    image_credit: image_credit.slice(0, 200),
    link_url,
    is_published: input.is_published,
    route,
    route_km: route ? routeLengthKm(route) : null,
    route_source: route ? input.route_source.slice(0, 40) : '',
    updated_at: new Date().toISOString(),
  };
  const supabase = await createAdminClient();
  const failed = (error: { code?: string; message: string }): ActionResult<never> =>
    error.code === '42P01' || error.code === 'PGRST205'
      ? { ok: false, error: MISSING_PLACES_TABLE }
      : { ok: false, error: `Čuvanje nije uspelo: ${error.message}` };

  if (input.id) {
    const { error } = await supabase.from('places').update(row).eq('id', input.id);
    if (error) return failed(error);
    await refreshTravelTimes(supabase);
    refreshPublicSite();
    revalidatePath('/admin/mesta');
    return { ok: true, data: { id: input.id } };
  }

  // The slug is the future page address (/mesta/…), fixed once created; a number is added for twins
  const base = slugify(name_sr) || 'mesto';
  for (let n = 1; n <= 20; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const { data, error } = await supabase.from('places').insert({ ...row, slug }).select('id').single();
    if (!error) {
      await refreshTravelTimes(supabase);
      refreshPublicSite();
      revalidatePath('/admin/mesta');
      return { ok: true, data: { id: (data as { id: string }).id } };
    }
    if (error.code !== '23505') return failed(error);
  }
  return { ok: false, error: 'Već postoji previše mesta sa ovim nazivom.' };
}

/**
 * The path of a marked trail from OpenStreetMap (a hiking route "relation"): paste its link,
 * e.g. https://www.openstreetmap.org/relation/1234567 (find it on waymarkedtrails.org).
 */
export async function loadOsmRoute(input: string): Promise<ActionResult<{ lines: RouteLines; km: number; source: string }>> {
  await requireAdmin();
  const id = osmRelationId(input);
  if (!id) return { ok: false, error: 'Zalepite link staze sa OpenStreetMap-a (…openstreetmap.org/relation/broj) ili samo broj.' };
  const response = await fetch(`https://api.openstreetmap.org/api/0.6/relation/${id}/full.json`, {
    headers: { 'User-Agent': 'Vikendly-admin/1.0', Accept: 'application/json' },
    cache: 'no-store',
  }).catch(() => null);
  if (!response) return { ok: false, error: 'OpenStreetMap se ne javlja. Pokušajte malo kasnije.' };
  if (response.status === 404 || response.status === 410) return { ok: false, error: `Na OpenStreetMap-u nema staze broj ${id}.` };
  if (!response.ok) return { ok: false, error: `OpenStreetMap je vratio grešku ${response.status}. Pokušajte kasnije.` };
  const lines = simplifyRoute(osmRelationToLines(await response.json(), id));
  if (lines.length === 0) return { ok: false, error: 'U ovoj vezi nema linija staze. Proverite da li je to „route“ (staza), a ne tačka ili oblast.' };
  return { ok: true, data: { lines, km: routeLengthKm(lines), source: `osm:${id}` } };
}

export async function deletePlace(id: string): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createAdminClient();
  const { error } = await supabase.from('places').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  await refreshTravelTimes(supabase);
  refreshPublicSite();
  revalidatePath('/admin/mesta');
  return { ok: true };
}

export type BookingStatus = 'new' | 'contacted' | 'confirmed' | 'declined';

export async function setBookingStatus(id: string, status: BookingStatus): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createAdminClient();
  const { error } = await supabase.from('booking_requests').update({ status }).eq('id', id);
  if (error) return fail(error.message);
  if (status !== 'new') await claimContact(supabase, 'booking_requests', id);
  revalidatePath('/admin', 'layout'); // also updates the "new requests" count in the menu
  return { ok: true };
}

export async function deleteBookingRequest(id: string): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createAdminClient();
  const { error } = await supabase.from('booking_requests').delete().eq('id', id);
  if (error) return fail(error.message);
  revalidatePath('/admin', 'layout');
  return { ok: true };
}

export async function signOut() {
  const supabase = await createAdminClient();
  await supabase.auth.signOut();
  redirect('/admin/login');
}

// ───────────── Guest reviews (migration 0013) ─────────────

export type ReviewStatus = 'invited' | 'submitted' | 'approved' | 'hidden';

/**
 * Private review link for a confirmed booking. Returns the existing link if one was made
 * before, so the guest never gets two.
 */
export async function createReviewInvite(bookingId: string): Promise<ActionResult<{ token: string; status: ReviewStatus }>> {
  await requireAdmin();
  const supabase = await createAdminClient();
  const existing = await supabase.from('reviews').select('token, status').eq('booking_request_id', bookingId).maybeSingle();
  if (existing.error) {
    if (/reviews/.test(existing.error.message)) return fail('Ocene još nisu uključene: pokrenite migraciju 0013 u Supabase-u.');
    return fail(existing.error.message);
  }
  if (existing.data) return { ok: true, data: existing.data as { token: string; status: ReviewStatus } };

  const { data: booking, error } = await supabase
    .from('booking_requests')
    .select('id, house_id, name, locale, status')
    .eq('id', bookingId)
    .maybeSingle();
  if (error || !booking) return fail('Upit nije pronađen.');
  if (booking.status !== 'confirmed') return fail('Link za ocenu može samo za potvrđen boravak.');
  if (!booking.house_id) return fail('Kuća iz ovog upita je obrisana.');

  const { data, error: insertError } = await supabase
    .from('reviews')
    .insert({
      booking_request_id: booking.id,
      house_id: booking.house_id,
      // Only the first name is shown with the review; the guest can change it
      guest_name: String(booking.name).trim().split(/\s+/)[0].slice(0, 60) || null,
      locale: booking.locale === 'en' ? 'en' : 'sr',
    })
    .select('token, status')
    .single();
  if (insertError) return fail(insertError.message);
  revalidatePath('/admin', 'layout');
  return { ok: true, data: data as { token: string; status: ReviewStatus } };
}

/** Approve (show on the site) or hide a review */
export async function setReviewStatus(id: string, status: 'approved' | 'hidden'): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createAdminClient();
  const { error } = await supabase.from('reviews').update({ status }).eq('id', id).neq('status', 'invited');
  if (error) return fail(error.message);
  refreshPublicSite();
  revalidatePath('/admin', 'layout');
  return { ok: true };
}

export async function deleteReview(id: string): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createAdminClient();
  const { error } = await supabase.from('reviews').delete().eq('id', id);
  if (error) return fail(error.message);
  refreshPublicSite();
  revalidatePath('/admin', 'layout');
  return { ok: true };
}

/**
 * "Probna greška": fails on purpose so the team can check that error alerts reach Telegram
 * (instrumentation.ts → lib/error-alert.ts). Admins only. Alerts are sent only on the live
 * site, and the same error at most once every 30 minutes.
 */
export async function triggerTestError(): Promise<never> {
  await requireAdmin();
  throw new Error(`Probna greška iz admina (test obaveštenja) – ${new Date().toISOString()}`);
}

// ───────────── Holidays (migration 0016) ─────────────

export type HolidayInput = {
  /** Empty for a new holiday */
  id?: string;
  name_sr: string;
  name_en: string;
  text_sr: string;
  text_en: string;
  /** "yyyy-MM-dd": suggested arrival and departure */
  check_in: string;
  check_out: string;
  image_url: string;
  is_active: boolean;
  /** Houses confirmed free for these days */
  house_ids: string[];
};

export async function saveHoliday(input: HolidayInput): Promise<ActionResult<{ id: string }>> {
  await requireAdmin();
  const err = (error: string): ActionResult<never> => ({ ok: false, error });
  const name_sr = input.name_sr.trim();
  if (name_sr.length < 2 || name_sr.length > 80) return err('Unesite naziv na srpskom (npr. „Nova godina 2027“).');
  if (input.name_en.trim().length > 80) return err('Naziv na engleskom je predugačak.');
  if (input.text_sr.trim().length > 600 || input.text_en.trim().length > 600) return err('Tekst je predugačak (najviše 600 znakova).');
  if (!DATE.test(input.check_in) || !DATE.test(input.check_out)) return err('Izaberite datum dolaska i odlaska.');
  if (input.check_out <= input.check_in) return err('Datum odlaska mora biti posle datuma dolaska.');

  const supabase = await createAdminClient();
  const fields = {
    name_sr,
    name_en: input.name_en.trim(),
    text_sr: input.text_sr.trim(),
    text_en: input.text_en.trim(),
    check_in: input.check_in,
    check_out: input.check_out,
    image_url: input.image_url.trim() || null,
    is_active: input.is_active,
  };
  const missing = (message: string) =>
    /holidays|holiday_houses/.test(message) ? 'Prvo pokrenite migraciju 0016 u Supabase-u.' : message;

  let id = input.id;
  if (id) {
    const { error } = await supabase.from('holidays').update(fields).eq('id', id);
    if (error) return err(`Čuvanje nije uspelo: ${missing(error.message)}`);
  } else {
    // The address (/praznici/nova-godina-2027) comes from the name and stays fixed afterwards
    const slug = slugify(name_sr);
    if (!slug) return err('Naziv mora sadržati bar jedno slovo.');
    const { data, error } = await supabase.from('holidays').insert({ ...fields, slug }).select('id').single();
    if (error) {
      if (error.code === '23505') return err(`Praznik sa adresom „${slug}“ već postoji. Promenite naziv (npr. dodajte godinu).`);
      return err(`Čuvanje nije uspelo: ${missing(error.message)}`);
    }
    id = (data as { id: string }).id;
  }

  // Ticked houses: replace the list
  const removed = await supabase.from('holiday_houses').delete().eq('holiday_id', id);
  if (removed.error) return err(`Kuće nisu sačuvane: ${removed.error.message}`);
  const houseIds = [...new Set(input.house_ids)];
  if (houseIds.length) {
    const { error } = await supabase.from('holiday_houses').insert(houseIds.map((house_id) => ({ holiday_id: id, house_id })));
    if (error) return err(`Kuće nisu sačuvane: ${error.message}`);
  }
  refreshPublicSite();
  revalidatePath('/admin/praznici');
  return { ok: true, data: { id: id! } };
}

export async function deleteHoliday(id: string): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createAdminClient();
  const { error } = await supabase.from('holidays').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  refreshPublicSite();
  revalidatePath('/admin/praznici');
  return { ok: true };
}

export type HolidayAskInput = {
  holidayId: string;
  houseId: string;
  status: AskStatus;
  /** Only for "free": the owner's price per night (per person for per-person places); unit null = whole house */
  prices?: { unit_id: string | null; price: number }[];
  min_nights?: number | null;
  note?: string;
};

/**
 * Admin → Praznici → "Pitajte vlasnike": saves the owner's answer for one house.
 * - asked: only remembers that we sent the message (needs migration 0074)
 * - free:  enters the holiday price for exactly the holiday nights and ticks the house in the offer
 * - busy:  takes the house out of the offer
 * Holiday prices of other dates (e.g. a winter season price) are kept; for these nights the
 * shorter holiday range wins (`specialFor`).
 */
export async function answerHolidayAsk(input: HolidayAskInput): Promise<ActionResult> {
  await requireAdmin();
  const err = (error: string): ActionResult<never> => ({ ok: false, error });
  if (!['asked', 'free', 'busy'].includes(input.status)) return err('Nepoznat odgovor.');
  const note = (input.note ?? '').trim();
  if (note.length > 300) return err('Beleška je predugačka (najviše 300 znakova).');

  const supabase = await createAdminClient();
  const { data: holiday, error: hErr } = await supabase
    .from('holidays').select('id, name_sr, check_in, check_out').eq('id', input.holidayId).maybeSingle();
  if (hErr || !holiday) return err('Praznik nije pronađen.');
  const h = holiday as { id: string; name_sr: string; check_in: string; check_out: string };
  const nights = holidayNights(h.check_in, h.check_out);

  if (input.status === 'free') {
    const prices = (input.prices ?? []).filter((p) => p.price > 0);
    if (!prices.length) return err('Unesite cenu koju je vlasnik poslao (u evrima).');
    if (prices.some((p) => !Number.isFinite(p.price) || p.price > 100000)) return err('Proverite cenu.');
    const min = input.min_nights ?? null;
    if (min !== null && (!Number.isInteger(min) || min < 1 || min > 30)) return err('Najmanje noći: od 1 do 30.');

    const unitIds = prices.map((p) => p.unit_id).filter((id): id is string => id !== null);
    if (unitIds.length) {
      const { data: units } = await supabase.from('house_units').select('id').eq('house_id', input.houseId).in('id', unitIds);
      if ((units ?? []).length !== new Set(unitIds).size) return err('Proverite delove objekta (osvežite stranicu).');
    }
    // Replace this holiday's earlier prices for the house (only rows inside these nights)
    const removed = await supabase
      .from('house_special_prices')
      .delete()
      .eq('house_id', input.houseId)
      .is('max_guests', null)
      .gte('first_night', nights.first_night)
      .lte('last_night', nights.last_night);
    if (removed.error) return err(`Cena nije sačuvana: ${removed.error.message}`);
    const { error } = await supabase.from('house_special_prices').insert(
      prices.map((p) => ({
        house_id: input.houseId,
        unit_id: p.unit_id,
        label: h.name_sr.slice(0, 60),
        first_night: nights.first_night,
        last_night: nights.last_night,
        price: Math.round(p.price * 100) / 100,
        min_nights: min,
      }))
    );
    if (error) return err(`Cena nije sačuvana: ${error.message}`);
    const ticked = await supabase
      .from('holiday_houses')
      .upsert({ holiday_id: h.id, house_id: input.houseId }, { onConflict: 'holiday_id,house_id', ignoreDuplicates: true });
    if (ticked.error) return err(`Kuća nije dodata u ponudu: ${ticked.error.message}`);
  }

  if (input.status === 'busy') {
    const { error } = await supabase.from('holiday_houses').delete().eq('holiday_id', h.id).eq('house_id', input.houseId);
    if (error) return err(`Kuća nije skinuta iz ponude: ${error.message}`);
  }

  // Remember the answer (migration 0074); before it runs, "free" and "busy" still work
  const now = new Date().toISOString();
  const saved = await supabase.from('holiday_owner_answers').upsert(
    {
      holiday_id: h.id,
      house_id: input.houseId,
      status: input.status,
      note,
      updated_at: now,
      ...(input.status === 'asked' ? { asked_at: now } : {}),
    },
    { onConflict: 'holiday_id,house_id' }
  );
  if (saved.error && input.status === 'asked') {
    return err(/holiday_owner_answers/.test(saved.error.message)
      ? 'Da bi se pamtilo „pitan“, pokrenite migraciju 0074 u Supabase-u.'
      : saved.error.message);
  }

  if (input.status !== 'asked') refreshPublicSite();
  revalidatePath('/admin/praznici');
  revalidatePath(`/admin/praznici/${h.id}`);
  return { ok: true };
}

/**
 * "Pitajte vlasnike": undo a status clicked by mistake – the house goes back to "Nije pitan".
 * Forgets the answer and takes the house out of the offer; holiday prices already entered stay
 * (they may have been there before), the team can change them in the house.
 */
export async function resetHolidayAsk(holidayId: string, houseId: string): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createAdminClient();
  const offer = await supabase.from('holiday_houses').delete().eq('holiday_id', holidayId).eq('house_id', houseId);
  if (offer.error) return { ok: false, error: `Kuća nije skinuta iz ponude: ${offer.error.message}` };
  const answer = await supabase.from('holiday_owner_answers').delete().eq('holiday_id', holidayId).eq('house_id', houseId);
  if (answer.error && !/holiday_owner_answers/.test(answer.error.message)) return { ok: false, error: answer.error.message };
  refreshPublicSite();
  revalidatePath('/admin/praznici');
  revalidatePath(`/admin/praznici/${holidayId}`);
  return { ok: true };
}

// ───────────── "Pomoć za Barič" (migration 0065) ─────────────

export type AidPlaceInput = {
  /** Empty for a new place */
  id?: string;
  title: string;
  town: string;
  capacity: number;
  description_sr: string;
  description_en: string;
  image_url: string;
  host_name: string;
  host_phone: string;
  is_active: boolean;
  sort_order: number;
  /** Made from an offer in Sanduče: that application moves on to "U dogovoru" */
  application_id?: string;
};

const aidMissing = (message: string) => (/aid_/.test(message) ? 'Prvo pokrenite migraciju 0065 u Supabase-u.' : message);

export async function saveAidPlace(input: AidPlaceInput): Promise<ActionResult<{ id: string }>> {
  await requireAdmin();
  const err = (error: string): ActionResult<never> => ({ ok: false, error });
  const title = input.title.trim();
  if (title.length < 2 || title.length > 100) return err('Unesite naziv (npr. „Sprat kuće u Umci“).');
  if (input.town.trim().length > 100) return err('Mesto je predugačko.');
  const capacity = Math.floor(Number(input.capacity));
  if (!(capacity >= 1 && capacity <= 100)) return err('Broj osoba mora biti od 1 do 100.');
  if (input.description_sr.trim().length > 2000 || input.description_en.trim().length > 2000) return err('Opis je predugačak (najviše 2000 znakova).');
  if (input.host_name.trim().length > 120 || input.host_phone.trim().length > 40) return err('Ime ili telefon domaćina je predugačak.');

  const fields = {
    title,
    town: input.town.trim(),
    capacity,
    description_sr: input.description_sr.trim(),
    description_en: input.description_en.trim(),
    image_url: input.image_url.trim() || null,
    host_name: input.host_name.trim(),
    host_phone: input.host_phone.trim(),
    is_active: input.is_active,
    sort_order: Math.floor(Number(input.sort_order)) || 0,
  };
  const supabase = await createAdminClient();
  let id = input.id;
  if (id) {
    const { error } = await supabase.from('aid_places').update(fields).eq('id', id);
    if (error) return err(`Čuvanje nije uspelo: ${aidMissing(error.message)}`);
  } else {
    const { data, error } = await supabase.from('aid_places').insert(fields).select('id').single();
    if (error) return err(`Čuvanje nije uspelo: ${aidMissing(error.message)}`);
    id = (data as { id: string }).id;
    if (input.application_id) {
      await supabase.from('owner_applications').update({ status: 'visited' }).eq('id', input.application_id).eq('status', 'new');
    }
  }
  refreshPublicSite();
  revalidatePath('/admin', 'layout');
  return { ok: true, data: { id: id! } };
}

export async function deleteAidPlace(id: string): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createAdminClient();
  const { error } = await supabase.from('aid_places').delete().eq('id', id);
  if (error) return { ok: false, error: aidMissing(error.message) };
  refreshPublicSite();
  revalidatePath('/admin/pomoc');
  return { ok: true };
}

const aidPublicMissing = (message: string) =>
  /area|public|column/i.test(message) ? 'Prvo pokrenite migraciju 0068 u Supabase-u.' : aidMissing(message);

export type AidRequestInput = {
  name: string;
  phone: string;
  people: number;
  area: string;
  message: string;
  is_public: boolean;
  public_name: string;
  public_text: string;
};

/** A request the team took by phone (needs migration 0068) */
export async function addAidRequest(input: AidRequestInput): Promise<ActionResult> {
  await requireAdmin();
  const name = input.name.trim();
  const phone = input.phone.trim();
  const people = Math.floor(Number(input.people));
  if (name.length < 2 || name.length > 120) return { ok: false, error: 'Unesite ime.' };
  if (phone.replace(/\D/g, '').length < 6 || phone.length > 40) return { ok: false, error: 'Unesite telefon.' };
  if (!(people >= 1 && people <= 50)) return { ok: false, error: 'Broj osoba mora biti od 1 do 50.' };
  if (input.area.trim().length > 200 || input.message.trim().length > 2000) return { ok: false, error: 'Tekst je predugačak.' };
  if (input.public_name.trim().length > 60 || input.public_text.trim().length > 600) return { ok: false, error: 'Tekst za sajt je predugačak (ime do 60, opis do 600 znakova).' };
  const supabase = await createAdminClient();
  const { error } = await supabase.from('aid_requests').insert({
    name, phone, people,
    area: input.area.trim(),
    message: input.message.trim() || null,
    status: 'contacted',
    note: 'Upit primljen telefonom.',
    is_public: input.is_public,
    wants_public: input.is_public,
    public_name: input.public_name.trim(),
    public_text: input.public_text.trim(),
  });
  if (error) return { ok: false, error: `Čuvanje nije uspelo: ${aidPublicMissing(error.message)}` };
  if (input.is_public) refreshPublicSite();
  revalidatePath('/admin', 'layout');
  return { ok: true };
}

/** Show a request on /pomoc-baric (first name, area, short text – never phone or surname) */
export async function setAidRequestPublic(
  id: string,
  change: { is_public: boolean; public_name: string; public_text: string; area: string }
): Promise<ActionResult> {
  await requireAdmin();
  if (change.public_name.trim().length > 60 || change.public_text.trim().length > 600 || change.area.trim().length > 200)
    return { ok: false, error: 'Tekst za sajt je predugačak (ime do 60, mesto do 200, opis do 600 znakova).' };
  const supabase = await createAdminClient();
  const { error } = await supabase
    .from('aid_requests')
    .update({ is_public: change.is_public, public_name: change.public_name.trim(), public_text: change.public_text.trim(), area: change.area.trim() })
    .eq('id', id);
  if (error) return { ok: false, error: aidPublicMissing(error.message) };
  refreshPublicSite();
  revalidatePath('/admin', 'layout');
  return { ok: true };
}

export async function updateAidRequest(
  id: string,
  change: { status?: 'new' | 'contacted' | 'placed' | 'closed'; note?: string }
): Promise<ActionResult> {
  await requireAdmin();
  const fields: Record<string, string> = {};
  if (change.status) {
    if (!['new', 'contacted', 'placed', 'closed'].includes(change.status)) return { ok: false, error: 'Nepoznat status.' };
    fields.status = change.status;
  }
  if (typeof change.note === 'string') {
    if (change.note.length > 2000) return { ok: false, error: 'Beleška je predugačka.' };
    fields.note = change.note.trim();
  }
  const supabase = await createAdminClient();
  const { error } = await supabase.from('aid_requests').update(fields).eq('id', id);
  if (error) return { ok: false, error: aidMissing(error.message) };
  // A public request that got a place leaves the site
  if (fields.status) refreshPublicSite();
  revalidatePath('/admin', 'layout');
  return { ok: true };
}

export async function deleteAidRequest(id: string): Promise<ActionResult> {
  await requireAdmin();
  const supabase = await createAdminClient();
  const { error } = await supabase.from('aid_requests').delete().eq('id', id);
  if (error) return { ok: false, error: aidMissing(error.message) };
  refreshPublicSite();
  revalidatePath('/admin', 'layout');
  return { ok: true };
}
