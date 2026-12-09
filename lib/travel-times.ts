/**
 * Real travel times from OpenRouteService (openrouteservice.org, free plan: roads and paths from
 * OpenStreetMap). Used only by the admin: after a house, place or destination is saved, every trip
 * the site may show (house / destination centre / place → place) that isn't stored yet is measured
 * and saved in `travel_times` (migration 0035). The site then reads them (lib/data.ts) and the
 * rules in lib/places.ts prefer them over the straight-line estimate.
 *
 * Needs ORS_API_KEY (server only, never NEXT_PUBLIC_). Free plan: 500 matrix requests a day,
 * 40 a minute, 3,500 origin × destination pairs per request – one full pass needs a handful.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { destinationCentre, distanceKm, tripKey, WALK_ROUTE_MAX_KM } from '@/lib/places';

type LatLng = { lat: number; lng: number };

/** Places further than this in a straight line are never shown, so they are not measured */
export const CANDIDATE_KM = 45;
/** Walking is measured only this close (a longer walk is shown by car anyway) */
export const WALK_CANDIDATE_KM = Math.min(3, WALK_ROUTE_MAX_KM);
/** OpenRouteService: sources × destinations per matrix request */
export const MAX_PAIRS = 3500;

export type NeededTrip = { key: string; from: LatLng; to: LatLng; walk: boolean };
export type Batch = { sources: LatLng[]; destinations: LatLng[]; trips: NeededTrip[] };

const pinKey = (p: LatLng) => `${p.lat.toFixed(5)},${p.lng.toFixed(5)}`;
const round5 = (p: LatLng): LatLng => ({ lat: Math.round(p.lat * 1e5) / 1e5, lng: Math.round(p.lng * 1e5) / 1e5 });

/** Every trip from an origin to a place close enough to ever be shown (not a pin to itself) */
export function neededTrips(origins: LatLng[], targets: LatLng[]): NeededTrip[] {
  const trips = new Map<string, NeededTrip>();
  for (const from of origins) {
    for (const to of targets) {
      const km = distanceKm(from, to);
      if (km < 0.01 || km > CANDIDATE_KM) continue;
      const key = tripKey(from, to);
      if (!trips.has(key)) trips.set(key, { key, from: round5(from), to: round5(to), walk: km <= WALK_CANDIDATE_KM });
    }
  }
  return [...trips.values()];
}

/** Groups trips into matrix requests: several origins × the places they need, at most `maxPairs` pairs */
export function planBatches(trips: NeededTrip[], maxPairs = MAX_PAIRS): Batch[] {
  const byOrigin = new Map<string, NeededTrip[]>();
  for (const trip of trips) {
    const k = pinKey(trip.from);
    byOrigin.set(k, [...(byOrigin.get(k) ?? []), trip]);
  }
  const batches: Batch[] = [];
  let sources: LatLng[] = [];
  let destinations = new Map<string, LatLng>();
  let batchTrips: NeededTrip[] = [];
  const flush = () => {
    if (sources.length > 0) batches.push({ sources, destinations: [...destinations.values()], trips: batchTrips });
    sources = [];
    destinations = new Map();
    batchTrips = [];
  };
  for (const group of byOrigin.values()) {
    const merged = new Map(destinations);
    for (const t of group) merged.set(pinKey(t.to), t.to);
    if (sources.length > 0 && (sources.length + 1) * merged.size > maxPairs) {
      flush();
      for (const t of group) destinations.set(pinKey(t.to), t.to);
    } else {
      destinations = merged;
    }
    sources.push(group[0].from);
    batchTrips.push(...group);
  }
  flush();
  return batches;
}

type Matrix = { durations?: (number | null)[][]; distances?: (number | null)[][] };

class OrsError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function orsMatrix(profile: 'driving-car' | 'foot-walking', batch: Batch, apiKey: string): Promise<Matrix> {
  const { sources, destinations } = batch;
  const response = await fetch(`https://api.heigit.org/openrouteservice/v2/matrix/${profile}`, {
    method: 'POST',
    headers: { Authorization: apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      locations: [...sources, ...destinations].map((p) => [p.lng, p.lat]),
      sources: sources.map((_, i) => i),
      destinations: destinations.map((_, i) => sources.length + i),
      metrics: ['duration', 'distance'],
      units: 'km',
    }),
    cache: 'no-store',
  }).catch(() => null);
  if (!response) throw new OrsError(0, 'OpenRouteService se ne javlja.');
  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new OrsError(response.status, text.slice(0, 300));
  }
  return (await response.json()) as Matrix;
}

/** Minutes and km of each trip in a batch, read from a matrix answer (null = no route) */
export function readMatrix(batch: Batch, matrix: Matrix): Map<string, { minutes: number | null; km: number | null }> {
  const row = new Map(batch.sources.map((p, i) => [pinKey(p), i]));
  const col = new Map(batch.destinations.map((p, i) => [pinKey(p), i]));
  const out = new Map<string, { minutes: number | null; km: number | null }>();
  for (const trip of batch.trips) {
    const i = row.get(pinKey(trip.from));
    const j = col.get(pinKey(trip.to));
    const seconds = i == null || j == null ? null : matrix.durations?.[i]?.[j] ?? null;
    const km = i == null || j == null ? null : matrix.distances?.[i]?.[j] ?? null;
    out.set(trip.key, { minutes: seconds == null ? null : Math.round((seconds / 60) * 10) / 10, km: km == null ? null : Math.round(km * 100) / 100 });
  }
  return out;
}

