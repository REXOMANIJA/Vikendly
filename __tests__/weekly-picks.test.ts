import { seasonPoints, weeklyPicks } from '@/lib/weekly-picks';
import type { House } from '@/types';

const rules = { partiesAllowed: false, petsAllowed: true, smokingAllowed: false, checkInTime: '15:00', checkOutTime: '11:00' };

function house(id: string, extra: Partial<House> = {}): House {
  return {
    id, slug: id, name: id, destinationId: `d-${id}`, categoryIds: [], capacity: 6,
    pricing: { weekdayPrice: 80, weekendPrice: 100, minNights: 1 },
    amenities: [], photos: ['/a.jpg'], description: { sr: '', en: '' }, rules, location: { address: '' },
    ...extra,
  };
}
const many = (n: number, extra: Partial<House> = {}) => Array.from({ length: n }, (_, i) => house(`h${i}`, extra));
const ids = (houses: House[]) => houses.map((h) => h.id);
/** Wednesday of the nth week */
const week = (n: number) => new Date(2027, 0, 6 + n * 7, 12);

describe('weekly picks for the homepage', () => {
  it('stays the same from Saturday to Friday and changes completely the week after', () => {
    const houses = many(20);
    const saturday = ids(weeklyPicks(houses, 6, new Date(2027, 1, 6, 1)));
    expect(saturday).toHaveLength(6);
    expect(ids(weeklyPicks(houses, 6, new Date(2027, 1, 12, 23)))).toEqual(saturday);
    const next = ids(weeklyPicks(houses, 6, new Date(2027, 1, 13, 1)));
    expect(next.filter((id) => saturday.includes(id))).toEqual([]);
  });

  it('gives every house a turn, also the ones with a weak listing', () => {
    const houses = [...many(15, { amenities: ['fireplace', 'sauna', 'hot_tub'], verifiedAt: '2026-10-01' }), ...many(15).map((h) => ({ ...h, id: `weak-${h.id}` }))];
    const seen = new Set<string>();
    for (let w = 0; w < 10; w++) ids(weeklyPicks(houses, 6, week(w))).forEach((id) => seen.add(id));
    expect(seen.size).toBe(30);
  });

  it('shows at most two houses from one destination when there are others', () => {
    const houses = [...many(10, { destinationId: 'tara' }), ...['a', 'b', 'c', 'd'].map((id) => house(id))];
    expect(weeklyPicks(houses, 6, week(0)).filter((h) => h.destinationId === 'tara')).toHaveLength(2);
  });

  it('leaves out houses that cannot be booked for just the weekend', () => {
    const houses = [
      house('ok'),
      house('three-nights', { pricing: { weekdayPrice: 80, weekendPrice: 100, minNights: 3 } }),
      house('no-price', { pricing: { weekdayPrice: 0, weekendPrice: 0, minNights: 1 } }),
      house('no-photos', { photos: [] }),
      house('venue', {
        capacity: 0,
        units: [{ id: 'u', name: 'Sala', capacity: 0, dayCapacity: 50, partyOnly: true, weekdayPrice: 0, weekendPrice: 0, rules, partyPrices: [{ maxGuests: 50, weekdayPrice: 300, weekendPrice: 400 }] }],
      }),
    ];
    expect(ids(weeklyPicks(houses, 6, week(0)))).toEqual(['ok']);
  });

  it('a house added during the week does not change that week', () => {
    const houses = many(20);
    const before = ids(weeklyPicks(houses, 6, week(3)));
    const added = [...houses, house('new', { createdAt: week(3).toISOString() })];
    expect(ids(weeklyPicks(added, 6, week(3)))).toEqual(before);
  });

  it('still fills the row when there are few houses', () => {
    expect(weeklyPicks(many(7), 6, week(5))).toHaveLength(6);
    expect(weeklyPicks([], 6, week(5))).toEqual([]);
  });

  it('likes a fireplace in January and a pool in July', () => {
    const fire = { amenities: ['fireplace'] };
    const pool = { amenities: ['pool'] };
    expect(seasonPoints(fire, new Date(2027, 0, 8))).toBeGreaterThan(seasonPoints(pool, new Date(2027, 0, 8)));
    expect(seasonPoints(pool, new Date(2027, 6, 9))).toBeGreaterThan(seasonPoints(fire, new Date(2027, 6, 9)));
  });
});
