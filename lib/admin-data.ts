import 'server-only';
import { createAdminClient } from '@/lib/supabase/server';
import { houseHealth, type HouseHealth } from '@/lib/admin-health';
import { PLACE_COLUMNS, toPlace } from '@/lib/data';
import type { Place } from '@/lib/places';
import type { RouteLines } from '@/lib/routes';
import { holidayNights, type AskStatus } from '@/lib/holiday-ask';

/**
 * Reads for the admin panel. Uses the admin's own session, so it also sees
 * unpublished houses and owner applications (allowed by the rules in 0002_admin.sql).
 */

export type AdminHouseListItem = {
  id: string;
  slug: string;
  name: string;
  destination_id: string;
  capacity: number;
  day_capacity: number | null;
  address: string;
  weekday_price: number;
  is_published: boolean;
  featured_rank: number | null;
  verified_at: string | null;
  updated_at: string;
  cover: string | null;
  /** How complete the listing is and what's missing (lib/admin-health.ts) */
  health: HouseHealth;
  /** Booking requests in the last 90 days */
  requests90: number;
};

export type AdminHouse = {
  id: string;
  slug: string;
  name: string;
  destination_id: string;
  capacity: number;
  day_capacity: number | null;
  /** Price by everyone there that day (migration 0027; missing before it) */
  day_pricing?: boolean;
  /** Prices per person, fewest people charged (migration 0046; missing before it) */
  per_person?: boolean;
  min_guests?: number | null;
  /** Weekend price also on Sunday (migration 0057; missing before it) */
  sunday_weekend?: boolean;
  /** One offer per booking (migration 0078; missing before it) */
  one_offer?: boolean;
  bedrooms: number | null;
  bathrooms: number | null;
  weekday_price: number;
  weekend_price: number;
  min_nights: number;
  description_sr: string;
  description_en: string;
  /** Missing until migration 0014 is run */
  rules_sr?: string | null;
  rules_en?: string | null;
  /** Missing until migration 0015 is run */
  nearby_sr?: string | null;
  nearby_en?: string | null;
  parties_allowed: boolean;
  pets_allowed: boolean;
  smoking_allowed: boolean;
  check_in_time: string;
  check_out_time: string;
  address: string;
  lat: number | null;
  lng: number | null;
  /** Private: only admins can read it (table house_owner_contacts) */
  owner_phone: string;
  is_published: boolean;
  /** Secret code of the preview link /pregled/<code>; missing until migration 0030 is run */
  preview_token?: string | null;
  featured_rank: number | null;
  /** Day we visited the house ("yyyy-MM-dd"); null = not verified */
  verified_at: string | null;
  category_ids: string[];
  amenity_ids: string[];
  photos: string[];
  price_tiers: { max_guests: number; weekday_price: number; weekend_price: number }[];
  party_prices: PriceLevel[];
  units: AdminUnit[];
  /** Holiday prices; empty before migration 0016 */
  special_prices: SpecialPriceInput[];
};

/**
 * Holiday price for chosen nights (table house_special_prices, migration 0016).
 * unit_index = position of the unit in the house's unit list; null for a house rented as one.
 */
export type SpecialPriceInput = {
  unit_index: number | null;
  label: string;
  first_night: string;
  last_night: string;
  price: number;
  min_nights: number | null;
  /** Party-only space: the party size this price is for (migration 0017); null = nightly price */
  max_guests: number | null;
};

/** Party level or group price: up to max_guests people */
export type PriceLevel = { max_guests: number; weekday_price: number; weekend_price: number };

export type AdminUnit = {
  id: string;
  name: string;
  capacity: number;
  day_capacity: number | null;
  /** Price by everyone there that day (migration 0027) */
  day_pricing: boolean;
  /** Prices per person, fewest people charged (migration 0046) */
  per_person?: boolean;
  min_guests?: number | null;
  weekday_price: number;
  weekend_price: number;
  parties_allowed: boolean;
  pets_allowed: boolean;
  smoking_allowed: boolean;
  check_in_time: string;
  check_out_time: string;
  party_prices: PriceLevel[];
  price_tiers: PriceLevel[];
  /** Rented only for parties (no beds) */
  party_only: boolean;
};

