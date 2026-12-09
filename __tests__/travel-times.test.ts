import { nearbyPlaces, travelBetween, travelTo, tripKey, type Place, type TravelTimes } from '@/lib/places';
import { CANDIDATE_KM, neededTrips, planBatches, readMatrix, updateTravelTimes } from '@/lib/travel-times';

const house = { lat: 43.9, lng: 19.5 };
const east = (km: number) => ({ lat: house.lat, lng: house.lng + km / (111.32 * Math.cos((house.lat * Math.PI) / 180)) });

const place = (id: string, km: number, importance: 1 | 2 | 3): Place => ({
  id,
  slug: id,
  name: { sr: id, en: '' },
  kind: 'viewpoint',
  importance,
  ...east(km),
  description: { sr: '', en: '' },
  destinationId: null,
  imageUrl: null,
  imageCredit: '',
  linkUrl: '',
  routeKm: null,
  routeSource: '',
});

describe('measured travel times on the site', () => {
  it('uses the measured car time instead of the estimate', () => {
    const to = east(10);
    expect(travelBetween(house, to)).toMatchObject({ mode: 'car', minutes: 20 });
    const times: TravelTimes = new Map([[tripKey(house, to), { carMinutes: 13.4, carKm: 12, walkMinutes: null, walkKm: null }]]);
    expect(travelBetween(house, to, times)).toMatchObject({ mode: 'car', minutes: 15, measured: true });
  });

  it('walks only when the real path is short enough', () => {
    const to = east(2);
    const short: TravelTimes = new Map([[tripKey(house, to), { carMinutes: 6, carKm: 4, walkMinutes: 31, walkKm: 2.6 }]]);
    expect(travelBetween(house, to, short)).toMatchObject({ mode: 'walk', minutes: 30 });
    // A river in between: 6 km on foot, so by car
    const long: TravelTimes = new Map([[tripKey(house, to), { carMinutes: 8, carKm: 7, walkMinutes: 80, walkKm: 6 }]]);
    expect(travelBetween(house, to, long)).toMatchObject({ mode: 'car', minutes: 8 });
  });

  it('keeps the estimate when no road was found', () => {
    const to = east(5);
    const none: TravelTimes = new Map([[tripKey(house, to), { carMinutes: null, carKm: null, walkMinutes: null, walkKm: null }]]);
    expect(travelBetween(house, to, none)).toEqual(travelBetween(house, to));
  });

  it('decides what is shown with the measured time', () => {
    const p = place('lake', 8, 1); // estimate ~20 min: too far for a local spot (15)
    expect(travelTo(house, p)).toBeNull();
    const times: TravelTimes = new Map([[tripKey(house, p), { carMinutes: 12, carKm: 10, walkMinutes: null, walkKm: null }]]);
    expect(travelTo(house, p, times)).toMatchObject({ minutes: 10, measured: true });
    expect(nearbyPlaces(house, [p], 12, times).map((x) => x.id)).toEqual(['lake']);
  });

  it('treats a moved pin as a new trip', () => {
    expect(tripKey(house, east(3))).not.toBe(tripKey({ lat: house.lat + 0.001, lng: house.lng }, east(3)));
    expect(tripKey(house, east(3))).toBe(tripKey({ lat: house.lat + 1e-7, lng: house.lng }, east(3)));
  });
});

describe('measuring with OpenRouteService', () => {
  it('measures only places close enough to ever be shown, walking only when close', () => {
    const targets = [east(0), east(2), east(20), east(CANDIDATE_KM + 5)];
    const trips = neededTrips([house, east(20)], targets);
    // house → 2 km, 20 km (not itself, not the one 50 km away); 20 km pin → house, 2 km, 50 km (30 km), not itself
    expect(trips).toHaveLength(5);
    expect(trips.filter((t) => t.walk)).toHaveLength(1);
    // Same pair twice is measured once
    expect(neededTrips([house, house], [east(2)])).toHaveLength(1);
  });

  it('packs origins into requests of at most 3,500 pairs', () => {
    const origins = Array.from({ length: 30 }, (_, i) => ({ lat: 44 + i * 0.001, lng: 20 }));
    const targets = Array.from({ length: 80 }, (_, i) => ({ lat: 44.01, lng: 20.2 + i * 0.001 }));
    const trips = neededTrips(origins, targets);
    expect(trips).toHaveLength(30 * 80);
    const batches = planBatches(trips, 1000);
    for (const b of batches) expect(b.sources.length * b.destinations.length).toBeLessThanOrEqual(1000);
    expect(batches.flatMap((b) => b.trips)).toHaveLength(trips.length);
    expect(planBatches(trips)).toHaveLength(1);
  });

  it('reads minutes and km from the matrix answer', () => {
    const [batch] = planBatches(neededTrips([house], [east(5), east(10)]));
    const isFive = batch.destinations.map((d) => d.lng.toFixed(5) === east(5).lng.toFixed(5));
    const matrix = {
      durations: [isFive.map((five) => (five ? 600 : null))],
      distances: [isFive.map((five) => (five ? 7.123 : null))],
    };
    const result = readMatrix(batch, matrix);
    expect(result.get(tripKey(house, east(5)))).toEqual({ minutes: 10, km: 7.12 });
    expect(result.get(tripKey(house, east(10)))).toEqual({ minutes: null, km: null });
  });

  it('does nothing without a key', async () => {
    const before = process.env.ORS_API_KEY;
    delete process.env.ORS_API_KEY;
    const result = await updateTravelTimes({} as never);
    expect(result).toMatchObject({ ok: false, reason: 'no-key' });
    if (before !== undefined) process.env.ORS_API_KEY = before;
  });
});
