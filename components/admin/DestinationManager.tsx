'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, ExternalLink, Home, ImagePlus, Loader2, MapPin, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { createBrowserAdminClient } from '@/lib/supabase/browser';
import { slugify } from '@/lib/slug';
import { shrinkPhoto } from '@/lib/shrink-photo';
import { deleteDestination, resolveMapsLink, saveDestination, type DestinationInput } from '@/app/admin/actions';
import type { AdminDestination } from '@/lib/admin-data';

const countries: { value: DestinationInput['country']; label: string }[] = [
  { value: 'SR', label: 'Srbija' },
  { value: 'BA', label: 'Bosna i Hercegovina' },
  { value: 'ME', label: 'Crna Gora' },
  { value: 'HR', label: 'Hrvatska' },
];
const countryName = (c: string) => countries.find((x) => x.value === c)?.label ?? c;

const input =
  'w-full h-11 px-3 rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-primary';
const label = 'mb-1.5 block text-sm font-medium';
const area = 'w-full rounded-lg border border-gray-300 bg-white p-3 focus:outline-none focus:ring-2 focus:ring-primary';

type Draft = DestinationInput & { house_count?: number };

type Filter = 'all' | 'houses' | 'empty' | 'nostory';
const filters: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Sve' },
  { value: 'houses', label: 'Sa kućama' },
  { value: 'empty', label: 'Bez kuća' },
  { value: 'nostory', label: 'Nedovršene' },
];

/** Lowercase without č/ć/š/ž/đ, so "vrnjacka" finds "Vrnjačka Banja" */
const plain = (text: string) =>
  text.toLowerCase().replace(/đ/g, 'dj').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const houseWord = (n: number) => (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'kuće' : 'kuća');

