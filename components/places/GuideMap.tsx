'use client';

import { useEffect, useRef } from 'react';
import { useLocale } from 'next-intl';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { MAP_STYLE_URL, applyVikendlyLook, mapTexts } from '@/lib/map-style';

/**
 * A point on a guide map. `kind`: a place (orange dot; `main` = bigger, main attraction), a house
 * (green house pin) or the page's own place (`focus`, big orange pin).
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

const HOUSE_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-5v-5h-4v5H5a1 1 0 0 1-1-1Z" fill="#fff"/></svg>';

/** A trail path drawn as a line ([lng, lat] points, lib/routes.ts) */
export type GuideRoute = { id: string; lines: [number, number][][] };

/**
 * Map on the destination and place pages (same look as the house page, lib/map-style.ts):
 * the guide's places, trail lines and the houses nearby. Tapping a point shows its name and a link.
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

  useEffect(() => {
    if (!box.current) return;
    const shown: GuidePoint[] = JSON.parse(pointsKey);
    const map = new maplibregl.Map({
      container: box.current,
      style: MAP_STYLE_URL,
      center: shown.length ? [shown[0].lng, shown[0].lat] : [20.4, 44.0],
      zoom: 10,
      minZoom: 5,
      maxZoom: 16,
      cooperativeGestures: true,
      locale: mapTexts(locale),
      attributionControl: { compact: true },
      dragRotate: false,
      pitchWithRotate: false,
    });
    map.touchZoomRotate.disableRotation();
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-left');
    const lines: GuideRoute[] = JSON.parse(routesKey);
    map.on('load', () => {
      applyVikendlyLook(map, locale);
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

    for (const p of shown) {
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.setAttribute('aria-label', p.name);
      if (p.kind === 'house') {
        pin.className = 'vk-guide-house';
        pin.innerHTML = HOUSE_SVG;
      } else if (p.kind === 'focus') {
        pin.className = 'vk-guide-focus';
      } else {
        pin.className = p.main ? 'vk-place-pin is-main' : 'vk-place-pin';
      }
      const body =
        (p.label ? `<span class="vk-pop-place">${escape(p.label)}</span>` : '') +
        `<strong class="vk-pop-name">${escape(p.name)}</strong>` +
        (p.detail ? `<span class="vk-pop-price">${escape(p.detail)}</span>` : '');
      const photo = p.photo ? `<img src="${escape(p.photo)}" alt="" title="${escape(p.photoCredit ?? '')}" class="vk-pop-photo" loading="lazy" />` : '';
      const html = p.href
        ? `<a href="${escape(p.href)}" class="vk-pop">${photo}<span class="vk-pop-body">${body}<span class="vk-pop-link">${escape(openLabel)} →</span></span></a>`
        : `<span class="vk-pop">${photo}<span class="vk-pop-body">${body}</span></span>`;
      new maplibregl.Marker({ element: pin, anchor: p.kind === 'place' ? 'center' : 'bottom' })
        .setLngLat([p.lng, p.lat])
        .setPopup(new maplibregl.Popup({ offset: 14, maxWidth: '240px' }).setHTML(html))
        .addTo(map);
    }

    const routePoints = lines.flatMap((r) => r.lines.flat());
    if (shown.length === 1 && routePoints.length === 0) map.jumpTo({ center: [shown[0].lng, shown[0].lat], zoom: 12 });
    else if (shown.length + routePoints.length > 1) {
      const bounds = new maplibregl.LngLatBounds();
      for (const p of shown) bounds.extend([p.lng, p.lat]);
      for (const p of routePoints) bounds.extend(p);
      map.fitBounds(bounds, { padding: { top: 60, bottom: 30, left: 40, right: 40 }, maxZoom: 13, animate: false });
    }

    return () => map.remove();
  }, [pointsKey, routesKey, openLabel, locale]);

  return <div ref={box} role="region" aria-label={label} className="isolate h-full w-full" />;
}
