/**
 * "Mesta" – places worth seeing (viewpoints, peaks, rivers, trails…), and the rules that decide
 * which ones show on a house page and how far away they are. Shared by the public site and the
 * admin (the admin shows which houses a place reaches).
 *
 * Travel times come from real roads and paths when they have been measured (OpenRouteService,
 * computed in the admin on save and stored in `travel_times`, see lib/travel-times.ts). Until a
 * pair is measured – or when no road reaches the pin – they are estimated from the straight-line
 * distance, with detour factors for winding hill roads. Either way the site says "oko" / "about".
 */

export const PLACE_KINDS = [
  'viewpoint',
  'peak',
  'river',
  'beach',
  'lake',
  'waterfall',
  'cave',
  'canyon',
  'nature',
  'monastery',
  'monument',
  'fortress',
  'village',
  'spa',
  'trail',
  'ski',
] as const;
export type PlaceKind = (typeof PLACE_KINDS)[number];

/** 3 = main attraction, 2 = worth seeing, 1 = local spot */
export type PlaceImportance = 1 | 2 | 3;

export type Place = {
  id: string;
  slug: string;
  name: { sr: string; en: string };
  kind: PlaceKind;
  importance: PlaceImportance;
  lat: number;
  lng: number;
  description: { sr: string; en: string };
  destinationId: string | null;
  imageUrl: string | null;
  imageCredit: string;
  linkUrl: string;
  /** Trails: length of the path in km (the path itself is loaded only where a map draws it) */
  routeKm: number | null;
  /** 'osm:<relation id>' or 'gpx'; '' = no path */
  routeSource: string;
};

export type TravelMode = 'walk' | 'car';
type LatLng = { lat: number; lng: number };

/** How far by car each importance is shown (minutes) */
export const CAR_LIMIT: Record<PlaceImportance, number> = { 3: 60, 2: 30, 1: 15 };

// Straight line → real way (paths and roads wind) and average speeds in km/h
const WALK = { detour: 1.25, speed: 4.5, maxKm: 2.5 };
const CAR = { detour: 1.5, speed: 40 };
/** A measured walk up to this long (km along the path) is shown "on foot", a longer one by car */
export const WALK_ROUTE_MAX_KM = 3.5;

/** Times measured along real roads and paths (null = no route found that way) */
export type MeasuredTrip = {
  carMinutes: number | null;
  carKm: number | null;
  walkMinutes: number | null;
  walkKm: number | null;
};
/** Measured trips by `tripKey(from, to)` */
export type TravelTimes = Map<string, MeasuredTrip>;

/** The key of a trip from one pin to another (pins rounded to ~1 m, so a moved pin is a new trip) */
export const tripKey = (from: LatLng, to: LatLng) =>
  `${from.lat.toFixed(5)},${from.lng.toFixed(5)}>${to.lat.toFixed(5)},${to.lng.toFixed(5)}`;

/**
 * Google Maps directions to a point, from wherever the visitor is (their phone's location).
 * No origin on purpose: the site never gives directions from a house.
 */
export function directionsUrl(to: LatLng, mode?: TravelMode): string {
  const params = new URLSearchParams({ api: '1', destination: `${to.lat},${to.lng}` });
  if (mode) params.set('travelmode', mode === 'walk' ? 'walking' : 'driving');
  return `https://www.google.com/maps/dir/?${params}`;
}

/** Straight-line distance in km between two points */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Rounded the way people say it: 1–9 min exact (at least 1), then to 5 min */
const roundMinutes = (m: number) => (m < 10 ? Math.max(1, Math.round(m)) : Math.round(m / 5) * 5);
const minutes = (km: number, mode: { detour: number; speed: number }) => roundMinutes(((km * mode.detour) / mode.speed) * 60);

/**
 * The easiest way to get there and about how long it takes: on foot when it's close, otherwise
 * by car. Null when it's too far for this place's importance.
 */
export function travelTo(from: LatLng, place: Pick<Place, 'lat' | 'lng' | 'importance'>, times?: TravelTimes) {
  const trip = travelBetween(from, place, times);
  return trip.mode === 'car' && trip.minutes > CAR_LIMIT[place.importance] ? null : trip;
}

/** `km` is always the straight-line distance (for sorting); `measured` = along real roads */
export type Trip = { mode: TravelMode; minutes: number; km: number; measured?: boolean };

/** How you'd get from one point to another and about how long it takes, however far */
export function travelBetween(from: LatLng, to: LatLng, times?: TravelTimes): Trip {
  const km = distanceKm(from, to);
  const real = times?.get(tripKey(from, to));
  if (real) {
    if (real.walkMinutes != null && real.walkKm != null && real.walkKm <= WALK_ROUTE_MAX_KM) {
      return { mode: 'walk', minutes: roundMinutes(real.walkMinutes), km, measured: true };
    }
    if (real.carMinutes != null) return { mode: 'car', minutes: roundMinutes(real.carMinutes), km, measured: true };
  }
  if (km <= WALK.maxKm) return { mode: 'walk', minutes: minutes(km, WALK), km };
  return { mode: 'car', minutes: minutes(km, CAR), km };
}

export type NearbyPlace = Place & Trip;

/** Walking distance first (it's closer, even if the walk takes longer than a short drive), then by time */
const byTrip = (a: Trip, b: Trip) => Number(a.mode === 'car') - Number(b.mode === 'car') || a.minutes - b.minutes;