/** Party levels / group prices from the database, sorted, with numbers as numbers */
const partyRows = (value: unknown): PriceLevel[] =>
  (Array.isArray(value) ? value : [])
    .map((p) => ({
      max_guests: Number(p?.max_guests),
      weekday_price: Number(p?.weekday_price ?? p?.price),
      weekend_price: Number(p?.weekend_price ?? p?.price),
    }))
    .filter((p) => [p.max_guests, p.weekday_price, p.weekend_price].every(Number.isFinite))
    .sort((a, b) => a.max_guests - b.max_guests);

export type OwnerApplication = {
  id: string;
  name: string;
  phone: string;
  location: string;
  description: string;
  locale: string;
  /** Shown as: Nova, Poslata poruka / pozvan (contacted), U dogovoru (visited), Objavljena, Odbijena */
  status: 'new' | 'contacted' | 'visited' | 'published' | 'rejected';
  created_at: string;
  /** The person in the inbox (migration 0041) */
  contact_id?: string | null;
  /** 'site' = form on vikendly.com, 'meta' = Meta lead ad (migration 0042) */
  source?: 'site' | 'meta' | 'pomoc';
  /** Meta campaign / ad name */
  campaign?: string | null;
  email?: string | null;
  /** Hidden from Sanduče (migration 0066: everything before the clean start) */
  archived_at?: string | null;
  /** Same person applied again within 7 days: no new row, just this time and a count (0066) */
  repeated_at?: string | null;
  repeat_count?: number;
};

export type BookingRequest = {
  id: string;
  house_id: string | null;
  house_name: string;
  house_slug: string | null;
  /** Written address, for sending to the guest after a confirmed booking (never on the site) */
  house_address: string | null;
  /** Exact map pin of the house (admin only) */
  house_pin: { lat: number; lng: number } | null;
  owner_phone: string | null;
  check_in: string; // yyyy-MM-dd
  check_out: string;
  guests: number;
  quoted_total: number;
  name: string;
  phone: string;
  email: string | null;
  message: string | null;
  locale: string;
  status: 'new' | 'contacted' | 'confirmed' | 'declined';
  created_at: string;
  /** The person in the inbox (migration 0041) */
  contact_id?: string | null;
  /** Review link for this booking, if one was made (migration 0013) */
  review?: BookingReview | null;
  /** People at a party in total (migration 0010); null = no party */
  party_guests?: number | null;
  /** Which units and the price of each part (migration 0010) */
  details?: {
    units?: {
      id: string;
      name: string;
      guests: number;
      party_guests: number | null;
      stay: number;
      /** null = party price agreed in person */
      party: number | null;
      total: number;
    }[];
  } | null;
};

/** All booking requests, newest first, with the house's owner phone for calling */
export async function listBookingRequests(): Promise<BookingRequest[]> {
  const supabase = await createAdminClient();
  const query = (withReviews: boolean) =>
    supabase
      .from('booking_requests')
      .select(`*, houses(slug, address, lat, lng, house_owner_contacts(phone))${withReviews ? ', reviews(token, status, rating)' : ''}`)
      .order('created_at', { ascending: false });
  let { data, error } = await query(true);
  // Before migration 0013 there is no reviews table
  if (error && /reviews/.test(error.message)) ({ data, error } = await query(false));
  if (error) throw new Error(error.message);
  type Row = Omit<BookingRequest, 'house_slug' | 'house_address' | 'house_pin' | 'owner_phone' | 'review'> & {
    houses: { slug: string; address: string; lat: number | null; lng: number | null; house_owner_contacts: { phone: string } | { phone: string }[] | null } | null;
    reviews?: BookingReview | BookingReview[] | null;
  };
  return (data as unknown as Row[]).map(({ houses, reviews, ...r }) => {
    const contact = houses?.house_owner_contacts;
    return {
      ...r,
      quoted_total: Number(r.quoted_total),
      house_slug: houses?.slug ?? null,
      house_address: houses?.address?.trim() || null,
      house_pin: houses?.lat != null && houses?.lng != null ? { lat: houses.lat, lng: houses.lng } : null,
      owner_phone: (Array.isArray(contact) ? contact[0]?.phone : contact?.phone) ?? null,
      review: (Array.isArray(reviews) ? reviews[0] : reviews) ?? null,
    };
  });
}

