'use client';

import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import ContactCard, { isOpen, hasNew } from '@/components/admin/ContactCard';
import type { Inbox as InboxData } from '@/lib/inbox-data';
import { slugify } from '@/lib/slug';
import { dayKey } from '@/lib/admin-format';

type Filter = 'open' | 'mine' | 'nobody' | 'due' | 'all';

const normalize = (text: string) => slugify(text).replace(/-/g, ' ');

/**
 * The team inbox: one card per person who wrote (guests and owners). Overdue "call again"
 * first, then people with something new, then the latest activity.
 */
export default function Inbox({ data, nowIso, focus }: { data: InboxData; nowIso: string; focus?: string }) {
  const now = useMemo(() => new Date(nowIso), [nowIso]);
  const [filter, setFilter] = useState<Filter>(focus ? 'all' : 'open');
  const [query, setQuery] = useState('');
  const today = dayKey(now);

  const tests: Record<Filter, (c: InboxData['contacts'][number]) => boolean> = {
    open: (c) => isOpen(c),
    mine: (c) => isOpen(c) && c.assigned_to === data.me,
    nobody: (c) => isOpen(c) && !c.assigned_to && !c.virtual,
    due: (c) => !!c.next_call_at && dayKey(new Date(c.next_call_at)) <= today,
    all: () => true,
  };
  const filters: { value: Filter; label: string }[] = [
    { value: 'open', label: 'Otvoreno' },
    { value: 'mine', label: 'Moje' },
    { value: 'nobody', label: 'Niko ne radi' },
    { value: 'due', label: 'Zvati danas' },
    { value: 'all', label: 'Sve' },
  ];

  const sorted = useMemo(() => {
    const rank = (c: InboxData['contacts'][number]) =>
      c.next_call_at && new Date(c.next_call_at) <= now ? 0 : hasNew(c) ? 1 : 2;
    return [...data.contacts].sort((a, b) => rank(a) - rank(b) || b.last_seen_at.localeCompare(a.last_seen_at));
  }, [data.contacts, now]);

  const visible = useMemo(() => {
    const words = normalize(query).split(' ').filter(Boolean);
    const digits = query.replace(/\D/g, '');
    return sorted.filter((c) => {
      if (!tests[filter](c)) return false;
      if (!words.length) return true;
      if (digits.length >= 4 && (c.phone ?? '').replace(/\D/g, '').includes(digits)) return true;
      const haystack = normalize(
        [c.name, c.email ?? '', ...c.bookings.map((b) => b.house_name), ...c.applications.map((a) => `${a.location} ${a.campaign ?? ''}`)].join(' ')
      );
      return words.every((w) => haystack.includes(w));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sorted, filter, query, data.me]);

  return (
    <>
      <div className="mb-4 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text/50" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ime, telefon, kuća, mesto…"
            aria-label="Pretraga"
            className="h-11 w-full rounded-xl border border-primary/15 bg-white pl-10 pr-10 focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Obrišite pretragu"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-text/60 hover:bg-background">
              <X className="size-4" />
            </button>
          )}
        </div>
        <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Filter">
          {filters.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              aria-pressed={filter === f.value}
              className={`shrink-0 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                filter === f.value ? 'bg-primary text-white' : 'bg-white text-text/80 ring-1 ring-primary/10 hover:bg-primary/10'
              }`}
            >
              {f.label} <span className="opacity-70">{data.contacts.filter(tests[f.value]).length}</span>
            </button>
          ))}
        </div>
      </div>

      <ul className="space-y-3">
        {visible.map((c) => (
          <ContactCard key={c.id} contact={c} team={data.team} me={data.me} now={now} focused={c.id === focus} />
        ))}
        {visible.length === 0 && (
          <li className="rounded-2xl bg-white p-10 text-center text-text/70 shadow-sm">
            {query ? 'Niko ne odgovara pretrazi.' : filter === 'open' ? 'Sve je rešeno. 🎉' : 'Ovde nema nikoga.'}
          </li>
        )}
      </ul>
    </>
  );
}
