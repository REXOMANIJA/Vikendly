'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, Check, Download, EyeOff, ExternalLink, Globe, Share2, X, ImagePlus, Loader2, MapPin, Pencil, PhoneCall, Plus, Trash2, Users } from 'lucide-react';
import {
  addAidRequest, deleteAidPlace, deleteAidRequest, saveAidPlace, setAidRequestPublic, updateAidRequest,
  type AidPlaceInput, type AidRequestInput,
} from '@/app/admin/actions';
import type { AdminAidPlace, AidRequest, AidRequestStatus, OwnerApplication } from '@/lib/admin-data';
import { createBrowserAdminClient } from '@/lib/supabase/browser';
import { shrinkPhoto } from '@/lib/shrink-photo';
import PhoneLinks from '@/components/admin/PhoneLinks';

const input = 'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-text focus:outline-none focus:ring-2 focus:ring-accent';
const label = 'mb-1 block text-sm font-medium text-text';

const STATUS: Record<AidRequestStatus, { label: string; className: string }> = {
  new: { label: 'Novo', className: 'bg-accent text-white' },
  contacted: { label: 'Pozvan', className: 'bg-amber-100 text-amber-900' },
  placed: { label: 'Smešten', className: 'bg-emerald-100 text-emerald-900' },
  closed: { label: 'Zatvoreno', className: 'bg-gray-100 text-gray-600' },
};

const when = (iso: string) =>
  new Date(iso).toLocaleString('sr-RS', { timeZone: 'Europe/Belgrade', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });

/** The text the offer form saved: first line is our marker, the rest is what they wrote */
const offerText = (a: OwnerApplication) => a.description.split('\n').slice(1).join('\n').trim();
const offerPeople = (a: OwnerApplication) => Number(/za (\d+) osob/.exec(a.description)?.[1]) || 1;

const empty = (): AidPlaceInput => ({
  title: '', town: '', capacity: 4, description_sr: '', description_en: '', image_url: '',
  host_name: '', host_phone: '', is_active: true, sort_order: 0,
});

