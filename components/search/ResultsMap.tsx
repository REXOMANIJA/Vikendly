'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { LngLatBounds, Marker, Popup } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { MapPoint } from '@/lib/search';
import { createMap, mapFallbackTexts, pinOffset, startView } from '@/lib/map-style';
import MapUnavailable from '@/components/maps/MapUnavailable';

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const BOX = 'isolate h-[65vh] min-h-80 w-full overflow-hidden rounded-2xl ring-1 ring-primary/10 md:h-[70vh]';

/**
 * Search results on a map (same look as the house page, lib/map-style.ts). Each house is a price
 * pin; tapping it shows the photo, name, price and a link to the house. Loaded only when the guest
 * switches to "Mapa".
 */
export default function ResultsMap({ points, openLabel }: { points: MapPoint[]; openLabel: string }) {
  const box = useRef<HTMLDivElement>(null);
  const locale = useLocale();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!box.current) return;
    const map = createMap(box.current, locale, {
      center: points.length ? [points[0].lng, points[0].lat] : [20.4, 44.0],
      zoom: 7,
      minZoom: 4,
      fullscreen: true,
    });
    if (!map) {
      setFailed(true);
      return;
    }

    for (const p of points) {
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'vk-pin';
      pin.textContent = p.pin;
      pin.setAttribute('aria-label', p.name);
      const photo = p.photo ? `<img src="${escape(p.photo)}" alt="" class="vk-pop-photo" loading="lazy" />` : '';
      const popup = new Popup({ offset: pinOffset(30, 30), maxWidth: '240px', closeButton: true }).setHTML(
        `<a href="${escape(p.href)}" class="vk-pop">${photo}<span class="vk-pop-body">` +
          (p.place ? `<span class="vk-pop-place">${escape(p.place)}</span>` : '') +
          `<strong class="vk-pop-name">${escape(p.name)}</strong>` +
          `<span class="vk-pop-price">${escape(p.price)}</span>` +
          `<span class="vk-pop-link">${escape(openLabel)} →</span></span></a>`
      );
      new Marker({ element: pin, anchor: 'bottom' }).setLngLat([p.lng, p.lat]).setPopup(popup).addTo(map);
    }

    const reset = mapFallbackTexts(locale).reset;
    if (points.length === 1) startView(map, { center: [points[0].lng, points[0].lat], zoom: 11 }, reset);
    else if (points.length > 1) {
      const bounds = new LngLatBounds();
      for (const p of points) bounds.extend([p.lng, p.lat]);
      startView(map, { bounds, padding: { top: 60, bottom: 40, left: 60, right: 50 }, maxZoom: 11 }, reset);
    }

    return () => map.remove();
  }, [points, openLabel, locale]);

  if (failed) {
    return (
      <div className={BOX}>
        <MapUnavailable locale={locale} />
      </div>
    );
  }
  // "isolate" keeps the map's layers under the sticky header
  return <div ref={box} className={BOX} />;
}
