import fs from 'fs';
import path from 'path';
import {
  destinationCentre,
  directionsUrl,
  distanceKm,
  housesNearPlace,
  linesNotInNearby,
  localized,
  nearbyPlaces,
  placesForDestination,
  PLACE_KINDS,
  travelTo,
  type Place,
} from '@/lib/places';
import { placeIcons } from '@/components/places/place-icons';
import sr from '@/locales/sr/common.json';
import en from '@/locales/en/common.json';

// A house on Tara (near Kaluđerske bare) and points at known distances from it
const house = { lat: 43.9, lng: 19.5 };
/** A point `km` east of the house (1° of longitude ≈ 80.2 km at this latitude) */
const east = (km: number) => ({ lat: house.lat, lng: house.lng + km / (111.32 * Math.cos((house.lat * Math.PI) / 180)) });

const place = (id: string, km: number, importance: 1 | 2 | 3, extra: Partial<Place> = {}): Place => ({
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
  ...extra,
});

describe('distance and travel time', () => {
  it('measures straight-line distance', () => {
    expect(distanceKm(house, east(10))).toBeCloseTo(10, 1);
    // Belgrade – Novi Sad is about 70 km in a straight line
    expect(distanceKm({ lat: 44.8125, lng: 20.4612 }, { lat: 45.2671, lng: 19.8335 })).toBeGreaterThan(65);
  });

  it('walks when close, drives otherwise (no bike)', () => {
    expect(travelTo(house, { ...east(1), importance: 1 })).toMatchObject({ mode: 'walk', minutes: 15 });
    expect(travelTo(house, { ...east(5), importance: 1 })).toMatchObject({ mode: 'car', minutes: 10 });
    expect(travelTo(house, { ...east(12), importance: 2 })).toMatchObject({ mode: 'car', minutes: 25 });
  });

  it('shows farther places only when they are important enough', () => {
    // ~10 km → ~25 min by car: too far for a local spot (15 min), fine for "worth seeing" (30)
    expect(travelTo(house, { ...east(10), importance: 1 })).toBeNull();
    expect(travelTo(house, { ...east(10), importance: 2 })).not.toBeNull();
    // ~25 km → ~55 min: only a main attraction (60)
    expect(travelTo(house, { ...east(25), importance: 2 })).toBeNull();
    expect(travelTo(house, { ...east(25), importance: 3 })?.minutes).toBeLessThanOrEqual(60);
    expect(travelTo(house, { ...east(40), importance: 3 })).toBeNull();
  });

  it('links to Google Maps directions from where the visitor is', () => {
    expect(directionsUrl({ lat: 43.9, lng: 19.5 }, 'walk')).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=43.9%2C19.5&travelmode=walking',
    );
    expect(directionsUrl({ lat: 43.9, lng: 19.5 })).not.toContain('origin');
  });

  it('rounds times the way people say them', () => {
    expect(travelTo(house, { ...east(0.05), importance: 1 })?.minutes).toBe(1);
    expect(travelTo(house, { ...east(18), importance: 3 })!.minutes % 5).toBe(0);
  });
});

describe('places near a house', () => {
  const places = [
    place('far-local', 10, 1),
    place('big-sight', 25, 3),
    place('beach', 1.5, 1, { kind: 'beach' }),
    place('trail', 6, 2, { kind: 'trail' }),
  ];

  it('lists reachable places, closest first, and leaves out the rest', () => {
    expect(nearbyPlaces(house, places).map((p) => p.id)).toEqual(['beach', 'trail', 'big-sight']);
  });

  it('is empty for a house without a pin and respects the limit', () => {
    expect(nearbyPlaces({}, places)).toEqual([]);
    expect(nearbyPlaces(house, places, 1)).toHaveLength(1);
  });

  it('uses Serbian when there is no English text', () => {
    expect(localized({ sr: 'Vidikovac', en: '' }, 'en')).toBe('Vidikovac');
    expect(localized({ sr: 'Vidikovac', en: 'Viewpoint' }, 'en')).toBe('Viewpoint');
    expect(localized({ sr: 'Vidikovac', en: 'Viewpoint' }, 'sr')).toBe('Vidikovac');
  });
});