/** Review link made for a booking (migration 0013) */
export type BookingReview = { token: string; status: 'invited' | 'submitted' | 'approved' | 'hidden'; rating: number | null };

export type AdminReview = {
  id: string;
  status: 'submitted' | 'approved' | 'hidden';
  guest_name: string | null;
  rating: number;
  comment: string | null;
  locale: string;
  submitted_at: string;
  house_name: string;
  house_slug: string;
};

/** Reviews guests have sent (not the unused links), newest first */
export async function listReviews(): Promise<AdminReview[] | null> {
  const supabase = await createAdminClient();
  const { data, error } = await supabase
    .from('reviews')
    .select('id, status, guest_name, rating, comment, locale, submitted_at, houses(name, slug)')
    .neq('status', 'invited')
    .order('submitted_at', { ascending: false });
  if (error) return null; // table missing (migration 0013 not run)
  type Row = Omit<AdminReview, 'house_name' | 'house_slug'> & { houses: { name: string; slug: string } | null };
  return (data as unknown as Row[]).map(({ houses, ...r }) => ({
    ...r,
    house_name: houses?.name ?? '(obrisana kuća)',
    house_slug: houses?.slug ?? '',
  }));
}

/** Reviews waiting for approval (shown in the admin menu) */
export async function countNewReviews(): Promise<number> {
  const supabase = await createAdminClient();
  const { count, error } = await supabase
    .from('reviews')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'submitted');
  return error ? 0 : count ?? 0;
}

/** Number of requests nobody has handled yet (shown in the admin menu) */
export async function countNewBookingRequests(): Promise<number> {
  const supabase = await createAdminClient();
  const { count } = await supabase
    .from('booking_requests')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'new');
  return count ?? 0;
}

/** Number of owner applications nobody has handled yet (shown in the admin menu) */
export async function countNewOwnerApplications(): Promise<number> {
  const supabase = await createAdminClient();
  const { count, error } = await supabase
    .from('owner_applications')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'new')
    .is('archived_at', null);
  if (error) {
    // Before migration 0066 (no archived_at yet)
    const old = await supabase.from('owner_applications').select('id', { count: 'exact', head: true }).eq('status', 'new');
    return old.count ?? 0;
  }
  return count ?? 0;
}

/** One owner application (for "create a house from this application") */
export async function getOwnerApplication(id: string): Promise<OwnerApplication | null> {
  const supabase = await createAdminClient();
  const { data, error } = await supabase.from('owner_applications').select('*').eq('id', id).maybeSingle();
  if (error) return null;
  return (data as OwnerApplication | null) ?? null;
}

