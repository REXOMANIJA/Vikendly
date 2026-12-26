import type { House } from '@/types';
import { fitsGroup, holidayPrice } from '@/lib/pricing';

const rules = { partiesAllowed: false, petsAllowed: false, smokingAllowed: false, checkInTime: '14:00', checkOutTime: '10:00' };
const base: House = {
  id: 'h', slug: 'h', name: 'H', destinationId: 'tara', categoryIds: [], capacity: 4,
  pricing: { weekdayPrice: 50, weekendPrice: 70, minNights: 1 },
  amenities: [], photos: [], description: { sr: '', en: '' }, rules, location: { address: '' },
};
const checkIn = new Date(2026, 11, 30);
const checkOut = new Date(2027, 0, 2);
const eve = { firstNight: '2026-12-31', lastNight: '2026-12-31' };

describe('holiday offer price', () => {
  it('is the average night of the stay', () => {
    // Wed €50, New Year's Eve €150, Fri €70
    const house: House = { ...base, pricing: { ...base.pricing, specials: [{ ...eve, price: 150 }] } };
    expect(holidayPrice(house, checkIn, checkOut)!.price).toBe(90);
  });

  it('follows the group size when the listing has units', () => {
    const unit = { weekdayPrice: 60, weekendPrice: 60, rules, partyPrices: [] };
    const house: House = { ...base, capacity: 8, units: [{ id: 'a', name: 'A', capacity: 4, ...unit }, { id: 'b', name: 'B', capacity: 4, ...unit }] };
    expect(holidayPrice(house, checkIn, checkOut, 2)!.price).toBe(60);
    expect(holidayPrice(house, checkIn, checkOut, 6)!.price).toBe(120);
    expect(fitsGroup(house, 8)).toBe(true);
    expect(fitsGroup(house, 9)).toBe(false);
    expect(fitsGroup({ ...house, oneOffer: true }, 6)).toBe(false);
  });

  it("uses a venue's New Year's Eve price, not the ordinary one of the arrival day", () => {
    const venue: House = {
      ...base, capacity: 0,
      units: [{
        id: 'v', name: 'Sala', capacity: 0, dayCapacity: 85, partyOnly: true, weekdayPrice: 0, weekendPrice: 0, rules,
        partyPrices: [{ maxGuests: 45, weekdayPrice: 500, weekendPrice: 500 }, { maxGuests: 85, weekdayPrice: 700, weekendPrice: 700 }],
        specials: [{ ...eve, price: 700, maxGuests: 45 }, { ...eve, price: 900, maxGuests: 85 }],
      }],
    };
    expect(holidayPrice(venue, checkIn, checkOut)!.price).toBe(700);
    expect(holidayPrice(venue, checkIn, checkOut, 60)!.price).toBe(900);
    expect(fitsGroup(venue, 85)).toBe(true);
    expect(fitsGroup(venue, 86)).toBe(false);
  });
});
