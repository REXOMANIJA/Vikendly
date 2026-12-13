import { calculateTotalPrice, getBookables, getPartyPrice, isWeekendDay, quoteStay } from '@/lib/pricing';
import type { House } from '@/types';

// 13 Nov 2026 is a Friday, 15 Nov a Sunday, 16 Nov a Monday
const day = (d: number) => new Date(2026, 10, d);

const base: House = {
  id: 'sw',
  slug: 'sw',
  name: 'Nedelja',
  destinationId: 'tara',
  categoryIds: [],
  capacity: 4,
  pricing: { weekdayPrice: 50, weekendPrice: 80, minNights: 1 },
  amenities: [],
  photos: [],
  description: { sr: '', en: '' },
  rules: { partiesAllowed: true, petsAllowed: false, smokingAllowed: false, checkInTime: '14:00', checkOutTime: '11:00' },
  location: { address: '' },
};
const sunday = (h: House): House => ({ ...h, pricing: { ...h.pricing, sundayWeekend: true } });

describe('weekend price on Sunday', () => {
  it('normally only Friday and Saturday nights are weekend nights', () => {
    const stay = calculateTotalPrice(base, day(13), day(16), 2);
    expect(stay.weekendNights).toBe(2);
    expect(stay.total).toBe(80 + 80 + 50);
    expect(isWeekendDay(day(15))).toBe(false);
  });

  it('with the option, Sunday night is a weekend night too', () => {
    const stay = calculateTotalPrice(sunday(base), day(13), day(16), 2);
    expect(stay.weekendNights).toBe(3);
    expect(stay.total).toBe(240);
    // Monday stays a weekday
    expect(calculateTotalPrice(sunday(base), day(16), day(17), 2).total).toBe(50);
  });

  it('a party on a Sunday gets the weekend price at a venue with the option', () => {
    const venue: House = {
      ...base,
      capacity: 0,
      units: [
        {
          id: 'u1',
          name: 'Celo imanje – 12 sati',
          capacity: 0,
          dayCapacity: 1000,
          weekdayPrice: 0,
          weekendPrice: 0,
          partyOnly: true,
          partyPrices: [{ maxGuests: 1000, weekdayPrice: 470, weekendPrice: 590 }],
          rules: base.rules,
        },
      ],
    } as House;
    const [b] = getBookables(venue);
    expect(getPartyPrice(b, 30, isWeekendDay(day(15), b.pricing), day(15))).toBe(470);
    const [bs] = getBookables(sunday(venue));
    expect(isWeekendDay(day(15), bs.pricing)).toBe(true);
    expect(getPartyPrice(bs, 30, isWeekendDay(day(15), bs.pricing), day(15))).toBe(590);
    expect(quoteStay(sunday(venue), day(15), day(16), 30)?.total).toBe(590);
    expect(quoteStay(venue, day(15), day(16), 30)?.total).toBe(470);
  });
});