export async function listHousesForAdmin(): Promise<AdminHouseListItem[]> {
  const supabase = await createAdminClient();
  const since = new Date(Date.now() - 90 * 86400000).toISOString();
  const [{ data, error }, requests] = await Promise.all([
    supabase
      .from('houses')
      .select(
        'id, slug, name, destination_id, address, capacity, day_capacity, weekday_price, is_published, featured_rank, verified_at, updated_at, ' +
          'description_sr, description_en, lat, nearby_sr, rules_sr, house_photos(url, sort_order), house_owner_contacts(phone)'
      )
      .order('name'),
    supabase.from('booking_requests').select('house_id').gte('created_at', since),
  ]);
  if (error) throw new Error(error.message);
  const requestCount: Record<string, number> = {};
  for (const r of requests.data ?? []) if (r.house_id) requestCount[r.house_id] = (requestCount[r.house_id] ?? 0) + 1;

  type Row = Omit<AdminHouseListItem, 'cover' | 'health' | 'requests90'> & {
    description_sr: string | null;
    description_en: string | null;
    lat: number | null;
    nearby_sr: string | null;
    rules_sr: string | null;
    house_photos: { url: string; sort_order: number }[];
    house_owner_contacts: { phone: string } | { phone: string }[] | null;
  };
  return (data as unknown as Row[]).map(
    ({ house_photos, house_owner_contacts, description_sr, description_en, lat, nearby_sr, rules_sr, ...h }) => {
      const contact = Array.isArray(house_owner_contacts) ? house_owner_contacts[0] : house_owner_contacts;
      return {
        ...h,
        weekday_price: Number(h.weekday_price),
        cover: [...house_photos].sort((a, b) => a.sort_order - b.sort_order)[0]?.url ?? null,
        health: houseHealth({
          photos: house_photos.length,
          description_sr,
          description_en,
          lat,
          nearby_sr,
          rules_sr,
          owner_phone: contact?.phone ?? null,
        }),
        requests90: requestCount[h.id] ?? 0,
      };
    }
  );
}

/** Approved guest reviews: average and count (dashboard) */
export async function reviewSummary(): Promise<{ average: number; count: number } | null> {
  const supabase = await createAdminClient();
  const { data, error } = await supabase.from('reviews').select('rating').eq('status', 'approved');
  if (error || !data?.length) return null;
  return { average: data.reduce((sum, r) => sum + Number(r.rating), 0) / data.length, count: data.length };
}

export async function getHouseForAdmin(id: string): Promise<AdminHouse | null> {
  const supabase = await createAdminClient();
  const related =
    'house_photos(url, sort_order), house_categories(category_id), house_amenities(amenity_id), house_price_tiers(max_guests, weekday_price, weekend_price), house_owner_contacts(phone)';
  const query = (withUnits: boolean) =>
    supabase.from('houses').select(`*, ${related}${withUnits ? ', house_units(*)' : ''}`).eq('id', id).maybeSingle();
  let { data, error } = await query(true);
  // Before migration 0010 the units table doesn't exist yet
  if (error && /house_units/.test(error.message)) ({ data, error } = await query(false));
  if (error) throw new Error(error.message);
  if (!data) return null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { house_photos, house_categories, house_amenities, house_price_tiers, house_owner_contacts, house_units, party_prices, ...h } = data as any;
  // One-to-one relation: PostgREST returns an object (or an array in older versions)
  const ownerContact = Array.isArray(house_owner_contacts) ? house_owner_contacts[0] : house_owner_contacts;
  const unitIds: string[] = [...(house_units ?? [])]
    .sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order)
    .map((u: { id: string }) => u.id);
  // Holiday prices (no table before migration 0016: none)
  const specials = await supabase
    .from('house_special_prices')
    .select('*') // all columns: works before and after migration 0017
    .eq('house_id', id)
    .order('first_night');
  type SpecialRow = { unit_id: string | null; label: string; first_night: string; last_night: string; price: number | string; min_nights: number | null; max_guests?: number | null };
  const special_prices: SpecialPriceInput[] = (specials.error ? [] : (specials.data as SpecialRow[]))
    .map((s) => ({
      unit_index: s.unit_id ? unitIds.indexOf(s.unit_id) : null,
      label: s.label ?? '',
      first_night: s.first_night,
      last_night: s.last_night,
      price: Number(s.price),
      min_nights: s.min_nights,
      max_guests: s.max_guests ?? null,
    }))
    .filter((s) => s.unit_index !== -1);
  return {
    ...h,
    special_prices,
    price_tiers: (house_price_tiers as AdminHouse['price_tiers'])
      .map((t) => ({ ...t, weekday_price: Number(t.weekday_price), weekend_price: Number(t.weekend_price) }))
      .sort((a, b) => a.max_guests - b.max_guests),
    weekday_price: Number(h.weekday_price),
    weekend_price: Number(h.weekend_price),
    party_prices: partyRows(party_prices),
    units: [...(house_units ?? [])]
      .sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order)
      .map((u: AdminUnit & { party_prices: unknown; price_tiers: unknown; weekday_price: unknown; weekend_price: unknown }) => ({
        id: u.id,
        name: u.name,
        capacity: u.capacity,
        day_capacity: u.day_capacity,
        day_pricing: u.day_pricing === true,
        per_person: u.per_person === true,
        min_guests: u.min_guests ?? null,
        weekday_price: Number(u.weekday_price),
        weekend_price: Number(u.weekend_price),
        parties_allowed: u.parties_allowed,
        pets_allowed: u.pets_allowed,
        smoking_allowed: u.smoking_allowed,
        check_in_time: u.check_in_time,
        check_out_time: u.check_out_time,
        party_prices: partyRows(u.party_prices),
        price_tiers: partyRows(u.price_tiers),
        party_only: u.party_only === true,
      })),
    owner_phone: ownerContact?.phone ?? '',
    category_ids: house_categories.map((c: { category_id: string }) => c.category_id),
    amenity_ids: house_amenities.map((a: { amenity_id: string }) => a.amenity_id),
    photos: [...house_photos]
      .sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order)
      .map((p: { url: string }) => p.url),
  };
}

