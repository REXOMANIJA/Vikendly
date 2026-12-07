'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { LngLatBounds, Marker, Popup } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { createMap, mapFallbackTexts, pinOffset, startView } from '@/lib/map-style';
import MapUnavailable from '@/components/maps/MapUnavailable';

/**
 * A point on a guide map. `kind`: a place (orange dot; `main` = bigger, main attraction), a house
 * (green house pin) or the page's own place (`focus`, big orange pin with its name next to it).
 */
export type GuidePoint = {
  id: string;
  kind: 'place' | 'house' | 'focus';
  main?: boolean;
  lat: number;
  lng: number;
  name: string;
  /** Small line above the name, e.g. "Vidikovac" or "Tara" */
  label?: string;
  /** Line under the name, e.g. "oko 20 min od centra" or "od €60 / noć" */
  detail?: string;
  href?: string;
  photo?: string;
  /** Author + licence of the photo, shown when hovering it */
  photoCredit?: string;
};

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Pins are drawn as one upright shape whose tip is the exact point (no CSS rotation: MapLibre
 * moves markers with a CSS transform, and a rotated marker drifts away from its spot) */
const HOUSE_PIN =
  '<svg viewBox="0 0 32 40" aria-hidden="true">' +
  '<path d="M16 38.5S29.5 26 29.5 15.5a13.5 13.5 0 0 0-27 0C2.5 26 16 38.5 16 38.5Z" fill="#1a3c34" stroke="#fff" stroke-width="2.5"/>' +
  '<path d="M9.5 16.5 16 10.8l6.5 5.7v6.3a.8.8 0 0 1-.8.8h-3.8v-4.2h-3.8v4.2h-3.8a.8.8 0 0 1-.8-.8Z" fill="#fff"/>' +
  '</svg>';
const FOCUS_PIN =
  '<svg viewBox="0 0 44 56" aria-hidden="true">' +
  '<path d="M22 54s18-17.3 18-31A18 18 0 0 0 4 23c0 13.7 18 31 18 31Z" fill="#e07a5f" stroke="#fff" stroke-width="3"/>' +
  '<path d="m22 12.5 3 6.4 7 .8-5.2 4.8 1.4 6.9L22 27.9l-6.2 3.5 1.4-6.9-5.2-4.8 7-.8Z" fill="#fff"/>' +
  '</svg>';

/** A trail path drawn as a line ([lng, lat] points, lib/routes.ts) */
export type GuideRoute = { id: string; lines: [number, number][][] };

/** Straight-line distance in km */
function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/**
 * Map on the destination and place pages (same look as the house page, lib/map-style.ts):
 * the guide's places, trail lines and the houses nearby. Tapping a point shows its name and a link.
 * On a place page the map opens close around that place (its name always shown next to the big
 * orange pin) with what's right around it; the rest shows when you zoom out.
 */