export default function DestinationManager({
  destinations,
  homepageIds,
}: {
  destinations: AdminDestination[];
  /** Destinations currently shown on the homepage */
  homepageIds: string[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<Draft | null>(null);
  const [error, setError] = useState('');
  const [rowError, setRowError] = useState<{ id: string; message: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [centreLink, setCentreLink] = useState('');
  const [findingCentre, setFindingCentre] = useState(false);
  const [pending, startTransition] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const q = plain(query.trim());
  const shown = destinations
    .filter((d) => !q || plain(`${d.name} ${d.id} ${countryName(d.country)}`).includes(q))
    .filter((d) =>
      filter === 'houses' ? d.house_count > 0 : filter === 'empty' ? d.house_count === 0 : filter === 'nostory' ? !d.story_sr || !d.image_url || d.place_count === 0 : true,
    )
    // Most houses first, then the admin's order
    .sort((a, b) => b.house_count - a.house_count || a.sort_order - b.sort_order || a.name.localeCompare(b.name, 'sr'));

  const startNew = () => {
    setError('');
    setCentreLink('');
    setEditing({ name: '', country: 'SR', image_url: '', sort_order: destinations.length, tagline_sr: '', tagline_en: '', story_sr: '', story_en: '', lat: null, lng: null });
  };
  const startEdit = (d: AdminDestination) => {
    setError('');
    setCentreLink('');
    setEditing({
      id: d.id, name: d.name, country: d.country, image_url: d.image_url ?? '', sort_order: d.sort_order, house_count: d.house_count,
      tagline_sr: d.tagline_sr, tagline_en: d.tagline_en, story_sr: d.story_sr, story_en: d.story_en, lat: d.lat, lng: d.lng,
    });
  };

  const upload = async (original: File | undefined) => {
    if (!original || !editing) return;
    setError('');
    if (original.size > 40 * 1024 * 1024) return setError('Slika je veća od 40 MB.');
    setUploading(true);
    try {
      const file = await shrinkPhoto(original); // max 2000px, so the homepage stays fast
      const supabase = createBrowserAdminClient();
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
      const path = `destinacije/${slugify(editing.name) || 'destinacija'}-${crypto.randomUUID()}.${ext}`;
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

  // Centre of the destination: places on its guide page are timed from here
  const findCentre = async () => {
    if (!centreLink.trim() || !editing) return;
    setFindingCentre(true);
    setError('');
    try {
      const result = await resolveMapsLink(centreLink);
      if (!result.ok) return setError(result.error);
      setEditing((d) => (d ? { ...d, lat: result.data.lat, lng: result.data.lng } : d));
      setCentreLink('');
    } catch {
      setError('Lokacija nije pronađena. Pokušajte ponovo.');
    } finally {
      setFindingCentre(false);
    }
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    startTransition(async () => {
      const result = await saveDestination(editing);
      if (!result.ok) return setError(result.error);
      setEditing(null);
      router.refresh();
    });
  };

  const remove = (d: AdminDestination) => {
    if (!confirm(`Obrisati destinaciju „${d.name}“?`)) return;
    setRowError(null);
    startTransition(async () => {
      const result = await deleteDestination(d.id);
      if (!result.ok) return setRowError({ id: d.id, message: result.error });
      router.refresh();
    });
  };

  return (
    <>
      {!editing && (
        <button type="button" onClick={startNew}
          className="mb-6 inline-flex items-center gap-2 rounded-lg bg-accent-dark px-4 py-2.5 font-medium text-white hover:bg-primary">
          <Plus className="size-4" aria-hidden /> Nova destinacija
        </button>
      )}

      {editing && (
        <form onSubmit={save} className="mb-8 grid gap-6 rounded-2xl bg-white p-5 shadow-sm md:grid-cols-[280px_1fr] md:p-6">
          {/* Picture */}
          <div>
            <p className={label}>Slika (za početnu stranu)</p>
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
            <p className="mt-1 text-xs text-text/60">Bez slike se prikazuje opšti pejzaž.</p>
          </div>

          {/* Details */}
          <div className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-primary">{editing.id ? `Izmena: ${editing.name}` : 'Nova destinacija'}</h2>
            <div>
              <label htmlFor="dest-name" className={label}>Naziv</label>
              <input id="dest-name" className={input} required maxLength={60} placeholder="npr. Ozren" value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              {!editing.id && editing.name && (
                <p className="mt-1 text-xs text-text/60">Adresa pretrage: …/search?destination=<strong>{slugify(editing.name)}</strong></p>
              )}
              {/* The id doubles as the address and is fixed once created (links stay valid) */}
              {editing.id && (
                <p className="mt-1 text-xs text-text/60">
                  Adresa pretrage: …/search?destination=<strong>{editing.id}</strong> (ne menja se kada promenite naziv)
                </p>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="dest-country" className={label}>Država</label>
                <select id="dest-country" className={input} value={editing.country}
                  onChange={(e) => setEditing({ ...editing, country: e.target.value as DestinationInput['country'] })}>
                  {countries.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="dest-order" className={label}>Redosled</label>
                <input id="dest-order" className={input} inputMode="numeric" value={String(editing.sort_order)}
                  onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value.replace(/\D/g, '') || 0) })} />
                <p className="mt-1 text-xs text-text/60">Manji broj ide ispred kada dve destinacije imaju isti broj kuća.</p>
              </div>
            </div>
            {/* Guide page (/destinacije/<id>) */}
            <div className="space-y-4 rounded-xl bg-background p-4">
              <div>
                <h3 className="inline-flex items-center gap-1.5 font-semibold text-primary"><BookOpen className="size-4" aria-hidden /> Vodič (stranica destinacije)</h3>
                <p className="text-sm text-text/70">Priča o mestu: zašto doći, kada je najlepše, za koga je. Mesta za obilazak se dodaju u admin → Mesta i prikazuju se sama.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="dest-tagline" className={label}>Kratak opis (ispod naziva)</label>
                  <input id="dest-tagline" className={input} maxLength={160} placeholder="npr. Nacionalni park, kanjon Drine i najlepši vidikovci Srbije"
                    value={editing.tagline_sr ?? ''} onChange={(e) => setEditing({ ...editing, tagline_sr: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="dest-tagline-en" className={label}>Kratak opis na engleskom</label>
                  <input id="dest-tagline-en" className={input} maxLength={160}
                    value={editing.tagline_en ?? ''} onChange={(e) => setEditing({ ...editing, tagline_en: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="dest-story" className={label}>Priča</label>
                  <textarea id="dest-story" rows={8} maxLength={8000} className={area}
                    placeholder={'Prazan red između pasusa.\n\nZašto baš ovde? Šta raditi leti, a šta zimi?'}
                    value={editing.story_sr ?? ''} onChange={(e) => setEditing({ ...editing, story_sr: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="dest-story-en" className={label}>Priča na engleskom</label>
                  <textarea id="dest-story-en" rows={8} maxLength={8000} className={area}
                    value={editing.story_en ?? ''} onChange={(e) => setEditing({ ...editing, story_en: e.target.value })} />
                  <p className="mt-1 text-xs text-text/60">Prazno = na engleskoj stranici se prikazuje srpski tekst.</p>
                </div>
              </div>
              <div>
                <label htmlFor="dest-centre" className={label}>Centar destinacije</label>
                <div className="flex gap-2">
                  <input id="dest-centre" className={input} placeholder="Link sa Google mapa ili 43.72, 19.69"
                    value={centreLink} onChange={(e) => setCentreLink(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); findCentre(); } }} />
                  <button type="button" onClick={findCentre} disabled={findingCentre || !centreLink.trim()}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-4 font-medium text-white hover:bg-accent-dark disabled:opacity-50">
                    {findingCentre ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <MapPin className="size-4" aria-hidden />}
                    Postavi
                  </button>
                </div>
                <p className="mt-1 text-xs text-text/60">
                  {editing.lat != null && editing.lng != null
                    ? <>Centar: {editing.lat.toFixed(4)}, {editing.lng.toFixed(4)} · <button type="button" className="font-medium text-accent-dark hover:underline" onClick={() => setEditing({ ...editing, lat: null, lng: null })}>ukloni</button></>
                    : 'Nije postavljen: koristi se sredina kuća na ovoj destinaciji.'}
                  {' '}Od centra se računa koja mesta ulaze u vodič (glavne atrakcije do ~1 h kolima, lokalna mesta do ~15 min).
                </p>
              </div>
            </div>
            {error && <p role="alert" className="rounded-lg bg-accent/10 px-3 py-2 text-sm text-accent-dark">{error}</p>}
            <div className="flex gap-2">
              <button type="submit" disabled={pending || uploading || findingCentre}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-white hover:bg-accent-dark disabled:opacity-60">
                {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
                Sačuvajte
              </button>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg px-4 py-2.5 font-medium text-text/70 hover:bg-background">
                Otkažite
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Search and filters: the list stays usable with many destinations */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative sm:max-w-xs sm:flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text/50" aria-hidden />
          <input type="search" aria-label="Pretraga destinacija" placeholder="Pretraga (npr. tara)" value={query}
            onChange={(e) => setQuery(e.target.value)} className={`${input} pl-9`} />
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {filters.map((f) => (
            <button key={f.value} type="button" onClick={() => setFilter(f.value)} aria-pressed={filter === f.value}
              className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium ring-1 ${filter === f.value ? 'bg-primary text-white ring-primary' : 'bg-white text-primary ring-primary/15 hover:ring-primary/40'}`}>
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <p className="mb-2 text-sm text-text/60">{shown.length} od {destinations.length} destinacija</p>

      <ul className="divide-y divide-primary/10 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-primary/10">
        {shown.map((d) => (
          <li key={d.id} className="flex items-center gap-3 p-3">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-background">
              {d.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={d.image_url} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-x-2 font-semibold text-primary">
                {d.name}
                {homepageIds.includes(d.id) && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-white">
                    <Home className="size-3" aria-hidden /> Na početnoj
                  </span>
                )}
              </p>
              <p className="truncate text-sm text-text/70">
                {countryName(d.country)} · {d.house_count} {houseWord(d.house_count)}
                {!d.story_sr && <span className="text-accent-dark"> · bez priče</span>}
                {!d.image_url && <span className="text-accent-dark"> · bez slike</span>}
                {d.place_count === 0 ? <span className="text-accent-dark"> · bez mesta</span> : <> · {d.place_count} mesta</>}
              </p>
              {rowError?.id === d.id && <p className="text-sm text-accent-dark">{rowError.message}</p>}
            </div>
            <div className="flex shrink-0 gap-1">
              <a href={`/destinacije/${d.id}`} target="_blank" rel="noopener" aria-label={`Otvorite vodič: ${d.name}`} title="Otvorite vodič na sajtu"
                className="rounded-lg p-2 text-primary hover:bg-primary/10"><ExternalLink className="size-4" /></a>
              <button type="button" onClick={() => { startEdit(d); window.scrollTo({ top: 0, behavior: 'smooth' }); }} aria-label={`Izmenite ${d.name}`}
                className="rounded-lg p-2 text-primary hover:bg-primary/10"><Pencil className="size-4" /></button>
              <button type="button" onClick={() => remove(d)} disabled={pending} aria-label={`Obrišite ${d.name}`}
                title={d.house_count ? 'Destinacija ima kuće, ne može se obrisati' : undefined}
                className="rounded-lg p-2 text-accent-dark hover:bg-accent/10 disabled:opacity-40"><Trash2 className="size-4" /></button>
            </div>
          </li>
        ))}
        {shown.length === 0 && <li className="p-6 text-center text-text/60">Nema destinacija za ovu pretragu.</li>}
      </ul>
    </>
  );
}