/** Destinations, categories and amenities for the dropdowns and checkboxes */
export type AdminDestination = {
  id: string;
  name: string;
  country: 'SR' | 'HR' | 'BA' | 'ME';
  image_url: string | null;
  sort_order: number;
  /** All houses there, published or not */
  house_count: number;
  /** Places in admin → Mesta that belong to it */
  place_count: number;
  /** Guide page (migration 0032; empty before it runs) */
  tagline_sr: string;
  tagline_en: string;
  story_sr: string;
  story_en: string;
  lat: number | null;
  lng: number | null;
};

export async function listDestinationsForAdmin(): Promise<AdminDestination[]> {
  const supabase = await createAdminClient();
  const [full, houses, places] = await Promise.all([
    supabase
      .from('destinations')
      .select('id, name, country, image_url, sort_order, tagline_sr, tagline_en, story_sr, story_en, lat, lng')
      .order('sort_order')
      .order('name'),
    supabase.from('houses').select('destination_id'),
    supabase.from('places').select('destination_id'),
  ]);
  // Before migration 0032 the guide columns don't exist yet
  const destinations = full.error
    ? await supabase.from('destinations').select('id, name, country, image_url, sort_order').order('sort_order').order('name')
    : full;
  if (destinations.error) throw new Error(destinations.error.message);
  const counts: Record<string, number> = {};
  for (const h of houses.data ?? []) counts[h.destination_id] = (counts[h.destination_id] ?? 0) + 1;
  const placeCounts: Record<string, number> = {};
  for (const p of places.data ?? []) if (p.destination_id) placeCounts[p.destination_id] = (placeCounts[p.destination_id] ?? 0) + 1;
  return (destinations.data as Partial<AdminDestination>[]).map((d) => ({
    tagline_sr: '',
    tagline_en: '',
    story_sr: '',
    story_en: '',
    lat: null,
    lng: null,
    ...(d as Partial<AdminDestination> & Pick<AdminDestination, 'id' | 'name' | 'country' | 'image_url' | 'sort_order'>),
    house_count: counts[d.id!] ?? 0,
    place_count: placeCounts[d.id!] ?? 0,
  }));
}