export type TravelUpdate =
  | { ok: true; measured: number; remaining: number; total: number; removed: number }
  | { ok: false; reason: 'no-key' | 'missing-table' | 'limit' | 'error'; error: string };

const MISSING = ['42P01', 'PGRST205'];

/** All keys stored in travel_times (read in pages: the API returns at most 1,000 rows at once) */
async function storedKeys(supabase: SupabaseClient): Promise<Set<string> | { code?: string; message: string }> {
  const keys = new Set<string>();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from('travel_times').select('key').order('key').range(from, from + 999);
    if (error) return error;
    for (const r of data as { key: string }[]) keys.add(r.key);
    if (data.length < 1000) return keys;
  }
}

/**
 * Measures every trip the site may show that isn't stored yet, and forgets trips nobody needs any
 * more (a pin moved, a place was deleted). At most `maxRequests` calls to OpenRouteService; the rest
 * waits for the next save or the button in admin → Mesta (`remaining`).
 */
export async function updateTravelTimes(supabase: SupabaseClient, { maxRequests = 30 } = {}): Promise<TravelUpdate> {
  const apiKey = process.env.ORS_API_KEY?.trim();
  if (!apiKey) return { ok: false, reason: 'no-key', error: 'Nije podešen ključ ORS_API_KEY (OpenRouteService).' };

  const [houses, destinations, places] = await Promise.all([
    supabase.from('houses').select('lat, lng, destination_id, is_published').not('lat', 'is', null).not('lng', 'is', null),
    supabase.from('destinations').select('id, lat, lng'),
    supabase.from('places').select('lat, lng').eq('is_published', true),
  ]);
  const loadError = houses.error ?? destinations.error ?? places.error;
  if (loadError) return { ok: false, reason: 'error', error: loadError.message };

  const housePins = houses.data as { lat: number; lng: number; destination_id: string; is_published: boolean }[];
  const placePins = places.data as LatLng[];
  // Destination centres exactly as the guide page works them out (set in admin, or the middle of its houses)
  const centres = (destinations.data as { id: string; lat: number | null; lng: number | null }[])
    .map((d) =>
      destinationCentre(
        { location: d.lat != null && d.lng != null ? { lat: d.lat, lng: d.lng } : undefined },
        housePins.filter((h) => h.is_published && h.destination_id === d.id).map((h) => ({ location: h })),
      ),
    )
    .filter((c): c is LatLng => c !== undefined);

  const needed = neededTrips([...housePins, ...centres, ...placePins], placePins);
  const stored = await storedKeys(supabase);
  if (!(stored instanceof Set)) {
    return MISSING.includes(stored.code ?? '')
      ? { ok: false, reason: 'missing-table', error: 'Prvo pokrenite migraciju 0035_travel_times.sql u Supabase-u.' }
      : { ok: false, reason: 'error', error: stored.message };
  }

  // Forget trips nobody needs any more
  const neededKeys = new Set(needed.map((t) => t.key));
  const stale = [...stored].filter((k) => !neededKeys.has(k));
  for (let i = 0; i < stale.length; i += 100) {
    const { error } = await supabase.from('travel_times').delete().in('key', stale.slice(i, i + 100));
    if (error) return { ok: false, reason: 'error', error: error.message };
  }

  const missing = needed.filter((t) => !stored.has(t.key));
  let requests = 0;
  let measured = 0;
  try {
    for (const batch of planBatches(missing)) {
      const walking = batch.trips.filter((t) => t.walk);
      if (requests + (walking.length > 0 ? 2 : 1) > maxRequests) break;
      const car = readMatrix(batch, await orsMatrix('driving-car', batch, apiKey));
      requests++;
      const walk = new Map<string, { minutes: number | null; km: number | null }>();
      for (const walkBatch of planBatches(walking)) {
        for (const [k, v] of readMatrix(walkBatch, await orsMatrix('foot-walking', walkBatch, apiKey))) walk.set(k, v);
        requests++;
      }
      const rows = batch.trips.map((t) => ({
        key: t.key,
        car_minutes: car.get(t.key)?.minutes ?? null,
        car_km: car.get(t.key)?.km ?? null,
        walk_minutes: walk.get(t.key)?.minutes ?? null,
        walk_km: walk.get(t.key)?.km ?? null,
        computed_at: new Date().toISOString(),
      }));
      for (let i = 0; i < rows.length; i += 500) {
        const { error } = await supabase.from('travel_times').upsert(rows.slice(i, i + 500));
        if (error) return { ok: false, reason: 'error', error: error.message };
      }
      measured += rows.length;
    }
  } catch (e) {
    if (e instanceof OrsError) {
      if (e.status === 429) {
        return { ok: false, reason: 'limit', error: `OpenRouteService: dostignut je limit zahteva (izmereno ${measured}). Pokušajte ponovo za minut, ili sutra ako je potrošen dnevni limit.` };
      }
      if (e.status === 401 || e.status === 403) {
        return { ok: false, reason: 'error', error: 'OpenRouteService ne prihvata ključ ORS_API_KEY. Proverite ga.' };
      }
      return { ok: false, reason: 'error', error: `OpenRouteService greška ${e.status || ''}: ${e.message}`.trim() };
    }
    throw e;
  }
  return { ok: true, measured, remaining: missing.length - measured, total: needed.length, removed: stale.length };
}
