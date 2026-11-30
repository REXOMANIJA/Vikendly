import { calculateTotalPrice, dayLimitOf, getLowestNightlyPrice, groupOption, guestLimit, getBookables, pricedByDay, quoteStay } from '@/lib/pricing';
import { checkSelection, quoteSelection, suggestSelection } from '@/lib/booking';
import type { House } from '@/types';

// A house where the price depends on everyone there that day (like 3 Mount View):
// sleeps 12, up to 30 during the day; up to 10 people €250, up to 20 €300, up to 30 €400.
const house: House = {
  id: 'mv',
  slug: 'mv',
  name: 'Mount View',
  destinationId: 'kosmaj',
  categoryIds: [],
  capacity: 12,
  dayCapacity: 30,
  dayPricing: true,
  pricing: {
    weekdayPrice: 400,
    weekendPrice: 400,
    minNights: 1,
    tiers: [
      { maxGuests: 10, weekdayPrice: 250, weekendPrice: 250 },
      { maxGuests: 20, weekdayPrice: 300, weekendPrice: 300 },
    ],
  },
  amenities: [],
  photos: [],
  description: { sr: '', en: '' },
  rules: { partiesAllowed: true, petsAllowed: false, smokingAllowed: false, checkInTime: '14:00', checkOutTime: '11:00' },
  location: { address: '' },
};

// 13 Nov 2026 is a Friday
const day = (d: number) => new Date(2026, 10, d);

describe('price by everyone there that day', () => {
  it('people that day can go up to the daytime limit, not only the beds', () => {
    expect(guestLimit(getBookables(house)[0])).toBe(30);
    expect(pricedByDay(house)).toBe(true);
    expect(dayLimitOf(house)).toBe(30);
  });

  it('picks the level for everyone there; sleeping is not charged extra', () => {
    expect(calculateTotalPrice(house, day(13), day(14), 8).total).toBe(250);
    expect(calculateTotalPrice(house, day(13), day(14), 12).total).toBe(300);
    expect(calculateTotalPrice(house, day(13), day(14), 20).total).toBe(300);
    expect(calculateTotalPrice(house, day(13), day(14), 25).total).toBe(400);
    // Two nights: each night/day at its level
    expect(calculateTotalPrice(house, day(13), day(15), 20).total).toBe(600);
  });

  it('a booking for 25 people is fine, 31 is too many', () => {
    expect(checkSelection(house, [{ id: 'whole', guests: 25, partyGuests: 0 }])).toBeNull();
    expect(checkSelection(house, [{ id: 'whole', guests: 31, partyGuests: 0 }])).toEqual({ code: 'guests', unit: '', max: 30 });
    expect(quoteSelection(house, day(13), day(14), [{ id: 'whole', guests: 25, partyGuests: 0 }]).total).toBe(400);
  });

  it('cards and search show the cheapest level and take groups up to the daytime limit', () => {
    expect(getLowestNightlyPrice(house)).toBe(250);
    expect(groupOption(house, 18)?.weekdayPrice).toBe(300);
    expect(quoteStay(house, day(13), day(14), 30)?.total).toBe(400);
  });

  it('without day pricing the same house is priced by who sleeps (old behaviour)', () => {
    const old = { ...house, dayPricing: false };
    expect(guestLimit(getBookables(old)[0])).toBe(12);
    expect(pricedByDay(old)).toBe(false);
    expect(checkSelection(old, [{ id: 'whole', guests: 20, partyGuests: 0 }])).toEqual({ code: 'guests', unit: '', max: 12 });
    // 20-people level is above the beds, so 12 people pay the house price
    expect(calculateTotalPrice(old, day(13), day(14), 12).total).toBe(400);
  });

  it('day pricing is ignored when the daytime limit is not above the beds', () => {
    expect(guestLimit(getBookables({ ...house, dayCapacity: undefined })[0])).toBe(12);
  });

  it('works for a unit too', () => {
    const withUnits: House = {
      ...house,
      units: [
        {
          id: 'u1',
          name: 'Kuća',
          capacity: 6,
          dayCapacity: 20,
          dayPricing: true,
          weekdayPrice: 200,
          weekendPrice: 200,
          tiers: [{ maxGuests: 10, weekdayPrice: 120, weekendPrice: 120 }],
          rules: house.rules,
          partyPrices: [],
        },
      ],
    };
    expect(suggestSelection(withUnits, 15)).toEqual([{ id: 'u1', guests: 15, partyGuests: 0 }]);
    expect(quoteStay(withUnits, day(13), day(14), 8)?.total).toBe(120);
    expect(quoteStay(withUnits, day(13), day(14), 15)?.total).toBe(200);
    expect(dayLimitOf(withUnits)).toBe(20);
  });
});