/**
 * Places shown on a house page: closest first; when two are about as close, the more important
 * one first. `limit` keeps the list short.
 */
export function nearbyPlaces(
  from: { lat?: number; lng?: number },
  places: Place[],
  limit = 12,
  times?: TravelTimes,
): NearbyPlace[] {
  if (from.lat == null || from.lng == null) return [];
  const origin = { lat: from.lat, lng: from.lng };
  return places
    .map((p) => {
      const trip = travelTo(origin, p, times);
      return trip ? { ...p, ...trip } : null;
    })
    .filter((p): p is NearbyPlace => p !== null)
    .sort((a, b) => byTrip(a, b) || b.importance - a.importance || a.km - b.km)
    .slice(0, limit);
}

/** Lowercase, no Serbian letters, words split by single spaces and padded (" banjska stena ") */
const plainWords = (text: string) =>
  ` ${text
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()} `;

/**
 * The house's own "Udaljenosti" lines without the ones about a place the automatic "Šta je u
 * blizini" list already shows (with a measured time), so the page doesn't give two different times
 * for the same viewpoint. A line is dropped when it names one of those places, in either language;
 * "Drvengrad (Mećavnik)" matches a line with "Drvengrad" or "Mećavnik". Restaurants, shops and
 * anything else the guide doesn't know stay.
 */
export function linesNotInNearby(lines: string[], shown: Pick<Place, 'name'>[]): string[] {
  const names = shown.flatMap((p) =>
    [p.name.sr, p.name.en].flatMap((name) => {
      const inBrackets = name.match(/\(([^)]*)\)/)?.[1];
      return [name, name.replace(/\([^)]*\)/g, ''), inBrackets ?? ''];
    }),
  )
    .map(plainWords)
    .filter((name) => name.trim().length >= 4);
  return lines.filter((line) => {
    const text = plainWords(line);
    return !names.some((name) => text.includes(name));
  });
}

// ───────────── Guide pages ─────────────

/**
 * Where a destination's places are timed from: its centre set in the admin, otherwise the middle
 * of its houses. Undefined when there is neither.
 */
export function destinationCentre(
  destination: { location?: LatLng },
  houses: { location: { lat?: number; lng?: number } }[],
): LatLng | undefined {
  if (destination.location) return destination.location;
  const pins = houses
    .map((h) => h.location)
    .filter((l): l is LatLng => l.lat != null && l.lng != null);
  if (pins.length === 0) return undefined;
  return {
    lat: pins.reduce((sum, p) => sum + p.lat, 0) / pins.length,
    lng: pins.reduce((sum, p) => sum + p.lng, 0) / pins.length,
  };
}

/**
 * Places on a destination's guide page: the ones the admin linked to it, plus every place close
 * enough to its centre for its importance (main sights up to ~60 min, local spots ~15 min).
 * Main attractions first, then the closest.
 */
export function placesForDestination(
  destinationId: string,
  centre: LatLng | undefined,
  places: Place[],
  times?: TravelTimes,
): (Place & Trip)[] {
  return places
    .map((p) => {
      if (centre) {
        const trip = travelTo(centre, p, times);
        if (trip) return { ...p, ...trip };
        if (p.destinationId === destinationId) return { ...p, ...travelBetween(centre, p, times) };
        return null;
      }
      return p.destinationId === destinationId ? { ...p, mode: 'car' as TravelMode, minutes: 0, km: 0 } : null;
    })
    .filter((p): p is Place & Trip => p !== null)
    .sort((a, b) => b.importance - a.importance || a.minutes - b.minutes || a.km - b.km);
}

/** Houses that show this place under "Šta je u blizini", closest first */
export function housesNearPlace<H extends { location: { lat?: number; lng?: number } }>(
  place: Place,
  houses: H[],
  times?: TravelTimes,
): { house: H; trip: Trip }[] {
  return houses
    .map((house) => {
      const { lat, lng } = house.location;
      const trip = lat != null && lng != null ? travelTo({ lat, lng }, place, times) : null;
      return trip ? { house, trip } : null;
    })
    .filter((x): x is { house: H; trip: Trip } => x !== null)
    .sort((a, b) => byTrip(a.trip, b.trip) || a.trip.km - b.trip.km);
}

/** The closest houses to a point, up to an hour's drive, whatever the place's importance */
export function closestHouses<H extends { location: { lat?: number; lng?: number } }>(
  to: LatLng,
  houses: H[],
  limit = 6,
  times?: TravelTimes,
): { house: H; trip: Trip }[] {
  return houses
    .map((house) => {
      const { lat, lng } = house.location;
      return lat != null && lng != null ? { house, trip: travelBetween({ lat, lng }, to, times) } : null;
    })
    .filter((x): x is { house: H; trip: Trip } => x !== null && x.trip.minutes <= 60)
    .sort((a, b) => a.trip.km - b.trip.km)
    .slice(0, limit);
}

/** Other places worth combining with this one on the same trip */
export function placesNearPlace(place: Place, places: Place[], limit = 6, times?: TravelTimes): NearbyPlace[] {
  return nearbyPlaces(place, places.filter((p) => p.id !== place.id), limit, times);
}

/** The text in the visitor's language, Serbian when there's no English */
export const localized = (text: { sr: string; en: string }, locale: string) =>
  (locale === 'en' && text.en.trim()) || text.sr;
