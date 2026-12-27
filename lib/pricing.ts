import type { House, HouseRules, PartyPrice, PriceCalculation, PriceTier, PricingRule, SpecialPrice } from '@/types';

// Weekend nights: Friday (5) and Saturday (6)
const WEEKEND_DAYS = [5, 6];
/** Weekend days of a listing: Friday and Saturday, plus Sunday when the house says so */
export const weekendDays = (pricing?: { sundayWeekend?: boolean }) => (pricing?.sundayWeekend ? [5, 6, 0] : WEEKEND_DAYS);

/** A party space for this many people takes any number (the site says "neograničen broj ljudi") */
export const UNLIMITED_GUESTS = 1000;
const DAY_MS = 1000 * 60 * 60 * 24;

/** Id used for a listing that is rented as one (it has no units) */
export const WHOLE_HOUSE = 'whole';

/**
 * Something a guest can book: one unit of a listing, or the whole listing when it has no units.
 * The booking box, the request form and the server all work with this, so listings with and
 * without units follow the same rules.
 */
export interface Bookable {
  id: string;
  /** Unit name; empty for a whole house */
  name: string;
  /** Rented only for parties: no beds, priced by the number of people */
  partyOnly: boolean;
  capacity: number;
  dayCapacity?: number;
  /** Priced by everyone there that day (up to the daytime limit), not only by who sleeps */
  dayPricing: boolean;
  pricing: PricingRule;
  rules: HouseRules;
  partyPrices: PartyPrice[];
}

export const hasUnits = (house: House) => (house.units?.length ?? 0) > 0;

export function getBookables(house: House): Bookable[] {
  if (!hasUnits(house)) {
    return [
      {
        id: WHOLE_HOUSE,
        name: '',
        partyOnly: false,
        capacity: house.capacity,
        dayCapacity: house.dayCapacity,
        dayPricing: house.dayPricing === true && (house.dayCapacity ?? 0) > house.capacity,
        pricing: house.pricing,
        rules: house.rules,
        partyPrices: [],
      },
    ];
  }
  return house.units!.map((u) => ({
    id: u.id,
    name: u.name,
    partyOnly: u.partyOnly === true,
    capacity: u.capacity,
    dayCapacity: u.dayCapacity,
    dayPricing: u.partyOnly !== true && u.dayPricing === true && (u.dayCapacity ?? 0) > u.capacity,
    // The minimum stay is set for the whole listing
    pricing: {
      weekdayPrice: u.weekdayPrice,
      weekendPrice: u.weekendPrice,
      minNights: house.pricing.minNights,
      tiers: u.tiers ?? [],
      specials: u.specials ?? [],
      perPerson: u.perPerson === true,
      minGuests: u.minGuests,
      sundayWeekend: house.pricing.sundayWeekend === true,
    },
    rules: u.rules,
    // Party prices only for party-only spaces
    partyPrices: u.partyOnly ? u.partyPrices : [],
  }));
}

/**
 * Nightly rates for a group of `guests`: the smallest group price that fits,
 * otherwise the whole-house price (the price for `capacity` people: beds, or for a place
 * priced by day the daytime limit).
 */
function ratesFor(pricing: PricingRule, capacity: number, guests: number) {
  if (pricing.perPerson) {
    // Per person: everyone pays the same, at least the minimum number of people
    const people = chargedPeople(pricing, guests);
    return {
      weekdayPrice: pricing.weekdayPrice * people,
      weekendPrice: pricing.weekendPrice * people,
      tier: undefined as PriceTier | undefined,
      people,
    };
  }
  const tier = [...(pricing.tiers ?? [])]
    .sort((a, b) => a.maxGuests - b.maxGuests)
    .find((t) => guests <= t.maxGuests && t.maxGuests < capacity);
  if (tier) return { weekdayPrice: tier.weekdayPrice, weekendPrice: tier.weekendPrice, tier, people: undefined as number | undefined };
  return {
    weekdayPrice: pricing.weekdayPrice,
    weekendPrice: pricing.weekendPrice,
    tier: undefined as PriceTier | undefined,
    people: undefined as number | undefined,
  };
}

/** Per-person price: how many people are charged – the group, but at least the minimum */
export const chargedPeople = (pricing: Pick<PricingRule, 'minGuests'>, guests: number) =>
  Math.max(1, Math.round(guests) || 0, pricing.minGuests ?? 0);

/**
 * The per-person price a listing is shown with ("od €30 po osobi"), when every place a guest can
 * book is priced per person (for a venue: every party space); otherwise undefined.
 */