export async function getAdminOptions() {
  const supabase = await createAdminClient();
  const [destinations, categories, amenities] = await Promise.all([
    supabase.from('destinations').select('id, name').order('sort_order'),
    supabase.from('categories').select('id').order('sort_order'),
    supabase.from('amenities').select('id').order('sort_order'),
  ]);
  for (const r of [destinations, categories, amenities]) if (r.error) throw new Error(r.error.message);
  return {
    destinations: destinations.data as { id: string; name: string }[],
    categoryIds: (categories.data as { id: string }[]).map((c) => c.id),
    amenityIds: (amenities.data as { id: string }[]).map((a) => a.id),
  };
}

export async function listOwnerApplications(): Promise<OwnerApplication[]> {
  const supabase = await createAdminClient();
  const { data, error } = await supabase
    .from('owner_applications')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data as OwnerApplication[];
}

// ───────────── Holidays (migration 0016) ─────────────

export type AdminHoliday = {
  id: string;
  slug: string;
  name_sr: string;
  name_en: string;
  text_sr: string;
  text_en: string;
  check_in: string;
  check_out: string;
  image_url: string | null;
  is_active: boolean;
  house_ids: string[];
};

/** All holidays, newest dates first; null before migration 0016 (no table yet) */
export async function listHolidaysForAdmin(): Promise<AdminHoliday[] | null> {
  const supabase = await createAdminClient();
  const { data, error } = await supabase
    .from('holidays')
    .select('id, slug, name_sr, name_en, text_sr, text_en, check_in, check_out, image_url, is_active, holiday_houses(house_id)')
    .order('check_in', { ascending: false });
  if (error) return null;
  return (data as (Omit<AdminHoliday, 'house_ids'> & { holiday_houses: { house_id: string }[] })[]).map(
    ({ holiday_houses, ...h }) => ({ ...h, house_ids: holiday_houses.map((x) => x.house_id) })
  );
}

/** Nights with a holiday price per house ("yyyy-MM-dd" ranges), to show which houses have one */
export async function listSpecialPriceRanges(): Promise<{ house_id: string; first_night: string; last_night: string }[]> {
  const supabase = await createAdminClient();
  const { data, error } = await supabase.from('house_special_prices').select('house_id, first_night, last_night');
  return error ? [] : (data as { house_id: string; first_night: string; last_night: string }[]);
}

/** One house on the "Pitajte vlasnike" page of a holiday */
export type HolidayAskHouse = {
  id: string;
  name: string;
  slug: string;
  is_published: boolean;
  destination: string;
  owner_phone: string | null;
  per_person: boolean;
  /** Bed units (party-only spaces keep their normal prices); empty = rented as one */
  units: { id: string; name: string; per_person: boolean }[];
  /** Ticked as free in the holiday offer */
  in_offer: boolean;
  /** Holiday prices already entered for nights of this holiday: unit id (null = whole house) → € */
  prices: { unit_id: string | null; price: number; min_nights: number | null }[];
  status: AskStatus | null;
  note: string;
};

/**
 * Everything for admin → Praznici → "Pitajte vlasnike": all houses with the owner's phone,
 * whether they are in the offer, their holiday prices for these nights and the team's answer
 * (migration 0074; `answersReady` false before it runs – the page still works, it just can't
 * remember "pitan" / "zauzeta").
 */
