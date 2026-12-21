import type { House } from '@/types';
import { checkSelection } from '@/lib/booking';
import { quoteStay } from '@/lib/pricing';

const d = (day: number) => new Date(2026, 10, day); // November 2026; 13th is a Friday
const rules = { partiesAllowed: false, petsAllowed: false, smokingAllowed: false, checkInTime: '13:00', checkOutTime: '10:00' };

// Like Kuća za odmor Lipa: the parts are offers of the same whole house
const house: House = {
  id: 'h1',
  slug: 'lipa',
  name: 'Lipa',
  destinationId: 'beograd',
  categoryIds: [],
  capacity: 8,
  pricing: { weekdayPrice: 250, weekendPrice: 400, minNights: 1 },
  amenities: [],
  photos: [],
  description: { sr: '', en: '' },
  rules,
  location: { address: '' },
  units: [
    { id: 'stay', name: 'Kuća sa noćenjem', capacity: 8, weekdayPrice: 250, weekendPrice: 400, rules, partyPrices: [] },
    { id: 'small', name: 'Mala soba', capacity: 2, weekdayPrice: 50, weekendPrice: 50, rules, partyPrices: [] },
    {
      id: 'day', name: 'Dnevni najam', capacity: 0, dayCapacity: 30, weekdayPrice: 0, weekendPrice: 0,
      rules: { ...rules, partiesAllowed: true }, partyOnly: true,
      partyPrices: [{ maxGuests: 30, weekdayPrice: 450, weekendPrice: 450 }],
    },
  ],
};

describe('one offer per booking', () => {
  it('refuses two offers in one request only when the house is one-offer', () => {
    const two = [
      { id: 'stay', guests: 6, partyGuests: 0 },
      { id: 'day', guests: 0, partyGuests: 20 },
    ];
    expect(checkSelection({ ...house, oneOffer: true }, two)).toEqual({ code: 'oneOffer' });
    expect(checkSelection(house, two)).toBeNull();
    expect(checkSelection({ ...house, oneOffer: true }, [two[0]])).toBeNull();
  });

  it('quotes search with a single offer, never a combination', () => {
    // 9 people: units together would fit (8 + 2), one offer alone can't – still priced on the biggest
    expect(quoteStay(house, d(16), d(17), 9)!.units).toEqual(['Kuća sa noćenjem', 'Mala soba']);
    expect(quoteStay({ ...house, oneOffer: true }, d(16), d(17), 9)!.units).toEqual(['Kuća sa noćenjem']);
    // 2 people: the small room alone is cheapest either way
    expect(quoteStay({ ...house, oneOffer: true }, d(16), d(17), 2)!.units).toEqual(['Mala soba']);
  });
});
