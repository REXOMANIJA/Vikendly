import {
  Map as MapLibreMap,
  NavigationControl,
  FullscreenControl,
  getVersion,
  setWorkerUrl,
  type ExpressionSpecification,
  type IControl,
  type LngLatBoundsLike,
  type MapOptions,
  type PopupOptions,
} from 'maplibre-gl';

// MapLibre's background helper is served from public/maplibre/ (scripts/copy-map-worker.cjs)
if (typeof window !== 'undefined') setWorkerUrl(`/maplibre/worker-${getVersion()}.mjs`);

/**
 * Look of every map on the site: OpenFreeMap's simple light "Positron" map (free, no key, allowed
 * for commercial sites), recoloured to Vikendly's colours and with place names in Latin only.
 * Data © OpenMapTiles, © OpenStreetMap contributors (shown in the map corner).
 */
export const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';

/**
 * Hills and canyons as soft shading (free open elevation tiles on AWS, no key). Without it a
 * viewpoint or a mountain is just a dot on a flat beige page.
 */
const TERRAIN_TILES = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
const TERRAIN_CREDIT = '<a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener">Terrain: Mapzen</a>';

const COLOURS: Record<string, Record<string, string>> = {
  background: { 'background-color': '#f5f1e8' },
  landuse_residential: { 'fill-color': '#efe8da' },
  park: { 'fill-color': '#e2ead6' },
  landcover_wood: { 'fill-color': '#dce7d2' },
  water: { 'fill-color': '#c4dde6' },
  waterway: { 'line-color': '#b5d4df' },
  building: { 'fill-color': '#e9e1d2', 'fill-outline-color': '#ddd2bf' },
  highway_minor: { 'line-color': '#ffffff' },
  highway_major_casing: { 'line-color': '#e2d7c3' },
  highway_major_inner: { 'line-color': '#ffffff' },
  highway_motorway_casing: { 'line-color': '#e0c9b5' },
  highway_motorway_inner: { 'line-color': '#fbeee4' },
};

/** Map control texts in Serbian (English uses MapLibre's own) */
export function mapTexts(locale: string): Record<string, string> | undefined {
  if (locale === 'en') return undefined;
  return {
    'CooperativeGesturesHandler.WindowsHelpText': 'Držite Ctrl i okrećite točkić miša da uvećate mapu',
    'CooperativeGesturesHandler.MacHelpText': 'Držite ⌘ i okrećite točkić miša da uvećate mapu',
    'CooperativeGesturesHandler.MobileHelpText': 'Pomerajte mapu sa dva prsta',
    'NavigationControl.ZoomIn': 'Uvećaj',
    'NavigationControl.ZoomOut': 'Umanji',
    'FullscreenControl.Enter': 'Mapa preko celog ekrana',
    'FullscreenControl.Exit': 'Izađi iz celog ekrana',
    'Popup.Close': 'Zatvori',
  };
}

/** Texts of the box shown when a browser can't draw maps, and of the "back to start" button */
export function mapFallbackTexts(locale: string) {
  return locale === 'en'
    ? { title: 'The map can’t be shown in this browser', text: 'Your browser or device doesn’t support interactive maps (WebGL).', open: 'Open on OpenStreetMap', reset: 'Back to the starting view' }
    : { title: 'Mapa ne može da se prikaže u ovom pregledaču', text: 'Vaš pregledač ili uređaj ne podržava interaktivne mape (WebGL).', open: 'Otvori na OpenStreetMap', reset: 'Vrati na početni prikaz' };
}

let webgl2: boolean | undefined;
/** Can this browser draw our maps? (MapLibre needs WebGL2; older phones and some locked-down PCs lack it) */
export function canShowMaps(): boolean {
  if (webgl2 !== undefined) return webgl2;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    webgl2 = !!gl;
    // Give the test context back at once: browsers allow only a few at a time
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    webgl2 = false;
  }
  return webgl2;
}

/**
 * Creates a map in the site's look, or returns null when the browser can't draw it (the caller
 * then shows a plain box instead, so the page never crashes). Rotation and tilt are off: the map
 * always has north up, so pins and labels stay where they belong.
 */
export function createMap(
  container: HTMLElement,
  locale: string,
  options: Omit<MapOptions, 'container' | 'style'> & { fullscreen?: boolean }
): MapLibreMap | null {
  if (!canShowMaps()) return null;
  const { fullscreen, ...rest } = options;
  let map: MapLibreMap;
  try {
    map = new MapLibreMap({
      container,
      style: MAP_STYLE_URL,
      minZoom: 5,
      maxZoom: 16,
      // Scrolling the page doesn't move the map: two fingers on phones, Ctrl + wheel on computers
      cooperativeGestures: true,
      locale: mapTexts(locale),
      attributionControl: { compact: true, customAttribution: TERRAIN_CREDIT },
      dragRotate: false,
      pitchWithRotate: false,
      maxPitch: 0,
      ...rest,
    });
  } catch {
    webgl2 = false;
    return null;
  }
  map.touchZoomRotate.disableRotation();
  map.keyboard.disableRotation();
  map.addControl(new NavigationControl({ showCompass: false }), 'top-left');
  if (fullscreen) map.addControl(new FullscreenControl(), 'top-right');
  map.on('load', () => applyVikendlyLook(map, locale));
  return map;
}