export async function loadHolidayAsk(
  holidayId: string
): Promise<{ holiday: AdminHoliday; houses: HolidayAskHouse[]; answersReady: boolean } | null> {
  const supabase = await createAdminClient();
  const { data: h, error: hErr } = await supabase
    .from('holidays')
    .select('id, slug, name_sr, name_en, text_sr, text_en, check_in, check_out, image_url, is_active, holiday_houses(house_id)')
    .eq('id', holidayId)
    .maybeSingle();
  if (hErr || !h) return null;
  const { holiday_houses, ...rest } = h as Omit<AdminHoliday, 'house_ids'> & { holiday_houses: { house_id: string }[] };
  const holiday: AdminHoliday = { ...rest, house_ids: holiday_houses.map((x) => x.house_id) };
  const lastNight = holidayNights(holiday.check_in, holiday.check_out).last_night;

  const [housesRes, unitsRes, destRes, pricesRes, answersRes, perPersonRes] = await Promise.all([
    supabase.from('houses').select('id, name, slug, is_published, destination_id, house_owner_contacts(phone)').order('name'),
    supabase.from('house_units').select('id, house_id, name, party_only, sort_order').order('sort_order'),
    supabase.from('destinations').select('id, name_sr'),
    supabase
      .from('house_special_prices')
      .select('house_id, unit_id, price, min_nights, first_night, last_night, max_guests')
      .lte('first_night', lastNight)
      .gte('last_night', holiday.check_in),
    supabase.from('holiday_owner_answers').select('house_id, status, note').eq('holiday_id', holidayId),
    // per_person exists after migration 0046; read apart so the page works without it
    Promise.all([
      supabase.from('houses').select('id, per_person'),
      supabase.from('house_units').select('id, per_person'),
    ]),
  ]);
  if (housesRes.error) throw new Error(housesRes.error.message);

  const destName = new Map(((destRes.data ?? []) as { id: string; name_sr: string }[]).map((d) => [d.id, d.name_sr]));
  const perPerson = new Set<string>(
    [...(perPersonRes[0].data ?? []), ...(perPersonRes[1].data ?? [])]
      .filter((r: { per_person?: boolean }) => r.per_person === true)
      .map((r: { id: string }) => r.id)
  );
  const units = (unitsRes.data ?? []) as { id: string; house_id: string; name: string; party_only: boolean }[];
  const prices = (pricesRes.data ?? []) as {
    house_id: string; unit_id: string | null; price: number; min_nights: number | null; max_guests?: number | null;
  }[];
  const answers = new Map(
    ((answersRes.data ?? []) as { house_id: string; status: AskStatus; note: string }[]).map((a) => [a.house_id, a])
  );

  type Row = { id: string; name: string; slug: string; is_published: boolean; destination_id: string;
    house_owner_contacts: { phone: string } | { phone: string }[] | null };
  const houses = (housesRes.data as unknown as Row[]).map((r): HolidayAskHouse => {
    const contact = Array.isArray(r.house_owner_contacts) ? r.house_owner_contacts[0] : r.house_owner_contacts;
    const answer = answers.get(r.id);
    return {
      id: r.id,
      name: r.name,
      slug: r.slug,
      is_published: r.is_published,
      destination: destName.get(r.destination_id) ?? r.destination_id,
      owner_phone: contact?.phone?.trim() || null,
      per_person: perPerson.has(r.id),
      units: units
        .filter((u) => u.house_id === r.id && !u.party_only)
        .map((u) => ({ id: u.id, name: u.name, per_person: perPerson.has(u.id) })),
      in_offer: holiday.house_ids.includes(r.id),
      prices: prices
        .filter((p) => p.house_id === r.id && p.max_guests == null)
        .map((p) => ({ unit_id: p.unit_id, price: Number(p.price), min_nights: p.min_nights })),
      status: answer?.status ?? null,
      note: answer?.note ?? '',
    };
  });
  return { holiday, houses, answersReady: !answersRes.error };
}

// ───────────── Places (guide, migration 0032) ─────────────

export type AdminPlace = Place & { isPublished: boolean; route: RouteLines | null };

/**
 * All places, also hidden ones, newest first. `missingTable` = migration 0032 not run yet,
 * so the page can say so instead of failing.
 */
