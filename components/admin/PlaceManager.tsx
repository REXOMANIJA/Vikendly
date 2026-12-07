'use client';

import { useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { EyeOff, FileUp, ImagePlus, Loader2, MapPin, Pencil, Plus, Route, Search, Star, Trash2 } from 'lucide-react';
import { createBrowserAdminClient } from '@/lib/supabase/browser';
import { slugify } from '@/lib/slug';
import { shrinkPhoto } from '@/lib/shrink-photo';
import { mapEmbedUrl } from '@/lib/maps';
import { CAR_LIMIT, PLACE_KINDS, travelTo, type PlaceImportance, type PlaceKind, type TravelMode } from '@/lib/places';
import { placeIcons } from '@/components/places/place-icons';
import { deletePlace, loadOsmRoute, resolveMapsLink, savePlace, type PlaceInput } from '@/app/admin/actions';
import { parseGpx, routeLengthKm, routeStart, simplifyRoute } from '@/lib/routes';
import type { AdminPlace, HousePin } from '@/lib/admin-data';

/** Serbian names of the kinds (the public site reads them from locales "places.kinds") */
const PLACE_KIND_LABELS: Record<PlaceKind, string> = {
  viewpoint: 'Vidikovac',
  peak: 'Vrh',
  river: 'Reka',
  beach: 'Plaža i kupalište',
  lake: 'Jezero',
  waterfall: 'Vodopad',
  cave: 'Pećina',
  canyon: 'Kanjon',
  nature: 'Priroda (park, rezervat, šuma)',
  monastery: 'Manastir i crkva',
  monument: 'Znamenitost (spomenik, muzej…)',
  fortress: 'Tvrđava',
  village: 'Etno selo',
  spa: 'Banja',
  trail: 'Staza (pešačka, biciklistička)',
  ski: 'Skijalište',
};

const IMPORTANCE: { value: PlaceImportance; title: string; text: string }[] = [
  { value: 3, title: 'Glavna atrakcija', text: `Vidi se kod kuća do ~${CAR_LIMIT[3]} min kolima. Npr. NP Tara, Uvac, Drvengrad.` },
  { value: 2, title: 'Vredno videti', text: `Do ~${CAR_LIMIT[2]} min kolima. Npr. vidikovac, manastir, vodopad.` },
  { value: 1, title: 'Lokalno', text: `Do ~${CAR_LIMIT[1]} min kolima. Npr. plažica, izvor, mala staza.` },
];

const MODE_LABEL: Record<TravelMode, string> = { walk: 'pešice', bike: 'biciklom', car: 'kolima' };

const input =
  'w-full h-11 px-3 rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-primary';
const area = 'w-full rounded-lg border border-gray-300 bg-white p-3 focus:outline-none focus:ring-2 focus:ring-primary';
const label = 'mb-1.5 block text-sm font-medium';

type Draft = Omit<PlaceInput, 'lat' | 'lng'> & { lat: number | null; lng: number | null; importance: PlaceImportance };

const empty = (): Draft => ({
  name_sr: '',
  name_en: '',
  kind: 'viewpoint',
  importance: 2,
  lat: null,
  lng: null,
  description_sr: '',
  description_en: '',
  destination_id: '',
  image_url: '',
  image_credit: '',
  link_url: '',
  is_published: true,
  route: null,
  route_source: '',
});

/** Houses this place shows on, closest first */
function reachedHouses(place: { lat: number | null; lng: number | null; importance: PlaceImportance }, houses: HousePin[]) {
  if (place.lat == null || place.lng == null) return [];
  const pin = { lat: place.lat, lng: place.lng, importance: place.importance };
  return houses
    .map((h) => ({ house: h, trip: travelTo(h, pin) }))
    .filter((x): x is { house: HousePin; trip: NonNullable<ReturnType<typeof travelTo>> } => x.trip !== null)
    .sort((a, b) => a.trip.minutes - b.trip.minutes);
}

export default function PlaceManager({
  places,
  houses,
  destinations,
}: {
  places: AdminPlace[];
  houses: HousePin[];
  destinations: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<Draft | null>(null);
  const [error, setError] = useState('');
  const [rowError, setRowError] = useState<{ id: string; message: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [mapLink, setMapLink] = useState('');
  const [finding, setFinding] = useState(false);
  const [osmLink, setOsmLink] = useState('');
  const [loadingRoute, setLoadingRoute] = useState(false);
  const gpxInput = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState('');
  const [pending, startTransition] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);
  const formTop = useRef<HTMLFormElement>(null);

  const destinationName = (id: string | null) => destinations.find((d) => d.id === id)?.name;

  const startNew = () => {
    setError('');
    setMapLink('');
    setEditing(empty());
  };
  const startEdit = (p: AdminPlace) => {
    setError('');
    setMapLink('');
    setEditing({
      id: p.id,
      name_sr: p.name.sr,
      name_en: p.name.en,
      kind: p.kind,
      importance: p.importance,
      lat: p.lat,
      lng: p.lng,
      description_sr: p.description.sr,
      description_en: p.description.en,
      destination_id: p.destinationId ?? '',
      image_url: p.imageUrl ?? '',
      image_credit: p.imageCredit,
      link_url: p.linkUrl,
      is_published: p.isPublished,
      route: p.route,
      route_source: p.routeSource,
    });
    requestAnimationFrame(() => formTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const findOnMap = async () => {
    if (!mapLink.trim() || !editing) return;
    setFinding(true);
    setError('');
    try {
      const result = await resolveMapsLink(mapLink);
      if (!result.ok) return setError(result.error);
      setEditing((d) => (d ? { ...d, lat: result.data.lat, lng: result.data.lng } : d));
      setMapLink('');
    } catch {
      setError('Lokacija nije pronađena. Pokušajte ponovo.');
    } finally {
      setFinding(false);
    }
  };

  // Trail path: from OpenStreetMap (server fetches it) or a GPX file (read here in the browser)
  const applyRoute = (lines: NonNullable<Draft['route']>, source: string) =>
    setEditing((d) => {
      if (!d) return d;
      const start = routeStart(lines);
      // A trail without a pin gets one at its start
      const pin = d.lat == null && start ? { lat: start.lat, lng: start.lng } : {};
      return { ...d, route: lines, route_source: source, ...pin };
    });

  const fromOsm = async () => {
    if (!osmLink.trim()) return;
    setLoadingRoute(true);
    setError('');
    try {
      const result = await loadOsmRoute(osmLink);
      if (!result.ok) return setError(result.error);
      applyRoute(result.data!.lines, result.data!.source);
      setOsmLink('');
    } catch {
      setError('Staza nije učitana. Pokušajte ponovo.');
    } finally {
      setLoadingRoute(false);
    }
  };

  const fromGpx = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    if (file.size > 15 * 1024 * 1024) return setError('GPX fajl je veći od 15 MB.');
    const lines = simplifyRoute(parseGpx(await file.text()));
    if (gpxInput.current) gpxInput.current.value = '';
    if (lines.length === 0) return setError('U ovom fajlu nema tačaka staze (GPX sa „trkpt“ ili „rtept“).');
    applyRoute(lines, 'gpx');
  };

  const upload = async (original: File | undefined) => {
    if (!original || !editing) return;
    setError('');
    if (original.size > 40 * 1024 * 1024) return setError('Slika je veća od 40 MB.');
    setUploading(true);
    try {
      const file = await shrinkPhoto(original);
      const supabase = createBrowserAdminClient();
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
      const path = `mesta/${slugify(editing.name_sr) || 'mesto'}-${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from('house-photos').upload(path, file, { cacheControl: '31536000', contentType: file.type });
      if (error) throw new Error(error.message);
      const { data } = supabase.storage.from('house-photos').getPublicUrl(path);
      setEditing((d) => (d ? { ...d, image_url: data.publicUrl } : d));
    } catch (e) {
      setError(`Otpremanje nije uspelo: ${(e as Error).message}`);
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    startTransition(async () => {
      const result = await savePlace(editing);
      if (!result.ok) return setError(result.error);
      setEditing(null);
      router.refresh();
    });
  };

  const remove = (p: AdminPlace) => {
    if (!confirm(`Obrisati mesto „${p.name.sr}“? Nestaće sa svih kuća u blizini.`)) return;
    setRowError(null);
    startTransition(async () => {
      const result = await deletePlace(p.id);
      if (!result.ok) return setRowError({ id: p.id, message: result.error });
      router.refresh();
    });
  };

  const reached = useMemo(() => (editing ? reachedHouses(editing, houses) : []), [editing, houses]);
  const shown = places.filter(
    (p) =>
      (!kindFilter || p.kind === kindFilter) &&
      (!query.trim() || `${p.name.sr} ${destinationName(p.destinationId) ?? ''}`.toLowerCase().includes(query.trim().toLowerCase())),
  );

  return (
    <>
      {!editing && (
        <button type="button" onClick={startNew}
          className="mb-6 inline-flex items-center gap-2 rounded-lg bg-accent-dark px-4 py-2.5 font-medium text-white hover:bg-primary">
          <Plus className="size-4" aria-hidden /> Novo mesto
        </button>
      )}

      {editing && (
        <form ref={formTop} onSubmit={save} className="mb-8 scroll-mt-6 space-y-6 rounded-2xl bg-white p-5 shadow-sm md:p-6">
          <h2 className="font-serif text-xl font-bold text-primary">{editing.id ? `Izmena: ${editing.name_sr}` : 'Novo mesto'}</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="place-name" className={label}>Naziv</label>
              <input id="place-name" className={input} required maxLength={80} placeholder="npr. Vidikovac Banjska stena"
                value={editing.name_sr} onChange={(e) => setEditing({ ...editing, name_sr: e.target.value })} />
            </div>
            <div>
              <label htmlFor="place-name-en" className={label}>Naziv na engleskom (ako je drugačiji)</label>
              <input id="place-name-en" className={input} maxLength={80} placeholder="npr. Banjska Stena Viewpoint"
                value={editing.name_en} onChange={(e) => setEditing({ ...editing, name_en: e.target.value })} />
            </div>
            <div>
              <label htmlFor="place-kind" className={label}>Vrsta</label>
              <select id="place-kind" className={input} value={editing.kind}
                onChange={(e) => setEditing({ ...editing, kind: e.target.value })}>
                {PLACE_KINDS.map((k) => <option key={k} value={k}>{PLACE_KIND_LABELS[k]}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="place-destination" className={label}>Destinacija (nije obavezno)</label>
              <select id="place-destination" className={input} value={editing.destination_id}
                onChange={(e) => setEditing({ ...editing, destination_id: e.target.value })}>
                <option value="">—</option>
                {destinations.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <p className="mt-1 text-xs text-text/60">Za buduću stranicu destinacije (vodič). Kućama se mesto prikazuje po udaljenosti, bez obzira na ovo.</p>
            </div>
          </div>

          {/* Importance */}
          <fieldset>
            <legend className={label}>Važnost</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {IMPORTANCE.map((o) => (
                <label key={o.value}
                  className={`cursor-pointer rounded-xl border-2 p-3 text-sm ${editing.importance === o.value ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-primary/40'}`}>
                  <input type="radio" name="importance" className="sr-only" checked={editing.importance === o.value}
                    onChange={() => setEditing({ ...editing, importance: o.value })} />
                  <span className="flex items-center gap-1 font-semibold text-primary">
                    {Array.from({ length: o.value }, (_, i) => <Star key={i} className="size-3.5 fill-accent text-accent" aria-hidden />)}
                    {o.title}
                  </span>
                  <span className="mt-1 block text-text/70">{o.text}</span>
                </label>
              ))}
            </div>
            <p className="mt-2 text-xs text-text/60">Mesta do ~2,5 km se uvek prikazuju kao „pešice“, do ~8 km kao „biciklom“, bez obzira na važnost.</p>
          </fieldset>

          {/* Location */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="place-map" className={label}>Lokacija</label>
              <div className="flex gap-2">
                <input id="place-map" className={input} placeholder="Link sa Google mapa ili 43.95, 19.42"
                  value={mapLink} onChange={(e) => setMapLink(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); findOnMap(); } }} />
                <button type="button" onClick={findOnMap} disabled={finding || !mapLink.trim()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-4 font-medium text-white hover:bg-accent-dark disabled:opacity-50">
                  {finding ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <MapPin className="size-4" aria-hidden />}
                  Postavi
                </button>
              </div>
              <p className="text-xs text-text/60">Na Google mapama dodirnite tačno mesto (da se pojavi pin) i kopirajte link, ili upišite koordinate.</p>
              {editing.lat != null && editing.lng != null && (
                <p className="text-sm text-text/80">Pin: {editing.lat.toFixed(5)}, {editing.lng.toFixed(5)}</p>
              )}
            </div>
            {editing.lat != null && editing.lng != null ? (
              <div className="overflow-hidden rounded-lg ring-1 ring-primary/10">
                <iframe title="Pregled lokacije" loading="lazy" className="h-52 w-full border-0"
                  src={mapEmbedUrl({ lat: editing.lat, lng: editing.lng, address: '' }, 'sr', 13)} />
              </div>
            ) : (
              <div className="flex h-52 items-center justify-center rounded-lg bg-background text-sm text-text/60">Još nema pina</div>
            )}
          </div>

          {/* Which houses get it */}
          {editing.lat != null && editing.lng != null && (
            <div className="rounded-xl bg-background p-4">
              <p className="text-sm font-semibold text-primary">
                {reached.length > 0 ? `Pojaviće se kod ${reached.length} ${reached.length === 1 ? 'kuće' : 'kuća'}:` : 'Nijedna kuća nije dovoljno blizu (za ovu važnost).'}
              </p>
              {reached.length > 0 && (
                <ul className="mt-2 flex flex-wrap gap-2 text-sm">
                  {reached.map(({ house, trip }) => (
                    <li key={house.id} className="rounded-full bg-white px-3 py-1 ring-1 ring-primary/10">
                      {house.name} · ~{trip.minutes} min {MODE_LABEL[trip.mode]}{!house.isPublished && ' (neobjavljena)'}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Trail path (only for trails) */}
          {editing.kind === 'trail' && (
            <div className="space-y-3 rounded-xl bg-background p-4">
              <div>
                <h3 className="inline-flex items-center gap-1.5 font-semibold text-primary"><Route className="size-4" aria-hidden /> Trasa staze (nije obavezno)</h3>
                <p className="text-sm text-text/70">
                  Linija staze se crta na mapi vodiča. Dva načina: označene planinarske staze sa{' '}
                  <a href="https://hiking.waymarkedtrails.org" target="_blank" rel="noopener" className="font-medium text-accent-dark underline">waymarkedtrails.org</a>{' '}
                  (otvorite stazu, pa „OSM relation“ / link openstreetmap.org/relation/…), ili GPX fajl koji ste sami snimili.
                  Wikiloc trase se ne preuzimaju (to im zabranjuju uslovi); link ka Wikilocu stavite dole u „Link“.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <input aria-label="Link staze sa OpenStreetMap-a" className={`${input} min-w-0 flex-1`} placeholder="https://www.openstreetmap.org/relation/…"
                  value={osmLink} onChange={(e) => setOsmLink(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); fromOsm(); } }} />
                <button type="button" onClick={fromOsm} disabled={loadingRoute || !osmLink.trim()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-4 font-medium text-white hover:bg-accent-dark disabled:opacity-50">
                  {loadingRoute ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Route className="size-4" aria-hidden />}
                  Učitaj
                </button>
                <button type="button" onClick={() => gpxInput.current?.click()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border-2 border-primary px-4 font-medium text-primary hover:bg-primary/5">
                  <FileUp className="size-4" aria-hidden /> GPX fajl
                </button>
                <input ref={gpxInput} type="file" accept=".gpx,application/gpx+xml,application/xml,text/xml" className="hidden"
                  onChange={(e) => fromGpx(e.target.files?.[0])} />
              </div>
              <p className="text-sm text-text/80">
                {editing.route
                  ? <>Trasa: <strong>{routeLengthKm(editing.route).toLocaleString('sr-RS')} km</strong> ({editing.route_source.startsWith('osm:') ? 'OpenStreetMap' : 'GPX'}) ·{' '}
                      <button type="button" className="font-medium text-accent-dark hover:underline" onClick={() => setEditing({ ...editing, route: null, route_source: '' })}>ukloni</button></>
                  : 'Još nema trase.'}
              </p>
            </div>
          )}

          {/* Texts */}
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="place-desc" className={label}>Kratak opis</label>
              <textarea id="place-desc" rows={10} maxLength={6000} className={area}
                placeholder="Šta je ovde posebno, kada je najlepše, kako se stiže…"
                value={editing.description_sr} onChange={(e) => setEditing({ ...editing, description_sr: e.target.value })} />
            </div>
            <div>
              <label htmlFor="place-desc-en" className={label}>Opis na engleskom</label>
              <textarea id="place-desc-en" rows={10} maxLength={6000} className={area}
                value={editing.description_en} onChange={(e) => setEditing({ ...editing, description_en: e.target.value })} />
              <p className="mt-1 text-xs text-text/60">Prazno = prikazuje se srpski tekst.</p>
            </div>
          </div>
          <p className="-mt-3 text-xs text-text/60">Opis i slika se koriste na budućoj stranici destinacije i mesta; na stranici kuće za sada se vide naziv, vrsta i vreme.</p>

          {/* Picture + link */}
          <div className="grid gap-4 md:grid-cols-[220px_1fr]">
            <div>
              <p className={label}>Slika</p>
              <button type="button" onClick={() => fileInput.current?.click()}
                className="group relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-primary/30 bg-background text-primary hover:bg-primary/5">
                {editing.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={editing.image_url} alt="" className="absolute inset-0 size-full object-cover" />
                ) : null}
                <span className={`relative z-10 inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${editing.image_url ? 'bg-white/90 opacity-0 group-hover:opacity-100' : ''}`}>
                  {uploading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ImagePlus className="size-4" aria-hidden />}
                  {editing.image_url ? 'Promenite sliku' : 'Dodajte sliku'}
                </span>
              </button>
              <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden"
                onChange={(e) => upload(e.target.files?.[0])} />
              {editing.image_url && (
                <button type="button" onClick={() => setEditing({ ...editing, image_url: '' })} className="mt-1 text-sm font-medium text-accent-dark hover:underline">
                  Uklonite sliku
                </button>
              )}
            </div>
            <div className="space-y-4">
              <div>
                <label htmlFor="place-credit" className={label}>Autor i licenca slike</label>
                <input id="place-credit" className={input} maxLength={200} placeholder="npr. Foto: Ime Prezime, Unsplash / CC BY-SA 4.0"
                  value={editing.image_credit} onChange={(e) => setEditing({ ...editing, image_credit: e.target.value })} />
                <p className="mt-1 text-xs text-text/60">Samo slike sa slobodnom licencom (Unsplash, Wikimedia Commons) ili vaše. Autor se navodi uz sliku.</p>
              </div>
              <div>
                <label htmlFor="place-link" className={label}>Link (nije obavezno)</label>
                <input id="place-link" className={input} type="url" maxLength={500} placeholder="https://www.wikiloc.com/…"
                  value={editing.link_url} onChange={(e) => setEditing({ ...editing, link_url: e.target.value })} />
                <p className="mt-1 text-xs text-text/60">Za staze: link ka stazi na Wikilocu. Za ostalo: zvaničan sajt. Gost ga vidi kao „Otvori stazu“ / „Više“.</p>
              </div>
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" className="size-4 accent-primary" checked={editing.is_published}
                  onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })} />
                Prikazano na sajtu
              </label>
            </div>
          </div>

          {error && <p role="alert" className="rounded-lg bg-accent/10 px-3 py-2 text-sm text-accent-dark">{error}</p>}
          <div className="flex gap-2">
            <button type="submit" disabled={pending || uploading || finding || loadingRoute}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-white hover:bg-accent-dark disabled:opacity-60">
              {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
              Sačuvajte
            </button>
            <button type="button" onClick={() => setEditing(null)} className="rounded-lg px-4 py-2.5 font-medium text-text/70 hover:bg-background">
              Otkažite
            </button>
          </div>
        </form>
      )}

      {places.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text/50" aria-hidden />
            <input aria-label="Pretraga mesta" className={`${input} pl-9`} placeholder="Pretraga" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <select aria-label="Vrsta" className={`${input} w-auto`} value={kindFilter} onChange={(e) => setKindFilter(e.target.value)}>
            <option value="">Sve vrste</option>
            {PLACE_KINDS.map((k) => <option key={k} value={k}>{PLACE_KIND_LABELS[k]}</option>)}
          </select>
        </div>
      )}

      {places.length === 0 ? (
        !editing && <p className="rounded-2xl bg-white p-6 text-text/70">Još nema mesta. Dodajte prvo – npr. najpoznatiji vidikovac blizu neke od vaših kuća.</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((p) => {
            const Icon = placeIcons[p.kind];
            const count = reachedHouses(p, houses).length;
            return (
              <li key={p.id} className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-primary/10">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1 font-semibold text-primary">
                    <span className="truncate">{p.name.sr}</span>
                    {!p.isPublished && <EyeOff className="size-4 shrink-0 text-text/50" aria-label="Sakriveno" />}
                  </p>
                  <p className="text-sm text-text/70">
                    {PLACE_KIND_LABELS[p.kind].split(' (')[0]} · {'★'.repeat(p.importance)}
                    {destinationName(p.destinationId) && ` · ${destinationName(p.destinationId)}`}
                  </p>
                  <p className="text-sm text-text/70">{count === 0 ? 'Nije blizu nijedne kuće' : `Kod ${count} ${count === 1 ? 'kuće' : 'kuća'}`}</p>
                  {rowError?.id === p.id && <p className="mt-1 text-sm text-accent-dark">{rowError.message}</p>}
                </div>
                <div className="flex shrink-0 gap-1">
                  <button type="button" onClick={() => startEdit(p)} aria-label={`Izmenite ${p.name.sr}`}
                    className="rounded-lg p-2 text-primary hover:bg-primary/10"><Pencil className="size-4" /></button>
                  <button type="button" onClick={() => remove(p)} disabled={pending} aria-label={`Obrišite ${p.name.sr}`}
                    className="rounded-lg p-2 text-accent-dark hover:bg-accent/10 disabled:opacity-40"><Trash2 className="size-4" /></button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
