'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { AlarmClock, CalendarDays, Check, ChevronDown, Home, KeyRound, StickyNote, Trash2, UserRound } from 'lucide-react';
import PhoneLinks from '@/components/admin/PhoneLinks';
import BookingRequestRow from '@/components/admin/BookingRequestRow';
import ApplicationRow from '@/components/admin/ApplicationRow';
import { addNote, assignContact, deleteNote, setNextCall } from '@/app/admin/team-actions';
import type { InboxContact, InboxNote, TeamMember } from '@/lib/inbox-data';
import { ago, dayKey } from '@/lib/admin-format';

const OPEN_BOOKING = ['new', 'contacted'];
const OPEN_APPLICATION = ['new', 'contacted', 'visited'];

/** Something still to do with this person: an unfinished request/application or a reminder */
export const isOpen = (c: InboxContact) =>
  !!c.next_call_at ||
  c.bookings.some((b) => OPEN_BOOKING.includes(b.status)) ||
  c.applications.some((a) => OPEN_APPLICATION.includes(a.status));

export const hasNew = (c: InboxContact) =>
  c.bookings.some((b) => b.status === 'new') || c.applications.some((a) => a.status === 'new');

const time = new Intl.DateTimeFormat('sr-Latn', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Belgrade' });
const dayName = new Intl.DateTimeFormat('sr-Latn', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Europe/Belgrade' });
const short = (s: string) => {
  const [, m, d] = s.split('-');
  return `${Number(d)}.${Number(m)}.`;
};

/** "danas 19:00", "sutra 10:00", "pon 15. dec 10:00" */
function whenText(iso: string, now: Date) {
  const at = new Date(iso);
  const tomorrow = new Date(now.getTime() + 86400000);
  const day = dayKey(at) === dayKey(now) ? 'danas' : dayKey(at) === dayKey(tomorrow) ? 'sutra' : dayName.format(at);
  return `${day} ${time.format(at)}`;
}

/** Reminder shortcuts, worked out when tapped (phone's own clock) */
function quickTimes(now: Date): { label: string; at: Date }[] {
  const at = (days: number, hour: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    d.setHours(hour, 0, 0, 0);
    return d;
  };
  const list = [{ label: 'Za 1 sat', at: new Date(now.getTime() + 3600000) }];
  if (now.getHours() < 18) list.push({ label: 'Večeras 19h', at: at(0, 19) });
  list.push({ label: 'Sutra 10h', at: at(1, 10) }, { label: 'Sutra 17h', at: at(1, 17) }, { label: 'Za 3 dana', at: at(3, 10) });
  return list;
}

/** Value for <input type="datetime-local"> in the phone's own time */
const localInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export default function ContactCard({
  contact,
  team,
  me,
  now,
  focused,
}: {
  contact: InboxContact;
  team: TeamMember[];
  me: string;
  now: Date;
  focused: boolean;
}) {
  const [open, setOpen] = useState(focused);
  const [assigned, setAssigned] = useState(contact.assigned_to);
  const [nextCall, setNext] = useState(contact.next_call_at);
  const [notes, setNotes] = useState<InboxNote[]>(contact.notes);
  const [draft, setDraft] = useState('');
  const [custom, setCustom] = useState('');
  const [showOlder, setShowOlder] = useState(false);
  const [error, setError] = useState('');
  const [pending, startTransition] = useTransition();
  const ref = useRef<HTMLLIElement>(null);

  // Opened from a notification: show this card
  useEffect(() => {
    if (focused) ref.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [focused]);

  // Fresh data from the server after any change
  useEffect(() => setAssigned(contact.assigned_to), [contact.assigned_to]);
  useEffect(() => setNext(contact.next_call_at), [contact.next_call_at]);
  useEffect(() => setNotes(contact.notes), [contact.notes]);

  const nameOf = (id: string | null) => (id ? team.find((t) => t.user_id === id)?.name ?? 'kolega' : null);
  const fresh = hasNew(contact);
  const overdue = !!nextCall && new Date(nextCall) <= now;
  const items = [
    ...contact.bookings.map((b) => ({ kind: 'b' as const, at: b.created_at, b })),
    ...contact.applications.map((a) => ({ kind: 'a' as const, at: a.created_at, a })),
  ].sort((x, y) => y.at.localeCompare(x.at));
  const latest = items[0];
  const older = items.slice(1);
  // Applied again within 7 days (0066): counted on the application, not a second row
  const times = items.length + contact.applications.reduce((n, a) => n + (a.repeat_count ?? 0), 0);
  // Owner cards show the number right away, without opening the card
  const phoneOnTop = contact.applications.length > 0 && !!contact.phone;

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, undo: () => void) =>
    startTransition(async () => {
      setError('');
      const result = await fn();
      if (!result.ok) {
        undo();
        setError(result.error ?? 'Greška');
      }
    });

  const assign = (userId: string | null) => {
    const previous = assigned;
    setAssigned(userId);
    run(() => assignContact(contact.id, userId), () => setAssigned(previous));
  };

  const remind = (at: Date | null) => {
    const previous = nextCall;
    const iso = at ? at.toISOString() : null;
    setNext(iso);
    if (at && !assigned) setAssigned(me);
    setCustom('');
    run(() => setNextCall(contact.id, iso), () => setNext(previous));
  };

  const saveNote = () => {
    const body = draft.trim();
    if (!body) return;
    startTransition(async () => {
      setError('');
      const result = await addNote(contact.id, body);
      if (result.ok && result.data) {
        setNotes((n) => [...n, { id: result.data!.id, body, created_at: result.data!.created_at, author: result.data!.author }]);
        setDraft('');
      } else if (!result.ok) setError(result.error);
    });
  };

  const removeNote = (id: string) => {
    if (!confirm('Obrisati belešku?')) return;
    const previous = notes;
    setNotes((n) => n.filter((x) => x.id !== id));
    run(() => deleteNote(id), () => setNotes(previous));
  };

  const summary = latest
    ? latest.kind === 'b'
      ? `${latest.b.house_name} · ${short(latest.b.check_in)}–${short(latest.b.check_out)} · ${latest.b.guests} os. · €${Math.round(latest.b.quoted_total)}`
      : latest.a.source === 'pomoc' ? `🤝 Nudi smeštaj (Barič) · ${latest.a.location}` : `Prijava vlasnika${latest.a.source === 'meta' ? ' (Meta)' : ''} · ${latest.a.location}`
    : 'Samo beleške';

  const chip = 'rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition-colors disabled:opacity-60';

  return (
    <li
      ref={ref}
      className={`scroll-mt-24 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ${
        focused ? 'ring-2 ring-accent' : overdue ? 'ring-accent-dark/50' : 'ring-primary/5'
      }`}
    >
      {/* Short summary – tap to open */}
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-start gap-3 p-4 text-left">
        <span
          className={`mt-0.5 grid size-10 shrink-0 place-items-center rounded-full ${
            contact.applications.length ? 'bg-sand text-primary' : 'bg-primary/10 text-primary'
          }`}
          aria-hidden
        >
          {contact.applications.length ? <KeyRound className="size-5" /> : <Home className="size-5" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-semibold text-primary">{contact.name}</span>
            {fresh && <span className="rounded-full bg-accent-dark px-2 py-0.5 text-[11px] font-bold uppercase text-white">Novo</span>}
            {contact.applications.some((a) => a.source === 'meta') && (
              <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-sky-900">Meta</span>
            )}
            {times > 1 && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">javio se {times}×</span>
            )}
          </span>
          <span className="mt-0.5 block truncate text-sm text-text/75">{summary}</span>
          <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text/60">
            <span>{latest ? ago(latest.at, now) : ''}</span>
            <span className={`inline-flex items-center gap-1 ${assigned ? 'text-primary' : 'text-accent-dark'}`}>
              <UserRound className="size-3.5" aria-hidden /> {nameOf(assigned) ?? 'niko'}
            </span>
            {nextCall && (
              <span className={`inline-flex items-center gap-1 font-semibold ${overdue ? 'text-accent-dark' : 'text-primary'}`}>
                <AlarmClock className="size-3.5" aria-hidden /> {overdue ? 'kasni · ' : ''}{whenText(nextCall, now)}
              </span>
            )}
            {notes.length > 0 && (
              <span className="inline-flex items-center gap-1"><StickyNote className="size-3.5" aria-hidden /> {notes.length}</span>
            )}
          </span>
        </span>
        <ChevronDown className={`mt-2 size-5 shrink-0 text-text/40 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>

      {phoneOnTop && <PhoneLinks phone={contact.phone!} className="-mt-1 px-4 pb-4 pl-[4.25rem]" />}

      {open && (
        <div className="space-y-4 border-t border-primary/10 bg-background/40 p-4">
          {contact.phone && !phoneOnTop && <PhoneLinks phone={contact.phone} />}

          {contact.virtual ? (
            <p className="text-sm text-text/70">Broj telefona nije prepoznat, pa ova osoba nema karticu za dodelu i beleške.</p>
          ) : (
            <>
              {/* Who handles it */}
              <section aria-label="Ko radi">
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-text/60">Ko radi</p>
                <div className="flex flex-wrap gap-1.5">
                  {team.map((t) => (
                    <button key={t.user_id} type="button" disabled={pending} onClick={() => assign(t.user_id)} aria-pressed={assigned === t.user_id}
                      className={`${chip} ${assigned === t.user_id ? 'bg-primary text-white ring-primary' : 'bg-white text-primary ring-primary/20'}`}>
                      {t.user_id === me ? `Ja (${t.name})` : t.name}
                    </button>
                  ))}
                  <button type="button" disabled={pending} onClick={() => assign(null)} aria-pressed={!assigned}
                    className={`${chip} ${!assigned ? 'bg-gray-500 text-white ring-gray-500' : 'bg-white text-text/70 ring-primary/20'}`}>
                    Niko
                  </button>
                </div>
              </section>

              {/* Call again */}
              <section aria-label="Pozovi ponovo">
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-text/60">Pozovi ponovo</p>
                {nextCall && (
                  <p className={`mb-2 flex flex-wrap items-center gap-2 text-sm font-medium ${overdue ? 'text-accent-dark' : 'text-primary'}`}>
                    <AlarmClock className="size-4" aria-hidden /> {whenText(nextCall, now)}
                    <button type="button" disabled={pending} onClick={() => remind(null)}
                      className={`${chip} inline-flex items-center gap-1 bg-primary text-white ring-primary`}>
                      <Check className="size-3.5" aria-hidden /> Obavljeno
                    </button>
                  </p>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {quickTimes(new Date()).map((q) => (
                    <button key={q.label} type="button" disabled={pending} onClick={() => remind(q.at)} className={`${chip} bg-white text-primary ring-primary/20`}>
                      {q.label}
                    </button>
                  ))}
                </div>
                <div className="mt-2 flex gap-2">
                  <input type="datetime-local" value={custom} min={localInput(new Date())} onChange={(e) => setCustom(e.target.value)}
                    aria-label="Drugo vreme" className="h-10 min-w-0 flex-1 rounded-lg border border-primary/15 bg-white px-2 text-sm" />
                  <button type="button" disabled={!custom || pending} onClick={() => remind(new Date(custom))}
                    className="rounded-lg bg-primary px-3 text-sm font-semibold text-white disabled:opacity-40">
                    Postavi
                  </button>
                </div>
              </section>

              {/* Notes */}
              <section aria-label="Beleške">
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-text/60">Beleške</p>
                {notes.length > 0 && (
                  <ul className="mb-2 space-y-1.5">
                    {notes.map((n) => (
                      <li key={n.id} className="flex items-start gap-2 rounded-lg bg-white p-2.5 text-sm ring-1 ring-primary/10">
                        <span className="flex-1">
                          <span className="whitespace-pre-line">{n.body}</span>
                          <span className="mt-0.5 block text-xs text-text/55">{nameOf(n.author) ?? '—'} · {ago(n.created_at, now)}</span>
                        </span>
                        <button type="button" onClick={() => removeNote(n.id)} aria-label="Obrišite belešku" className="rounded p-1 text-text/40 hover:text-accent-dark">
                          <Trash2 className="size-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="flex gap-2">
                  <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={2} maxLength={2000}
                    placeholder="Npr. vlasnik potvrđuje do sutra, gost hoće i žurku…" aria-label="Nova beleška"
                    className="min-w-0 flex-1 rounded-lg border border-primary/15 bg-white p-2 text-sm" />
                  <button type="button" disabled={!draft.trim() || pending} onClick={saveNote}
                    className="self-end rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white disabled:opacity-40">
                    Dodaj
                  </button>
                </div>
              </section>
            </>
          )}

          {error && <p className="text-sm font-medium text-accent-dark">{error}</p>}

          {/* What they sent */}
          {latest && (
            <section aria-label="Šta je poslao">
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-text/60">
                <CalendarDays className="size-3.5" aria-hidden /> {items.length > 1 ? 'Poslednje' : 'Poslao'}
              </p>
              <ul className="space-y-3">
                {[latest, ...(showOlder ? older : [])].map((it) =>
                  it.kind === 'b' ? (
                    <BookingRequestRow key={it.b.id} request={it.b} now={now} />
                  ) : (
                    <li key={it.a.id} className="list-none">
                      <ul className="overflow-hidden rounded-2xl bg-white shadow-sm"><ApplicationRow application={it.a} /></ul>
                    </li>
                  )
                )}
              </ul>
              {older.length > 0 && !showOlder && (
                <button type="button" onClick={() => setShowOlder(true)} className="mt-2 text-sm font-semibold text-primary underline">
                  Prikaži ranije ({older.length})
                </button>
              )}
            </section>
          )}
        </div>
      )}
    </li>
  );
}
