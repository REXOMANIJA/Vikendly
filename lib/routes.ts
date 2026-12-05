/**
 * Trail paths for the guide (places of kind "trail"). A path is a list of lines, each a list of
 * [lng, lat] points (GeoJSON MultiLineString order). It comes from OpenStreetMap (a marked hiking
 * route, licence ODbL: credit "© OpenStreetMap") or from a GPX file the team recorded itself.
 */

import { distanceKm } from '@/lib/places';

export type RouteLines = [number, number][][];

/** Most points we keep per trail: plenty for a map, small enough for a page */
export const MAX_ROUTE_POINTS = 1500;

const round = (n: number) => Math.round(n * 1e5) / 1e5;
const validPoint = (lng: number, lat: number) =>
  Number.isFinite(lng) && Number.isFinite(lat) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

/** Points of a GPX file: track points, otherwise route points. Empty when there are none. */
export function parseGpx(text: string): RouteLines {
  const lines: RouteLines = [];
  const read = (block: string, tag: 'trkpt' | 'rtept') => {
    const points: [number, number][] = [];
    for (const m of block.matchAll(new RegExp(`<${tag}\\b([^>]*)>`, 'g'))) {
      const lat = Number(/\blat\s*=\s*["']([^"']+)["']/.exec(m[1])?.[1]);
      const lng = Number(/\blon\s*=\s*["']([^"']+)["']/.exec(m[1])?.[1]);
      if (validPoint(lng, lat)) points.push([round(lng), round(lat)]);
    }
    return points;
  };
  for (const seg of text.match(/<trkseg\b[\s\S]*?<\/trkseg>/g) ?? []) {
    const points = read(seg, 'trkpt');
    if (points.length > 1) lines.push(points);
  }
  if (lines.length === 0) {
    for (const rte of text.match(/<rte\b[\s\S]*?<\/rte>/g) ?? []) {
      const points = read(rte, 'rtept');
      if (points.length > 1) lines.push(points);
    }
  }
  return lines;
}

type OsmElement =
  | { type: 'node'; id: number; lat: number; lon: number }
  | { type: 'way'; id: number; nodes: number[] }
  | { type: 'relation'; id: number; members: { type: string; ref: number; role: string }[] };

/**
 * The ways of an OpenStreetMap route relation as lines, from the API answer of
 * /api/0.6/relation/<id>/full.json. Ways touching end to start are joined into one line.
 */
export function osmRelationToLines(data: { elements?: OsmElement[] }, relationId: number): RouteLines {
  const elements = data.elements ?? [];
  const nodes = new Map<number, [number, number]>();
  const ways = new Map<number, number[]>();
  for (const e of elements) {
    if (e.type === 'node') nodes.set(e.id, [round(e.lon), round(e.lat)]);
    else if (e.type === 'way') ways.set(e.id, e.nodes);
  }
  const relation = elements.find((e): e is Extract<OsmElement, { type: 'relation' }> => e.type === 'relation' && e.id === relationId);
  if (!relation) return [];

  const lines: RouteLines = [];
  for (const member of relation.members) {
    if (member.type !== 'way') continue;
    const ids = ways.get(member.ref);
    if (!ids) continue;
    const points = ids.map((id) => nodes.get(id)).filter((p): p is [number, number] => Boolean(p));
    if (points.length < 2) continue;
    const last = lines[lines.length - 1];
    const same = (a: [number, number], b: [number, number]) => a[0] === b[0] && a[1] === b[1];
    if (last && same(last[last.length - 1], points[0])) last.push(...points.slice(1));
    else if (last && same(last[last.length - 1], points[points.length - 1])) last.push(...points.slice(0, -1).reverse());
    else lines.push(points);
  }
  return lines;
}

/** Length of the path in km */
export function routeLengthKm(lines: RouteLines): number {
  let km = 0;
  for (const line of lines) {
    for (let i = 1; i < line.length; i++) {
      km += distanceKm({ lng: line[i - 1][0], lat: line[i - 1][1] }, { lng: line[i][0], lat: line[i][1] });
    }
  }
  return Math.round(km * 10) / 10;
}

/** Keeps at most `max` points in all, evenly spaced, always with each line's first and last point */
export function simplifyRoute(lines: RouteLines, max = MAX_ROUTE_POINTS): RouteLines {
  const total = lines.reduce((sum, l) => sum + l.length, 0);
  if (total <= max) return lines;
  const step = total / max;
  return lines
    .map((line) => {
      const keep = Math.max(2, Math.round(line.length / step));
      if (keep >= line.length) return line;
      return Array.from({ length: keep }, (_, i) => line[Math.round((i * (line.length - 1)) / (keep - 1))]);
    })
    .filter((l) => l.length > 1);
}

/** A relation id from "123456", "r123456" or an openstreetmap.org/relation/123456 link */
export function osmRelationId(input: string): number | null {
  const text = input.trim();
  const m = /openstreetmap\.org\/relation\/(\d+)/i.exec(text) ?? /^r?(\d{1,12})$/i.exec(text);
  return m ? Number(m[1]) : null;
}

/** The first point of the path, used as the trail's pin when it has none yet */
export const routeStart = (lines: RouteLines) => (lines[0]?.[0] ? { lng: lines[0][0][0], lat: lines[0][0][1] } : null);