export default function GuideMap({
  points,
  routes = [],
  openLabel,
  label,
}: {
  points: GuidePoint[];
  routes?: GuideRoute[];
  openLabel: string;
  label: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const locale = useLocale();
  const pointsKey = JSON.stringify(points);
  const routesKey = JSON.stringify(routes);
  const [failed, setFailed] = useState(false);
  const focus = points.find((p) => p.kind === 'focus');

  useEffect(() => {
    if (!box.current) return;
    const shown: GuidePoint[] = JSON.parse(pointsKey);
    const lines: GuideRoute[] = JSON.parse(routesKey);
    const main = shown.find((p) => p.kind === 'focus');
    const map = createMap(box.current, locale, {
      center: main ? [main.lng, main.lat] : shown.length ? [shown[0].lng, shown[0].lat] : [20.4, 44.0],
      zoom: 12,
      fullscreen: true,
    });
    if (!map) {
      setFailed(true);
      return;
    }

    map.on('load', () => {
      // Trails: a white edge under an orange line, so they show on any background
      if (lines.length === 0) return;
      map.addSource('vk-routes', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: lines.map((r) => ({ type: 'Feature', properties: { id: r.id }, geometry: { type: 'MultiLineString', coordinates: r.lines } })),
        },
      });
      map.addLayer({ id: 'vk-routes-edge', type: 'line', source: 'vk-routes', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#ffffff', 'line-width': 6 } });
      map.addLayer({ id: 'vk-routes', type: 'line', source: 'vk-routes', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#a84b2e', 'line-width': 3.5, 'line-dasharray': [2, 1.2] } });
    });

    // Houses and places first, the page's own place last so it sits on top
    const ordered = [...shown.filter((p) => p.kind !== 'focus'), ...shown.filter((p) => p.kind === 'focus')];
    for (const p of ordered) {
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.setAttribute('aria-label', p.name);
      let offset = pinOffset(0, 10);
      if (p.kind === 'house') {
        pin.className = 'vk-guide-house';
        pin.innerHTML = HOUSE_PIN;
        offset = pinOffset(40);
      } else if (p.kind === 'focus') {
        pin.className = 'vk-guide-focus';
        pin.innerHTML = `${FOCUS_PIN}<span class="vk-guide-focus-name">${escape(p.name)}</span>`;
        offset = pinOffset(56, 22);
      } else {
        pin.className = p.main ? 'vk-place-pin is-main' : 'vk-place-pin';
        offset = p.main ? 14 : 11;
      }
      const body =
        (p.label ? `<span class="vk-pop-place">${escape(p.label)}</span>` : '') +
        `<strong class="vk-pop-name">${escape(p.name)}</strong>` +
        (p.detail ? `<span class="vk-pop-price">${escape(p.detail)}</span>` : '');
      const photo = p.photo ? `<img src="${escape(p.photo)}" alt="" title="${escape(p.photoCredit ?? '')}" class="vk-pop-photo" loading="lazy" />` : '';
      const html = p.href
        ? `<a href="${escape(p.href)}" class="vk-pop">${photo}<span class="vk-pop-body">${body}<span class="vk-pop-link">${escape(openLabel)} →</span></span></a>`
        : `<span class="vk-pop">${photo}<span class="vk-pop-body">${body}</span></span>`;
      new Marker({ element: pin, anchor: p.kind === 'place' ? 'center' : 'bottom' })
        .setLngLat([p.lng, p.lat])
        .setPopup(new Popup({ offset, maxWidth: '240px' }).setHTML(html))
        .addTo(map);
    }

    // Starting view
    const reset = mapFallbackTexts(locale).reset;
    const routePoints = lines.flatMap((r) => r.lines.flat());
    const padding = { top: 70, bottom: 30, left: 60, right: 60 };
    if (main) {
      // A place page: the place itself, its trail, and the few closest points (up to ~8 km)
      const bounds = new LngLatBounds([main.lng, main.lat], [main.lng, main.lat]);
      for (const p of routePoints) bounds.extend(p);
      const others = shown
        .filter((p) => p !== main)
        .map((p) => ({ p, d: km(main, p) }))
        .filter(({ d }) => d <= 8)
        .sort((a, b) => a.d - b.d)
        .slice(0, 4);
      // Each point also mirrored around the place, so the place stays in the middle of the map
      for (const { p } of others) {
        bounds.extend([p.lng, p.lat]);
        bounds.extend([2 * main.lng - p.lng, 2 * main.lat - p.lat]);
      }
      if (routePoints.length === 0 && others.length === 0) startView(map, { center: [main.lng, main.lat], zoom: 13 }, reset);
      else startView(map, { bounds, padding: { top: 70, bottom: 40, left: 70, right: 70 }, maxZoom: 14 }, reset);
    } else if (shown.length === 1 && routePoints.length === 0) {
      startView(map, { center: [shown[0].lng, shown[0].lat], zoom: 12 }, reset);
    } else if (shown.length + routePoints.length > 1) {
      const bounds = new LngLatBounds();
      for (const p of shown) bounds.extend([p.lng, p.lat]);
      for (const p of routePoints) bounds.extend(p);
      startView(map, { bounds, padding, maxZoom: 13 }, reset);
    }

    return () => map.remove();
  }, [pointsKey, routesKey, openLabel, locale]);

  if (failed) {
    const at = focus ?? points.find((p) => p.kind === 'place');
    return <MapUnavailable locale={locale} link={at ? { lat: at.lat, lng: at.lng, zoom: 14 } : undefined} />;
  }
  return <div ref={box} role="region" aria-label={label} className="isolate h-full w-full" />;
}