/** Admin → Pomoć Barič: requests from people who need a place, offers waiting, published places */
export default function AidManager({
  places, requests, offers,
}: {
  places: AdminAidPlace[];
  requests: AidRequest[];
  offers: OwnerApplication[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<AidPlaceInput | null>(null);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [pending, startTransition] = useTransition();
  const [showClosed, setShowClosed] = useState(false);
  const [adding, setAdding] = useState<AidRequestInput | null>(null);
  const [addError, setAddError] = useState('');

  const saveRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adding) return;
    startTransition(async () => {
      const firstName = adding.name.trim().split(/\s+/)[0] ?? '';
      const result = await addAidRequest({ ...adding, public_name: adding.public_name.trim() || firstName });
      if (!result.ok) return setAddError(result.error);
      setAdding(null);
      router.refresh();
    });
  };
  const fileInput = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const open = (draft: AidPlaceInput) => {
    setError('');
    setEditing(draft);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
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
      const path = `pomoc/${crypto.randomUUID()}.${ext}`;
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
      const result = await saveAidPlace(editing);
      if (!result.ok) return setError(result.error);
      setEditing(null);
      router.refresh();
    });
  };

  const run = (action: () => Promise<{ ok: boolean; error?: string }>) =>
    startTransition(async () => {
      const result = await action();
      if (!result.ok) alert(result.error);
      router.refresh();
    });

  const visible = requests.filter((r) => showClosed || r.status === 'new' || r.status === 'contacted');
  const placedPeople = requests.filter((r) => r.status === 'placed').reduce((s, r) => s + r.people, 0);
  const freeBeds = places.filter((p) => p.is_active).reduce((s, p) => s + p.capacity, 0);

  return (
    <div className="space-y-10">
      {/* Numbers */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ['Čekaju poziv', requests.filter((r) => r.status === 'new').length],
          ['Smeštenih ljudi', placedPeople],
          ['Objavljenih smeštaja', places.filter((p) => p.is_active).length],
          ['Mesta za osoba', freeBeds],
        ].map(([l, n]) => (
          <div key={l as string} className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="text-2xl font-bold text-primary">{n}</p>
            <p className="text-sm text-text/60">{l}</p>
          </div>
        ))}
      </div>

      {/* Requests */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-2xl font-bold text-primary">Traže smeštaj</h2>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-text/70">
              <input type="checkbox" checked={showClosed} onChange={(e) => setShowClosed(e.target.checked)} /> Prikaži i smeštene / zatvorene
            </label>
            {!adding && (
              <button
                type="button"
                onClick={() => {
                  setAddError('');
                  setAdding({ name: '', phone: '', people: 1, area: '', message: '', is_public: true, public_name: '', public_text: '' });
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-accent-dark px-4 py-2 font-medium text-white hover:bg-primary"
              >
                <PhoneCall className="size-4" aria-hidden /> Dodajte upit (telefonom)
              </button>
            )}
          </div>
        </div>
        {adding && (
          <form onSubmit={saveRequest} className="mb-4 space-y-4 rounded-2xl bg-white p-5 shadow-sm md:p-6">
            <h3 className="font-serif text-xl font-bold text-primary">Novi upit – neko je zvao</h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className={label} htmlFor="aidr-name">Ime i prezime</label>
                <input id="aidr-name" className={input} value={adding.name} maxLength={120}
                  onChange={(e) => setAdding({ ...adding, name: e.target.value })} />
              </div>
              <div>
                <label className={label} htmlFor="aidr-phone">Telefon</label>
                <input id="aidr-phone" type="tel" className={input} value={adding.phone} maxLength={40}
                  onChange={(e) => setAdding({ ...adding, phone: e.target.value })} />
              </div>
              <div>
                <label className={label} htmlFor="aidr-people">Koliko ih je</label>
                <input id="aidr-people" type="number" min={1} max={50} className={input} value={adding.people}
                  onChange={(e) => setAdding({ ...adding, people: Number(e.target.value) })} />
              </div>
              <div>
                <label className={label} htmlFor="aidr-area">Gde im treba (mesto, kraj)</label>
                <input id="aidr-area" className={input} value={adding.area} maxLength={200} placeholder="npr. Novi Beograd, Surčin"
                  onChange={(e) => setAdding({ ...adding, area: e.target.value })} />
              </div>
            </div>
            <div>
              <label className={label} htmlFor="aidr-message">Šta su rekli (samo za tim)</label>
              <textarea id="aidr-message" rows={2} className={input} value={adding.message} maxLength={2000}
                onChange={(e) => setAdding({ ...adding, message: e.target.value })} />
            </div>
            <PublicFields
              value={adding}
              fallbackName={adding.name.trim().split(/\s+/)[0] ?? ''}
              onChange={(v) => setAdding({ ...adding, ...v })}
            />
            {addError && <p role="alert" className="rounded-lg bg-accent/10 px-4 py-3 text-sm text-accent-dark">{addError}</p>}
            <div className="flex gap-3">
              <button type="submit" disabled={pending} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-white hover:bg-accent-dark disabled:opacity-60">
                {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Check className="size-4" aria-hidden />} Sačuvajte
              </button>
              <button type="button" onClick={() => setAdding(null)} className="rounded-lg px-4 py-2.5 font-medium text-text/70 hover:bg-gray-100">
                Odustanite
              </button>
            </div>
          </form>
        )}
        {visible.length === 0 ? (
          <p className="rounded-2xl bg-white p-5 text-text/60 shadow-sm">Nema otvorenih upita.</p>
        ) : (
          <ul className="divide-y divide-gray-100 overflow-hidden rounded-2xl bg-white shadow-sm">
            {visible.map((r) => (
              <AidRequestRow key={r.id} r={r} pending={pending} run={run} />
            ))}
          </ul>
        )}
      </section>

      {/* Offers waiting */}
      {offers.length > 0 && (
        <section>
          <h2 className="mb-1 font-serif text-2xl font-bold text-primary">Nude smeštaj – čekaju proveru</h2>
          <p className="mb-3 text-sm text-text/60">
            Stigli sa stranice „Pomoć za Barič“. Pozovite, proverite, pa „Objavite kao smeštaj“ (prijava prelazi u „U dogovoru“).
          </p>
          <ul className="divide-y divide-gray-100 overflow-hidden rounded-2xl bg-white shadow-sm">
            {offers.map((a) => (
              <li key={a.id} className="flex flex-wrap items-start justify-between gap-3 p-5">
                <div className="min-w-0 max-w-2xl">
                  <p className="font-semibold text-primary">
                    {a.name} · {a.location} · <Users className="inline size-4" aria-hidden /> {offerPeople(a)}
                  </p>
                  <p className="text-sm text-text/60">{when(a.created_at)}</p>
                  <PhoneLinks phone={a.phone} className="mt-1" />
                  {offerText(a) && <p className="mt-2 whitespace-pre-line text-sm text-text/80">{offerText(a)}</p>}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    open({
                      ...empty(),
                      title: `Smeštaj – ${a.location}`.slice(0, 100),
                      town: a.location.slice(0, 100),
                      capacity: Math.min(100, offerPeople(a)),
                      description_sr: offerText(a).slice(0, 2000),
                      host_name: a.name,
                      host_phone: a.phone,
                      application_id: a.id,
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-accent-dark"
                >
                  <Plus className="size-4" aria-hidden /> Objavite kao smeštaj
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Places */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-2xl font-bold text-primary">Smeštaji na sajtu</h2>
          <div className="flex gap-2">
            <a href="/pomoc-baric" target="_blank" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-primary hover:bg-white">
              <ExternalLink className="size-4" aria-hidden /> Stranica
            </a>
            {!editing && (
              <button type="button" onClick={() => open(empty())} className="inline-flex items-center gap-2 rounded-lg bg-accent-dark px-4 py-2 font-medium text-white hover:bg-primary">
                <Plus className="size-4" aria-hidden /> Novi smeštaj
              </button>
            )}
          </div>
        </div>

        {editing && (
          <form ref={formRef} onSubmit={save} className="mb-6 scroll-mt-24 space-y-5 rounded-2xl bg-white p-5 shadow-sm md:p-6">
            <h3 className="font-serif text-xl font-bold text-primary">{editing.id ? `Izmena: ${editing.title}` : 'Novi smeštaj'}</h3>
            <div className="grid gap-5 md:grid-cols-[240px_1fr]">
              <div>
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  disabled={uploading}
                  className="group relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-primary/30 bg-sand text-primary"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {editing.image_url && <img src={editing.image_url} alt="" className="absolute inset-0 size-full object-cover" />}
                  <span className={`relative z-10 inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${editing.image_url ? 'bg-white/90' : ''}`}>
                    {uploading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ImagePlus className="size-4" aria-hidden />}
                    {editing.image_url ? 'Promenite sliku' : 'Slika (nije obavezno)'}
                  </span>
                </button>
                {editing.image_url && (
                  <button type="button" onClick={() => setEditing({ ...editing, image_url: '' })} className="mt-1 text-xs text-accent-dark hover:underline">
                    Uklonite sliku
                  </button>
                )}
                <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={label} htmlFor="aid-title">Naziv (vidi se na sajtu)</label>
                  <input id="aid-title" className={input} value={editing.title} maxLength={100} placeholder="npr. Sprat kuće sa 3 sobe"
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
                </div>
                <div>
                  <label className={label} htmlFor="aid-town">Mesto (bez ulice)</label>
                  <input id="aid-town" className={input} value={editing.town} maxLength={100} placeholder="npr. Umka"
                    onChange={(e) => setEditing({ ...editing, town: e.target.value })} />
                </div>
                <div>
                  <label className={label} htmlFor="aid-capacity">Za koliko osoba</label>
                  <input id="aid-capacity" type="number" min={1} max={100} className={input} value={editing.capacity}
                    onChange={(e) => setEditing({ ...editing, capacity: Number(e.target.value) })} />
                </div>
                <div>
                  <label className={label} htmlFor="aid-host">Domaćin (ne vidi se na sajtu)</label>
                  <input id="aid-host" className={input} value={editing.host_name} maxLength={120}
                    onChange={(e) => setEditing({ ...editing, host_name: e.target.value })} />
                </div>
                <div>
                  <label className={label} htmlFor="aid-host-phone">Telefon domaćina (ne vidi se na sajtu)</label>
                  <input id="aid-host-phone" type="tel" className={input} value={editing.host_phone} maxLength={40}
                    onChange={(e) => setEditing({ ...editing, host_phone: e.target.value })} />
                </div>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={label} htmlFor="aid-desc-sr">Opis na srpskom</label>
                <textarea id="aid-desc-sr" rows={5} className={input} value={editing.description_sr} maxLength={2000}
                  placeholder="Šta je (sprat, stan, kuća), sobe, kupatilo, grejanje, od kada i otprilike na koliko…"
                  onChange={(e) => setEditing({ ...editing, description_sr: e.target.value })} />
              </div>
              <div>
                <label className={label} htmlFor="aid-desc-en">Opis na engleskom (nije obavezno)</label>
                <textarea id="aid-desc-en" rows={5} className={input} value={editing.description_en} maxLength={2000}
                  onChange={(e) => setEditing({ ...editing, description_en: e.target.value })} />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <label className="flex items-center gap-2 font-medium text-text">
                <input type="checkbox" checked={editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} />
                Prikazan na sajtu (isključite kad se popuni)
              </label>
              <label className="flex items-center gap-2 text-sm text-text/70">
                Redosled
                <input type="number" className={`${input} w-20`} value={editing.sort_order}
                  onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} />
              </label>
            </div>
            {error && <p role="alert" className="rounded-lg bg-accent/10 px-4 py-3 text-sm text-accent-dark">{error}</p>}
            <div className="flex gap-3">
              <button type="submit" disabled={pending || uploading} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-white hover:bg-accent-dark disabled:opacity-60">
                {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Check className="size-4" aria-hidden />} Sačuvajte
              </button>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg px-4 py-2.5 font-medium text-text/70 hover:bg-gray-100">
                Odustanite
              </button>
            </div>
          </form>
        )}

        {places.length === 0 ? (
          <p className="rounded-2xl bg-white p-5 text-text/60 shadow-sm">Još nema smeštaja. Dodajte prvi.</p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {places.map((p) => (
              <li key={p.id} className={`rounded-2xl bg-white p-5 shadow-sm ${p.is_active ? '' : 'opacity-60'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-primary">{p.title}</p>
                    <p className="text-sm text-text/70">{[p.town, `do ${p.capacity} osoba`].filter(Boolean).join(' · ')}</p>
                    {!p.is_active && (
                      <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-text/60"><EyeOff className="size-3.5" aria-hidden /> Nije na sajtu</p>
                    )}
                    {(p.host_name || p.host_phone) && (
                      <div className="mt-2 text-sm">
                        {p.host_name && <p className="text-text/80">Domaćin: {p.host_name}</p>}
                        {p.host_phone && <PhoneLinks phone={p.host_phone} />}
                      </div>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button type="button" title="Izmenite" onClick={() => open({ ...p, image_url: p.image_url ?? '' })} className="rounded-lg p-2 text-primary hover:bg-sand">
                      <Pencil className="size-4" aria-hidden />
                    </button>
                    <button type="button" title="Obrišite" disabled={pending}
                      onClick={() => confirm(`Obrisati smeštaj „${p.title}“?`) && run(() => deleteAidPlace(p.id))}
                      className="rounded-lg p-2 text-accent-dark hover:bg-accent/10">
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-sm text-text/60">
                  Upita za ovaj smeštaj: {requests.filter((r) => r.place_id === p.id).length}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function AidRequestRow({
  r, pending, run,
}: {
  r: AidRequest;
  pending: boolean;
  run: (action: () => Promise<{ ok: boolean; error?: string }>) => void;
}) {
  const [note, setNote] = useState(r.note);
  const [pub, setPub] = useState<{ is_public: boolean; public_name: string; public_text: string; area: string } | null>(null);
  const current = STATUS[r.status];
  const migrated = r.is_public !== undefined;
  const firstName = r.name.trim().split(/\s+/)[0] ?? '';
  return (
    <li className="space-y-3 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-primary">
            {r.name} · <Users className="inline size-4" aria-hidden /> {r.people}
          </p>
          <p className="text-sm text-text/60">
            {when(r.created_at)} · {r.place_title || 'Bilo koji smeštaj'}{r.locale === 'en' ? ' · engleski' : ''}
          </p>
          {r.area && (
            <p className="inline-flex items-center gap-1 text-sm text-text/80"><MapPin className="size-4 text-accent-dark" aria-hidden /> {r.area}</p>
          )}
          <PhoneLinks phone={r.phone} className="mt-1" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {r.is_public ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-white"><Globe className="size-3.5" aria-hidden /> Na sajtu</span>
          ) : r.wants_public ? (
            <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-medium text-sky-900">📢 Želi na sajt</span>
          ) : null}
          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${current.className}`}>{current.label}</span>
        </div>
      </div>
      {r.message && <p className="whitespace-pre-line rounded-lg bg-background p-3 text-sm text-text/85">{r.message}</p>}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(STATUS) as AidRequestStatus[]).filter((s) => s !== r.status).map((s) => (
          <button key={s} type="button" disabled={pending} onClick={() => run(() => updateAidRequest(r.id, { status: s }))}
            className="rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-primary/20 hover:bg-sand disabled:opacity-60">
            {STATUS[s].label}
          </button>
        ))}
        {migrated && !pub && (
          <button type="button" disabled={pending}
            onClick={() => setPub({
              is_public: true,
              public_name: r.public_name || firstName,
              public_text: r.public_text || r.message || '',
              area: r.area ?? '',
            })}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-primary ring-1 ring-primary/30 hover:bg-sand disabled:opacity-60">
            <Globe className="size-3.5" aria-hidden /> {r.is_public ? 'Izmenite na sajtu' : 'Prikažite na sajtu'}
          </button>
        )}
        {migrated && <StoryButton id={r.id} name={r.public_name || firstName} />}
        <button type="button" disabled={pending}
          onClick={() => confirm(`Obrisati upit (${r.name})?`) && run(() => deleteAidRequest(r.id))}
          className="rounded-full px-3 py-1.5 text-xs font-semibold text-accent-dark ring-1 ring-accent/30 hover:bg-accent/10 disabled:opacity-60">
          Obrišite
        </button>
      </div>
      {pub && (
        <div className="space-y-3 rounded-xl bg-sand/60 p-4">
          <div>
            <label className={label} htmlFor={`aidp-area-${r.id}`}>Gde im treba (mesto, kraj)</label>
            <input id={`aidp-area-${r.id}`} className={input} value={pub.area} maxLength={200}
              onChange={(e) => setPub({ ...pub, area: e.target.value })} />
          </div>
          <PublicFields value={pub} fallbackName={firstName} onChange={(v) => setPub({ ...pub, ...v })} />
          <div className="flex gap-2">
            <button type="button" disabled={pending}
              onClick={() => run(async () => {
                const result = await setAidRequestPublic(r.id, { ...pub, public_name: pub.public_name.trim() || firstName });
                if (result.ok) setPub(null);
                return result;
              })}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark disabled:opacity-60">
              <Check className="size-4" aria-hidden /> Sačuvajte
            </button>
            <button type="button" onClick={() => setPub(null)} className="rounded-lg px-3 py-2 text-sm font-medium text-text/70 hover:bg-white">
              Odustanite
            </button>
          </div>
        </div>
      )}
      <div className="flex gap-2">
        <input className={`${input} text-sm`} value={note} maxLength={2000} placeholder="Beleška (gde su smešteni, kad zvati ponovo…)"
          onChange={(e) => setNote(e.target.value)} />
        {note !== r.note && (
          <button type="button" disabled={pending} onClick={() => run(() => updateAidRequest(r.id, { note }))}
            className="shrink-0 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white disabled:opacity-60">
            Sačuvaj
          </button>
        )}
      </div>
    </li>
  );
}

/** What a request shows on /pomoc-baric: on/off, first name, short text. Never phone or surname. */
function PublicFields({
  value, fallbackName, onChange,
}: {
  value: { is_public: boolean; public_name: string; public_text: string };
  fallbackName: string;
  onChange: (v: { is_public?: boolean; public_name?: string; public_text?: string }) => void;
}) {
  return (
    <div className="space-y-3">
      <label className="flex items-center gap-2 font-medium text-text">
        <input type="checkbox" checked={value.is_public} onChange={(e) => onChange({ is_public: e.target.checked })} />
        Prikažite na sajtu („Traže smeštaj“ na stranici Pomoć Barič)
      </label>
      {value.is_public && (
        <div className="grid gap-3 sm:grid-cols-[12rem_1fr]">
          <div>
            <label className={label}>Ime na sajtu</label>
            <input className={input} value={value.public_name} maxLength={60} placeholder={fallbackName || 'samo ime'}
              onChange={(e) => onChange({ public_name: e.target.value })} />
          </div>
          <div>
            <label className={label}>Kratak opis na sajtu (do 600 znakova)</label>
            <textarea rows={2} className={input} value={value.public_text} maxLength={600}
              placeholder="npr. Majka sa dvoje dece, treba im smeštaj blizu Obrenovca, makar mesec dana."
              onChange={(e) => onChange({ public_text: e.target.value })} />
          </div>
          <p className="text-xs text-text/60 sm:col-span-2">
            Na sajtu se vide samo ime, broj osoba, mesto i ovaj opis. Telefon, prezime i beleške nikad. Kad označite „Smešten“ ili „Zatvoreno“, upit nestaje sa sajta.
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * "Story za Instagram": the picture is made on the server (app/admin/pomoc-story/[id]), then
 * "Podelite" opens the phone's share menu (Instagram, WhatsApp…) or it is saved on a computer.
 * Two taps on purpose: phones only allow sharing right after a tap, not after waiting for a download.
 */
function StoryButton({ id, name }: { id: string; name: string }) {
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState('');
  const fileName = `story-${(name || 'upit').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-')}.png`;

  const make = async () => {
    setState('loading');
    try {
      const res = await fetch(`/admin/pomoc-story/${id}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(String(res.status));
      const blob = await res.blob();
      setFile(new File([blob], fileName, { type: 'image/png' }));
      setUrl(URL.createObjectURL(blob));
      setState('ready');
    } catch {
      setState('error');
    }
  };

  const close = () => {
    if (url) URL.revokeObjectURL(url);
    setUrl('');
    setFile(null);
    setState('idle');
  };

  const canShare = typeof navigator !== 'undefined' && !!file && !!navigator.canShare?.({ files: [file] });
  const share = async () => {
    if (!file) return;
    try {
      await navigator.share({ files: [file] });
    } catch {
      /* closed the share menu */
    }
  };

  return (
    <>
      <button type="button" onClick={make} disabled={state === 'loading'}
        className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-accent-dark ring-1 ring-accent/40 hover:bg-accent/10 disabled:opacity-60">
        {state === 'loading' ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <Camera className="size-3.5" aria-hidden />}
        {state === 'error' ? 'Story nije uspeo – probajte ponovo' : 'Story za Instagram'}
      </button>
      {state === 'ready' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-label="Story za Instagram">
          <div className="flex max-h-full w-full max-w-sm flex-col gap-3 rounded-2xl bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-primary">Story je spreman</p>
              <button type="button" onClick={close} aria-label="Zatvorite" className="rounded-lg p-1.5 text-text/60 hover:bg-gray-100">
                <X className="size-5" aria-hidden />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="Story" className="mx-auto max-h-[55vh] w-auto rounded-xl ring-1 ring-gray-200" />
            {canShare && (
              <button type="button" onClick={share} className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent-dark px-4 py-3 font-semibold text-white hover:bg-primary">
                <Share2 className="size-5" aria-hidden /> Podelite (Instagram, WhatsApp…)
              </button>
            )}
            <a href={url} download={fileName} className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-medium text-primary ring-1 ring-primary/20 hover:bg-sand">
              <Download className="size-4" aria-hidden /> Sačuvajte sliku
            </a>
            <p className="text-xs text-text/60">
              Na Instagramu preko isprekidanog okvira stavite nalepnicu „Link“ sa vikendly.com/pomoc-baric. Na slici su samo ime, broj osoba, mesto i opis za sajt.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