export async function listPlacesForAdmin(): Promise<{ places: AdminPlace[]; missingTable: boolean }> {
  const supabase = await createAdminClient();
  const { data, error } = await supabase
    .from('places')
    .select(`${PLACE_COLUMNS}, is_published, route`)
    .order('created_at', { ascending: false });
  if (error) {
    if (error.code === '42P01' || error.code === 'PGRST205') return { places: [], missingTable: true };
    throw new Error(error.message);
  }
  type Row = Parameters<typeof toPlace>[0] & { is_published: boolean; route: RouteLines | null };
  return {
    places: (data as unknown as Row[]).map((r) => ({ ...toPlace(r), isPublished: r.is_published, route: r.route })),
    missingTable: false,
  };
}

/** Every house with a map pin (name + pin only), to show which houses a place reaches */
export type HousePin = { id: string; name: string; lat: number; lng: number; isPublished: boolean };

export async function listHousePins(): Promise<HousePin[]> {
  const supabase = await createAdminClient();
  const { data, error } = await supabase
    .from('houses')
    .select('id, name, lat, lng, is_published')
    .not('lat', 'is', null)
    .not('lng', 'is', null)
    .order('name');
  if (error) throw new Error(error.message);
  return (data as { id: string; name: string; lat: number; lng: number; is_published: boolean }[]).map((h) => ({
    id: h.id,
    name: h.name,
    lat: h.lat,
    lng: h.lng,
    isPublished: h.is_published,
  }));
}

export type TravelTimesStatus = {
  /** ORS_API_KEY is set on the server (the key itself never leaves the server) */
  hasKey: boolean;
  /** Stored trips; null = migration 0035 not run yet */
  stored: number | null;
  lastComputed: string | null;
};

/** For admin → Mesta: are real travel times set up, and how many are stored */
export async function getTravelTimesStatus(): Promise<TravelTimesStatus> {
  const supabase = await createAdminClient();
  const hasKey = Boolean(process.env.ORS_API_KEY?.trim());
  const { count, error } = await supabase.from('travel_times').select('key', { count: 'exact', head: true });
  if (error) return { hasKey, stored: null, lastComputed: null };
  const { data } = await supabase.from('travel_times').select('computed_at').order('computed_at', { ascending: false }).limit(1);
  return { hasKey, stored: count ?? 0, lastComputed: (data?.[0] as { computed_at: string } | undefined)?.computed_at ?? null };
}

// ───────────── "Pomoć za Barič" (migration 0065) ─────────────

export type AdminAidPlace = {
  id: string;
  title: string;
  town: string;
  capacity: number;
  description_sr: string;
  description_en: string;
  image_url: string | null;
  host_name: string;
  host_phone: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
};

export type AidRequestStatus = 'new' | 'contacted' | 'placed' | 'closed';

export type AidRequest = {
  id: string;
  place_id: string | null;
  place_title: string;
  name: string;
  phone: string;
  people: number;
  message: string | null;
  locale: 'sr' | 'en';
  status: AidRequestStatus;
  note: string;
  created_at: string;
  /** Migration 0068 (undefined before it runs) */
  area?: string;
  wants_public?: boolean;
  is_public?: boolean;
  public_name?: string;
  public_text?: string;
};

/** Null before migration 0065 is run */
export async function listAidForAdmin(): Promise<{ places: AdminAidPlace[]; requests: AidRequest[] } | null> {
  const supabase = await createAdminClient();
  const [places, requests] = await Promise.all([
    supabase.from('aid_places').select('*').order('is_active', { ascending: false }).order('sort_order').order('created_at', { ascending: false }),
    supabase.from('aid_requests').select('*').order('created_at', { ascending: false }).limit(500),
  ]);
  if (places.error || requests.error) return null;
  return { places: places.data as AdminAidPlace[], requests: requests.data as AidRequest[] };
}

export async function countNewAidRequests(): Promise<number> {
  const supabase = await createAdminClient();
  const { count, error } = await supabase.from('aid_requests').select('id', { count: 'exact', head: true }).eq('status', 'new');
  return error ? 0 : (count ?? 0);
}
