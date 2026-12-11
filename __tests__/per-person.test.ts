import { calculateTotalPrice, getLowestNightlyPrice, groupOption, perPersonFrom, quoteStay } from '@/lib/pricing';
import { checkSelection, quoteSelection } from '@/lib/booking';
import type { House, HouseUnit } from '@/types';

// A house for 2 to 4 people at €30 per person (€35 on Friday and Saturday)
const house: House = {
  id: 'pp',
  slug: 'pp',
  name: 'Po osobi',
  destinationId: 'tara',
  categoryIds: [],
  capacity: 4,
  pricing: { weekdayPrice: 30, weekendPrice: 35, minNights: 1, perPerson: true, minGuests: 2 },
  amenities: [],
  photos: [],
  description: { sr: '', en: '' },
  rules: { partiesAllowed: false, petsAllowed: false, smokingAllowed: false, checkInTime: '14:00', checkOutTime: '11:00' },
  location: { address: '' },
};

// 12 Nov 2026 is a Thursday, 13 Nov a Friday
const day = (d: number) => new Date(2026, 10, d);
const rules = house.rules;

describe('price per person', () => {
  it('charges each person per night, weekday and weekend', () => {
    // Thursday night: 3 × €30
    expect(calculateTotalPrice(house, day(12), day(13), 3).total).toBe(90);
    // Thursday + Friday: 3 × 30 + 3 × 35
    const stay = calculateTotalPrice(house, day(12), day(14), 3);
    expect(stay.total).toBe(195);
    expect(stay.weekdayRate).toBe(90);
    expect(stay.weekendRate).toBe(105);
    expect(stay.perPersonPeople).toBe(3);
  });

  it('fewer guests than the minimum pay for the minimum', () => {
    expect(calculateTotalPrice(house, day(12), day(13), 1).total).toBe(60);
    expect(calculateTotalPrice(house, day(12), day(13), 1).perPersonPeople).toBe(2);
    expect(calculateTotalPrice({ ...house, pricing: { ...house.pricing, minGuests: undefined } }, day(12), day(13), 1).total).toBe(30);
  });

  it('ignores group prices', () => {
    const withTiers = { ...house, pricing: { ...house.pricing, tiers: [{ maxGuests: 2, weekdayPrice: 10, weekendPrice: 10 }] } };
    expect(calculateTotalPrice(withTiers, day(12), day(13), 2).total).toBe(60);
  });

  it('a holiday price is per person too', () => {
    const holiday = {
      ...house,
      pricing: { ...house.pricing, specials: [{ firstNight: '2026-11-12', lastNight: '2026-11-12', price: 50 }] },
    };
    expect(calculateTotalPrice(holiday, day(12), day(13), 4).total).toBe(200);
  });

  it('cards show the price per person; sorting uses the price for the minimum', () => {
    expect(perPersonFrom(house)).toBe(30);
    expect(getLowestNightlyPrice(house)).toBe(60);
    expect(groupOption(house, 3)?.weekdayPrice).toBe(90);
    expect(perPersonFrom({ ...house, pricing: { ...house.pricing, perPerson: false } })).toBeUndefined();
  });

  it('booking box and server agree', () => {
    expect(checkSelection(house, [{ id: 'whole', guests: 4, partyGuests: 0 }])).toBeNull();
    expect(checkSelection(house, [{ id: 'whole', guests: 5, partyGuests: 0 }])).toEqual({ code: 'guests', unit: '', max: 4 });
    expect(quoteSelection(house, day(12), day(13), [{ id: 'whole', guests: 4, partyGuests: 0 }]).total).toBe(120);
  });

  it('per person of everyone there that day', () => {
    const byDay: House = { ...house, capacity: 6, dayCapacity: 20, dayPricing: true, pricing: { ...house.pricing, minGuests: 10 } };
    expect(calculateTotalPrice(byDay, day(12), day(13), 15).total).toBe(450);
    expect(calculateTotalPrice(byDay, day(12), day(13), 6).total).toBe(300);
    expect(checkSelection(byDay, [{ id: 'whole', guests: 20, partyGuests: 0 }])).toBeNull();
  });
});

describe('units priced per person', () => {
  const unit = (u: Partial<HouseUnit>): HouseUnit => ({
    id: u.name!,
    name: u.name!,
    capacity: 0,
    weekdayPrice: 0,
    weekendPrice: 0,
    rules,
    partyPrices: [],
    ...u,
  });
  const listing: House = {
    ...house,
    pricing: { weekdayPrice: 0, weekendPrice: 0, minNights: 1 },
    units: [
      unit({ name: 'Soba', capacity: 2, weekdayPrice: 25, weekendPrice: 25, perPerson: true }),
      unit({ name: 'Kuća', capacity: 6, weekdayPrice: 150, weekendPrice: 180 }),
      unit({ name: 'Sala', partyOnly: true, dayCapacity: 50, weekdayPrice: 15, weekendPrice: 20, perPerson: true, minGuests: 20 }),
    ],
  };

  it('a room per person next to a house priced as one', () => {
    // Two people: the room (2 × 25) is cheaper than the house
    expect(quoteStay(listing, day(12), day(13), 2)?.units).toEqual(['Soba']);
    expect(quoteStay(listing, day(12), day(13), 2)?.total).toBe(50);
    // Not every place is per person, so no "po osobi" on the card
    expect(perPersonFrom(listing)).toBeUndefined();
  });

  it('a party space per person: weekday / weekend price, at least the minimum', () => {
    const q = (d: number, people: number) =>
      quoteSelection(listing, day(d), day(d + 1), [{ id: 'Sala', guests: 0, partyGuests: people }]).total;
    expect(q(12, 30)).toBe(450); // Thursday: 30 × €15
    expect(q(13, 30)).toBe(600); // Friday: 30 × €20
    expect(q(12, 10)).toBe(300); // fewer than 20 pay for 20
    expect(checkSelection(listing, [{ id: 'Sala', guests: 0, partyGuests: 51 }])).toEqual({ code: 'partyTooMany', unit: 'Sala', max: 50 });
  });

  it('a venue priced per person shows "po osobi"', () => {
    const venue: House = { ...listing, units: [listing.units![2]] };
    expect(perPersonFrom(venue)).toBe(15);
    expect(getLowestNightlyPrice(venue)).toBe(300);
    expect(quoteStay(venue, day(12), day(13), 25)?.total).toBe(375);
  });
});