export function perPersonFrom(house: House): number | undefined {
  const places = getBookables(house).filter((b) => (isVenue(house) ? b.partyOnly : !b.partyOnly));
  if (!places.length || !places.every((b) => b.pricing.perPerson)) return undefined;
  return Math.min(...places.map((b) => b.pricing.weekdayPrice));
}

export function getNightlyRates(
  house: House,
  guests: number
): { weekdayPrice: number; weekendPrice: number; tier?: PriceTier } {
  return ratesFor(house.pricing, guestLimit(getBookables(house)[0]), guests);
}

/**
 * An event venue: a listing made only of party-only spaces (nobody sleeps there). It is booked
 * for one day and priced by the number of people, so cards show "od €X po žurci".
 */
export const isVenue = (house: House) => hasUnits(house) && house.units!.every((u) => u.partyOnly);

/**
 * Most people a guest can book a place with beds for: who sleeps there, or for a place priced
 * by day everyone there that day (its daytime limit). Group prices go up to this number.
 */
export const guestLimit = (b: Bookable) => (b.dayPricing ? partyLimit(b) : b.capacity);

/** Some place in the listing is priced by everyone there that day (a venue, or dayPricing) */
export const pricedByDay = (house: House) =>
  isVenue(house) || getBookables(house).some((b) => !b.partyOnly && b.dayPricing);

/**
 * Most people a listing can have at once during the day (party, celebration, gathering): its
 * biggest space – a party-only space, or a place with beds and its daytime limit.
 */
export const dayLimitOf = (house: House) => Math.max(0, ...getBookables(house).map(partyLimit));

/** Most people a listing can take: overnight guests, or for a venue its biggest party space */
export const maxGuestsOf = (house: House) =>
  isVenue(house) ? Math.max(0, ...getBookables(house).map(partyLimit)) : house.capacity;

/**
 * Lowest weekday price of any group size or unit ("od €80 / noć").
 * For a venue: the lowest party price ("od €190 po žurci").
 */
export function getLowestNightlyPrice(house: House): number {
  // Per person: the price for the fewest people it can be booked for
  const lowest = (p: PricingRule) =>
    p.perPerson
      ? p.weekdayPrice * chargedPeople(p, 1)
      : Math.min(p.weekdayPrice, ...(p.tiers ?? []).map((t) => t.weekdayPrice));
  if (isVenue(house)) {
    const prices = getBookables(house).flatMap((b) =>
      b.pricing.perPerson ? [lowest(b.pricing)] : b.partyPrices.map((p) => p.weekdayPrice)
    );
    return prices.length ? Math.min(...prices) : 0;
  }
  return Math.min(...getBookables(house).filter((b) => !b.partyOnly).map((b) => lowest(b.pricing)));
}

/** What a group would book in a listing: how many people it sleeps, its nightly price, which units */
export interface GroupOption {
  /** Beds in the picked units (or the whole house) */
  capacity: number;
  /** Weekday price per night for this group (units summed), for "Od €X / noć" */
  weekdayPrice: number;
  /** Picked unit names in the listed order; empty for a house rented as one */
  units: string[];
}

/**
 * The option a group of `guests` would book, without dates: for a listing with units the
 * cheapest set of bed units with room for everyone (e.g. 4 people → one chalet for 6,
 * 9 people → two chalets). Ties go to fewer beds, then fewer units.
 * Undefined for a venue or when the listing is too small.
 */
export function groupOption(house: House, guests: number): GroupOption | undefined {
  const people = Math.max(guests, 1);
  if (isVenue(house)) return undefined;
  if (!hasUnits(house)) {
    const limit = guestLimit(getBookables(house)[0]);
    if (limit < people) return undefined;
    return { capacity: limit, weekdayPrice: ratesFor(house.pricing, limit, people).weekdayPrice, units: [] };
  }
  const units = getBookables(house).filter((u) => !u.partyOnly);
  if (!units.length || units.length > 12) return undefined;
  let best: { picked: number[]; capacity: number; price: number } | undefined;
  for (let mask = 1; mask < 1 << units.length; mask++) {
    const picked = units.map((_, i) => i).filter((i) => mask & (1 << i));
    const capacity = picked.reduce((sum, i) => sum + guestLimit(units[i]), 0);
    if (capacity < people) continue;
    // Fill the biggest units first; each is priced for the people in it (smaller-group prices)
    let left = people;
    const price = [...picked]
      .sort((a, b) => guestLimit(units[b]) - guestLimit(units[a]))
      .reduce((sum, i) => {
        const here = Math.max(1, Math.min(guestLimit(units[i]), left));
        left -= here;
        return sum + ratesFor(units[i].pricing, guestLimit(units[i]), here).weekdayPrice;
      }, 0);
    const better =
      !best ||
      price < best.price ||
      (price === best.price &&
        (capacity < best.capacity || (capacity === best.capacity && picked.length < best.picked.length)));
    if (better) best = { picked, capacity, price };
  }
  if (!best) return undefined;
  return { capacity: best.capacity, weekdayPrice: best.price, units: best.picked.map((i) => units[i].name) };
}