describe('house distance lines next to the nearby list', () => {
  const shown = [
    { name: { sr: 'Vidikovac Banjska stena', en: 'Banjska Stena viewpoint' } },
    { name: { sr: 'Drvengrad (Mećavnik)', en: 'Drvengrad (Mećavnik)' } },
    { name: { sr: 'Zaovinsko jezero', en: 'Zaovine Lake' } },
  ];

  it('drops lines about places the list already shows, keeps the rest', () => {
    const lines = [
      'Restoran Nagramak – 250 m (donosi obroke)',
      'Vidikovac Banjska stena – 11 km (25 min)',
      'Drvengrad, Mokra Gora – 19 km (45 min)',
      'ZAOVINSKO JEZERO – 9 km',
      'Mitrovac, info centar NP Tara – 7 km (15 min)',
    ];
    expect(linesNotInNearby(lines, shown)).toEqual([
      'Restoran Nagramak – 250 m (donosi obroke)',
      'Mitrovac, info centar NP Tara – 7 km (15 min)',
    ]);
  });

  it('matches whole words only and works for English lines', () => {
    expect(linesNotInNearby(['Zaovine Lake – 9 km', 'Mećavnikova kafana'], shown)).toEqual(['Mećavnikova kafana']);
    expect(linesNotInNearby(['Restoran – 1 km'], [])).toEqual(['Restoran – 1 km']);
  });
});

describe('place kinds', () => {
  it('have an icon and a Serbian and English label each', () => {
    for (const kind of PLACE_KINDS) {
      expect(placeIcons[kind]).toBeTruthy();
      expect((sr.places.kinds as Record<string, string>)[kind]).toBeTruthy();
      expect((en.places.kinds as Record<string, string>)[kind]).toBeTruthy();
    }
    expect(Object.keys(sr.places.kinds).sort()).toEqual([...PLACE_KINDS].sort());
    expect(Object.keys(en.places.kinds).sort()).toEqual([...PLACE_KINDS].sort());
  });

  it('match the list the database allows', () => {
    const sql = fs.readFileSync(path.join(__dirname, '../supabase/migrations/0032_places.sql'), 'utf8');
    const allowed = sql.match(/kind in \(([\s\S]*?)\)\)/)![1].match(/'([a-z]+)'/g)!.map((s) => s.slice(1, -1));
    expect(allowed.sort()).toEqual([...PLACE_KINDS].sort());
  });
});

describe('destination guide', () => {
  const places = [
    place('main-far', 25, 3), // ~55 min: a main sight, in the guide
    place('local-far', 10, 1), // ~20 min: too far for a local spot
    place('linked-far', 60, 1, { destinationId: 'tara' }), // far, but the admin linked it to Tara
    place('close', 1, 2),
  ];

  it('times places from the centre, or from the middle of the houses', () => {
    expect(destinationCentre({ location: { lat: 1, lng: 2 } }, [])).toEqual({ lat: 1, lng: 2 });
    expect(destinationCentre({}, [{ location: { lat: 43, lng: 19 } }, { location: { lat: 45, lng: 21 } }, { location: {} }])).toEqual({ lat: 44, lng: 20 });
    expect(destinationCentre({}, [{ location: {} }])).toBeUndefined();
  });

  it('lists main sights first, then the closest, plus places linked to it', () => {
    expect(placesForDestination('tara', house, places).map((p) => p.id)).toEqual(['main-far', 'close', 'linked-far']);
    // Without a centre only the linked places
    expect(placesForDestination('tara', undefined, places).map((p) => p.id)).toEqual(['linked-far']);
  });

  it('finds the houses a place shows on, closest first', () => {
    const houses = [
      { id: 'a', location: east(20) },
      { id: 'b', location: east(0.5) },
      { id: 'c', location: {} },
    ];
    const target = place('lake', 0, 2);
    expect(housesNearPlace(target, houses).map((x) => x.house.id)).toEqual(['b']);
    expect(housesNearPlace({ ...target, importance: 3 }, houses).map((x) => x.house.id)).toEqual(['b', 'a']);
  });
});