/**
 * Popup offset for a pin standing on its point (anchor "bottom", `height` px tall): the popup opens
 * above the pin's head, or just under its tip when there's no room above.
 */
export function pinOffset(height: number, halfWidth = 16): PopupOptions['offset'] {
  const up = -height - 2;
  return {
    center: [0, -height / 2],
    top: [0, 4],
    'top-left': [0, 4],
    'top-right': [0, 4],
    bottom: [0, up],
    'bottom-left': [0, up],
    'bottom-right': [0, up],
    left: [halfWidth + 2, -height / 2],
    right: [-halfWidth - 2, -height / 2],
  };
}

/** A small button under the zoom buttons that brings the map back to where it started */
export class ResetViewControl implements IControl {
  private box?: HTMLDivElement;
  constructor(
    private readonly label: string,
    private readonly view: () => void
  ) {}
  onAdd() {
    this.box = document.createElement('div');
    this.box.className = 'maplibregl-ctrl maplibregl-ctrl-group';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'vk-map-reset';
    button.title = this.label;
    button.setAttribute('aria-label', this.label);
    button.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7.5"/></svg>';
    button.addEventListener('click', () => this.view());
    this.box.appendChild(button);
    return this.box;
  }
  onRemove() {
    this.box?.remove();
  }
}

/** Shows `bounds` (or a centre + zoom) now, and the reset button goes back to the same view */
export function startView(
  map: MapLibreMap,
  view: { bounds: LngLatBoundsLike; padding: number | { top: number; bottom: number; left: number; right: number }; maxZoom: number } | { center: [number, number]; zoom: number },
  resetLabel: string
) {
  const go = (animate: boolean) => {
    if ('bounds' in view) map.fitBounds(view.bounds, { padding: view.padding, maxZoom: view.maxZoom, animate });
    else if (animate) map.flyTo({ center: view.center, zoom: view.zoom });
    else map.jumpTo({ center: view.center, zoom: view.zoom });
  };
  go(false);
  map.addControl(new ResetViewControl(resetLabel, () => go(true)), 'top-left');
}

/** Call once the style has loaded ("load" event). Place names follow the site language. */
export function applyVikendlyLook(map: MapLibreMap, locale: string) {
  // Small maps (phones): map credits fold into the "i" button, one tap shows them
  if (map.getContainer().clientWidth < 500) {
    map.getContainer().querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
  }
  // Serbian: Latin-script Serbian names ("Srbija", "Beograd"); English: English names
  const name: ExpressionSpecification =
    locale === 'en'
      ? ['coalesce', ['get', 'name_en'], ['get', 'name:latin'], ['get', 'name']]
      : ['coalesce', ['get', 'name:sr-Latn'], ['get', 'name:latin'], ['get', 'name']];
  for (const [layer, paint] of Object.entries(COLOURS)) {
    if (!map.getLayer(layer)) continue;
    for (const [property, value] of Object.entries(paint)) {
      map.setPaintProperty(layer, property as Parameters<MapLibreMap['setPaintProperty']>[1], value);
    }
  }
  const layers = map.getStyle().layers ?? [];
  for (const layer of layers) {
    // Road number signs: just empty boxes at this scale
    if (layer.id.includes('shield')) {
      map.setLayoutProperty(layer.id, 'visibility', 'none');
      continue;
    }
    if (layer.type !== 'symbol' || !map.getLayoutProperty(layer.id, 'text-field')) continue;
    // Serbian places are in OpenStreetMap in Cyrillic; the site is in Latin script
    map.setLayoutProperty(layer.id, 'text-field', name);
    if (layer.id.startsWith('label_')) {
      map.setPaintProperty(layer.id, 'text-color', '#3d4a45');
      map.setPaintProperty(layer.id, 'text-halo-color', '#f5f1e8');
    }
  }

  // Hill shading, under roads, rivers' lines and names (above land and woods)
  if (!map.getSource('vk-terrain')) {
    map.addSource('vk-terrain', { type: 'raster-dem', tiles: [TERRAIN_TILES], encoding: 'terrarium', tileSize: 256, maxzoom: 14 });
    const before = layers.find((l) => l.type === 'line' || l.type === 'symbol' || l.id === 'building')?.id;
    map.addLayer(
      {
        id: 'vk-hillshade',
        type: 'hillshade',
        source: 'vk-terrain',
        paint: {
          'hillshade-shadow-color': '#4f5d52',
          'hillshade-highlight-color': '#fffaf0',
          'hillshade-accent-color': '#6b7a6e',
          'hillshade-exaggeration': ['interpolate', ['linear'], ['zoom'], 6, 0.25, 11, 0.4, 15, 0.3],
        },
      },
      before
    );
  }
}