/** Number of nights between two dates (safe across clock changes) */
export function countNights(checkIn: Date, checkOut: Date): number {
  // Round, not ceil: across a clock change a 2-night stay is 47 or 49 hours long
  return Math.round((checkOut.getTime() - checkIn.getTime()) / DAY_MS);
}

/** "yyyy-MM-dd" of a date in local time (compared with special price dates as text) */
const dayKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

/**
 * The special price for the night that starts on `date`, if any. When ranges overlap (a winter
 * season price and a New Year price), the shortest range wins: it is the more specific one.
 */
export function specialFor(specials: SpecialPrice[] | undefined, date: Date): SpecialPrice | undefined {
  if (!specials?.length) return undefined;
  const key = dayKey(date);
  let best: SpecialPrice | undefined;
  for (const s of specials) {
    // Rows with a party size are party prices, not nightly prices
    if (s.maxGuests != null || s.firstNight > key || key > s.lastNight) continue;
    if (!best || span(s) < span(best)) best = s;
  }
  return best;
}

/** Length of a special price range in days (only used to compare ranges) */
const span = (s: SpecialPrice) => (Date.parse(s.lastNight) - Date.parse(s.firstNight)) / DAY_MS;

function priceNights(pricing: PricingRule, capacity: number, checkIn: Date, checkOut: Date, guests: number): PriceCalculation {
  const nights = countNights(checkIn, checkOut);
  const { weekdayPrice, weekendPrice, tier, people } = ratesFor(pricing, capacity, guests);

  let weekdayNights = 0;
  let weekendNights = 0;
  let specialNights = 0;
  let specialTotal = 0;
  const currentDate = new Date(checkIn);
  for (let i = 0; i < Math.max(nights, 0); i++) {
    // A holiday price replaces the normal price for that night, whatever the group size
    const special = specialFor(pricing.specials, currentDate);
    if (special) {
      specialNights++;
      // Per person: the holiday price is per person too
      specialTotal += people ? special.price * people : special.price;
    } else if (weekendDays(pricing).includes(currentDate.getDay())) weekendNights++;
    else weekdayNights++;
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return {
    total: weekdayNights * weekdayPrice + weekendNights * weekendPrice + specialTotal,
    nights: Math.max(nights, 0),
    weekdayNights,
    weekendNights,
    weekdayRate: weekdayPrice,
    weekendRate: weekendPrice,
    tierMaxGuests: tier?.maxGuests,
    ...(people ? { perPersonPeople: people } : {}),
    ...(specialNights > 0 ? { specialNights, specialTotal } : {}),
  };
}

/**
 * Shortest stay allowed for these dates: the listing's minimum, or longer when the stay includes
 * a holiday night that asks for more (e.g. Nova godina: at least 3 nights). Party-only bookings
 * have no minimum and are not checked here.
 */
export function stayMinNights(house: House, checkIn: Date, checkOut: Date): number {
  let min = house.pricing.minNights;
  const specials = getBookables(house).flatMap((b) => (b.pricing.specials ?? []).filter((s) => s.maxGuests == null));
  if (!specials.length) return min;
  const date = new Date(checkIn);
  for (let i = 0; i < countNights(checkIn, checkOut); i++) {
    for (const s of specials) {
      const key = dayKey(date);
      if (s.minNights && s.firstNight <= key && key <= s.lastNight) min = Math.max(min, s.minNights);
    }
    date.setDate(date.getDate() + 1);
  }
  return min;
}

/** Price for a stay: each night at the weekday or weekend rate for this group size. No extra fees. */
export function calculateTotalPrice(house: House, checkIn: Date, checkOut: Date, guests: number): PriceCalculation {
  return priceNights(house.pricing, guestLimit(getBookables(house)[0]), checkIn, checkOut, guests);
}

/**
 * Overnight price for one unit (or the whole house). For a place priced by day, `guests` is
 * everyone there that day; sleeping is included.
 */
export function calculateBookablePrice(b: Bookable, checkIn: Date, checkOut: Date, guests: number): PriceCalculation {
  return priceNights(b.pricing, guestLimit(b), checkIn, checkOut, guests);
}

/**
 * Most people allowed at once: for a party-only space its party limit (or its biggest price
 * level), for a place with beds the daytime limit (at least as many as sleep there).
 */
export const partyLimit = (b: Bookable) =>
  b.partyOnly
    ? b.dayCapacity ?? Math.max(0, ...b.partyPrices.map((p) => p.maxGuests))
    : Math.max(b.dayCapacity ?? b.capacity, b.capacity);

/** Party price days: Friday and Saturday count as weekend (and Sunday, when the listing says so) */
export const isWeekendDay = (date: Date, pricing?: { sundayWeekend?: boolean }) => weekendDays(pricing).includes(date.getDay());

/**
 * Party price for `people` in total: the smallest price level that fits, at the weekend price
 * when the party is on a Friday or Saturday (`weekend`), otherwise the weekday price.
 * `null` = parties are allowed but the owner set no price for this size (agreed in person).
 */
export function getPartyPrice(b: Bookable, people: number, weekend: boolean, day?: Date): number | null {
  if (b.pricing.perPerson) {
    // Per person for the party day; a holiday price that day (per person) replaces it
    const special = day ? specialFor(b.pricing.specials, day) : undefined;
    const rate = special ? special.price : weekend ? b.pricing.weekendPrice : b.pricing.weekdayPrice;
    return rate * chargedPeople(b.pricing, people);
  }
  const level = b.partyPrices.find((p) => people <= p.maxGuests);
  if (!level) return null;
  // A holiday price for this party size on that day replaces the normal one
  if (day && b.pricing.specials?.length) {
    const key = dayKey(day);
    const special = b.pricing.specials.find(
      (s) => s.maxGuests === level.maxGuests && s.firstNight <= key && key <= s.lastNight
    );
    if (special) return special.price;
  }
  return weekend ? level.weekendPrice : level.weekdayPrice;
}

/**
 * Price shown on cards and in search for a stay. A listing with units shows the cheapest
 * combination of units with room for everyone (all units if even that is too small).
 * A venue shows the cheapest party for the group on the arrival day (`partyDay`), or nothing
 * (undefined) when no space takes that many people or its price is agreed in person.
 */
export function quoteStay(house: House, checkIn: Date, checkOut: Date, guests: number): PriceCalculation | undefined {
  if (!hasUnits(house)) return calculateTotalPrice(house, checkIn, checkOut, guests);
  if (isVenue(house)) return quoteParty(house, checkIn, guests);

  // Only places with beds count for an overnight stay
  const units = getBookables(house).filter((u) => !u.partyOnly);
  // Price a set of units for the group: fill the biggest units first, each priced for the
  // people in it (so a unit's smaller-group price applies when it isn't full)
  const priceSet = (picked: number[]) => {
    let left = Math.max(guests, 1);
    return [...picked]
      .sort((a, b) => guestLimit(units[b]) - guestLimit(units[a]))
      .map((i) => {
        const here = Math.max(1, Math.min(guestLimit(units[i]), left));
        left -= here;
        return { i, price: calculateBookablePrice(units[i], checkIn, checkOut, here) };
      });
  };
  const all = units.map((_, i) => i);
  // One offer per booking (0078): only single units, starting from the biggest
  const start = house.oneOffer ? [all.reduce((a, b) => (guestLimit(units[b]) > guestLimit(units[a]) ? b : a), 0)] : all;
  let best = priceSet(start);
  let bestTotal = best.reduce((sum, p) => sum + p.price.total, 0);
  // A listing has a handful of units, so trying every combination is instant
  if (units.length <= 12) {
    for (let mask = 1; mask < 1 << units.length; mask++) {
      const picked = all.filter((i) => mask & (1 << i));
      if (house.oneOffer && picked.length > 1) continue;
      if (picked.reduce((sum, i) => sum + guestLimit(units[i]), 0) < guests) continue;
      const priced = priceSet(picked);
      const total = priced.reduce((sum, p) => sum + p.price.total, 0);
      if (total < bestTotal) {
        best = priced;
        bestTotal = total;
      }
    }
  }
  const first = best[0].price;
  return {
    total: bestTotal,
    nights: first.nights,
    weekdayNights: first.weekdayNights,
    weekendNights: first.weekendNights,
    weekdayRate: best.reduce((sum, p) => sum + p.price.weekdayRate, 0),
    weekendRate: best.reduce((sum, p) => sum + p.price.weekendRate, 0),
    // In the order the units are listed
    units: best.map((p) => p.i).sort((a, b) => a - b).map((i) => units[i].name),
  };
}

/** Does the listing have room for this many people (one unit, a set of units, or a venue's party)? */
export function fitsGroup(house: House, guests: number): boolean {
  if (isVenue(house)) return maxGuestsOf(house) >= guests;
  const limits = getBookables(house).filter((b) => !b.partyOnly).map(guestLimit);
  // One offer per booking (0078): units can't be combined
  return (house.oneOffer ? Math.max(0, ...limits) : limits.reduce((a, b) => a + b, 0)) >= guests;
}

/** A holiday that a place with beds sells only as a party (e.g. New Year's Eve dinner, per person) */
export interface HolidayParty {
  day: Date;
  /** Most people the party takes */
  maxGuests: number;
  /** Price per person: for the picked group, or the lowest one */
  perPerson: number;
  /** What the smallest party pays in total */
  minTotal: number;
}

/**
 * A place with beds whose only holiday price in these dates is on party-only spaces priced per
 * person: what it offers for the holiday is that party, so the card shows its price and not the
 * price of a bed. Undefined for every other listing (and for a group that is too big).
 */
export function holidayParty(house: House, checkIn: Date, checkOut: Date, guests?: number): HolidayParty | undefined {
  if (isVenue(house) || !hasUnits(house)) return undefined;
  const nights = Array.from({ length: Math.max(countNights(checkIn, checkOut), 1) }, (_, i) => {
    const d = new Date(checkIn);
    d.setDate(d.getDate() + i);
    return d;
  });
  const places = getBookables(house);
  const onHoliday = (b: Bookable) =>
    nights.find((d) => (b.pricing.specials ?? []).some((s) => s.firstNight <= dayKey(d) && dayKey(d) <= s.lastNight));
  if (places.some((b) => !b.partyOnly && onHoliday(b))) return undefined;
  const offers = places
    .filter((b) => b.partyOnly && b.pricing.perPerson && (guests ?? 1) <= partyLimit(b))
    .flatMap((b) => {
      const day = onHoliday(b);
      if (!day) return [];
      const total = (people: number) => getPartyPrice(b, people, isWeekendDay(day, b.pricing), day) ?? 0;
      const people = guests ?? chargedPeople(b.pricing, 1);
      return [{ day, maxGuests: partyLimit(b), perPerson: total(people) / people, minTotal: total(1) }];
    })
    .filter((o) => o.minTotal > 0)
    .sort((a, b) => a.perPerson - b.perPerson);
  return offers[0];
}

/**
 * "Od €X / noć" for a holiday offer: the cheapest way for this group, as the average night of the
 * holiday stay (nights can cost differently, e.g. only 31 December is dearer). A venue gives the
 * party price, on the day that has a holiday price when there is one (New Year's Eve, not 30 Dec).
 */
export function holidayPrice(
  house: House,
  checkIn: Date,
  checkOut: Date,
  guests = 1
): { price: number; quote: PriceCalculation } | undefined {
  if (!isVenue(house)) {
    const quote = quoteStay(house, checkIn, checkOut, guests);
    return quote && quote.nights > 0 && quote.total > 0 ? { price: quote.total / quote.nights, quote } : undefined;
  }
  const days = Array.from({ length: Math.max(countNights(checkIn, checkOut), 1) }, (_, i) => {
    const d = new Date(checkIn);
    d.setDate(d.getDate() + i);
    return d;
  });
  const specials = getBookables(house).flatMap((b) => b.pricing.specials ?? []);
  const holidayDays = days.filter((d) => specials.some((s) => s.firstNight <= dayKey(d) && dayKey(d) <= s.lastNight));
  const quotes = (holidayDays.length ? holidayDays : [days[0]])
    .map((d) => quoteParty(house, d, guests))
    .filter((q): q is PriceCalculation => q !== undefined && q.total > 0)
    .sort((a, b) => a.total - b.total);
  return quotes.length ? { price: quotes[0].total, quote: quotes[0] } : undefined;
}

/** Venue: the cheapest party space that takes `guests` people, priced for the party day */
function quoteParty(house: House, day: Date, guests: number): PriceCalculation | undefined {
  const people = Math.max(guests, 1);
  const options = getBookables(house)
    .filter((b) => people <= partyLimit(b))
    .map((b) => ({ b, price: getPartyPrice(b, people, isWeekendDay(day, b.pricing), day) }))
    .filter((o): o is { b: Bookable; price: number } => o.price !== null)
    .sort((a, c) => a.price - c.price);
  if (!options.length) return undefined;
  const { b, price } = options[0];
  return {
    total: price,
    nights: 0,
    weekdayNights: 0,
    weekendNights: 0,
    weekdayRate: 0,
    weekendRate: 0,
    units: [b.name],
    partyDay: true,
  };
}
