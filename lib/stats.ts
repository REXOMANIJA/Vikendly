/**
 * Admin → Statistika: all numbers are counted here from plain rows, so they can be tested.
 * Dates are counted in Belgrade time. A "period" keeps the rows created in the last N days.
 */
import { dayKey } from '@/lib/admin-format';

export type StatsBooking = {
  id: string;
  house_id: string | null;
  house_name: string;
  check_in: string;
  check_out: string;
  guests: number;
  party_guests?: number | null;
  quoted_total: number;
  locale: string;
  status: 'new' | 'contacted' | 'confirmed' | 'declined';
  created_at: string;
  contact_id?: string | null;
  contacted_at?: string | null;
  closed_at?: string | null;
  closed_by?: string | null;
};

export type StatsApplication = {
  id: string;
  location: string;
  status: 'new' | 'contacted' | 'visited' | 'published' | 'rejected';
  created_at: string;
  source?: 'site' | 'meta';
  campaign?: string | null;
  contact_id?: string | null;
  contacted_at?: string | null;
  closed_at?: string | null;
  closed_by?: string | null;
};

export type StatsHouse = { id: string; name: string; destination_id: string; is_published: boolean };
export type StatsDestination = { id: string; name: string };
export type StatsReview = { house_id: string; rating: number | null; status: string };
export type StatsContact = { id: string; assigned_to: string | null };
export type StatsMember = { user_id: string; name: string };

export type Period = '30' | '90' | '365' | 'all';
export const PERIODS: [Period, string][] = [
  ['30', '30 dana'],
  ['90', '3 meseca'],
  ['365', '12 meseci'],
  ['all', 'Sve'],
];
export const parsePeriod = (v: string | undefined): Period => (PERIODS.some(([p]) => p === v) ? (v as Period) : '90');

const DAY = 86400000;
const nights = (b: { check_in: string; check_out: string }) =>
  Math.max(1, Math.round((Date.parse(b.check_out) - Date.parse(b.check_in)) / DAY));

export function median(values: number[]): number | null {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : null);

/** Monday of the week ("2026-12-07") or the month ("2026-12") of a moment, in Belgrade */
export function bucketKey(iso: string, by: 'week' | 'month'): string {
  const day = dayKey(new Date(iso));
  if (by === 'month') return day.slice(0, 7);
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

/** Every bucket from the first to the last one, so empty weeks/months show as 0 */
function bucketRange(from: string, to: string, by: 'week' | 'month'): string[] {
  const keys: string[] = [];
  if (by === 'week') {
    for (let d = new Date(`${from}T00:00:00Z`); d.toISOString().slice(0, 10) <= to; d.setUTCDate(d.getUTCDate() + 7)) {
      keys.push(d.toISOString().slice(0, 10));
    }
  } else {
    let [y, m] = from.split('-').map(Number);
    for (;;) {
      const key = `${y}-${String(m).padStart(2, '0')}`;
      if (key > to) break;
      keys.push(key);
      m++;
      if (m > 12) { m = 1; y++; }
    }
  }
  return keys;
}

type Row = { label: string; requests: number; confirmed: number; declined: number; value: number; reviews: number; rating: number | null; applications: number };

export type Stats = ReturnType<typeof computeStats>;

export function computeStats(
  input: {
    bookings: StatsBooking[];
    applications: StatsApplication[];
    houses: StatsHouse[];
    destinations: StatsDestination[];
    reviews: StatsReview[];
    contacts: StatsContact[];
    team: StatsMember[];
  },
  period: Period,
  now: Date
) {
  const since = period === 'all' ? 0 : now.getTime() - Number(period) * DAY;
  const inPeriod = <T extends { created_at: string }>(rows: T[]) => rows.filter((r) => Date.parse(r.created_at) >= since);
  const bookings = inPeriod(input.bookings);
  const applications = inPeriod(input.applications);

  // ── Over time ──
  const by: 'week' | 'month' = period === '30' || period === '90' ? 'week' : 'month';
  const firstMoment =
    period === 'all'
      ? Math.min(now.getTime(), ...[...bookings, ...applications].map((r) => Date.parse(r.created_at)))
      : since;
  const keys = bucketRange(bucketKey(new Date(firstMoment).toISOString(), by), bucketKey(now.toISOString(), by), by);
  const series = keys.map((key) => ({ key, bookings: 0, confirmed: 0, owners: 0, meta: 0 }));
  const seriesAt = new Map(series.map((s) => [s.key, s]));
  for (const b of bookings) {
    const s = seriesAt.get(bucketKey(b.created_at, by));
    if (s) { s.bookings++; if (b.status === 'confirmed') s.confirmed++; }
  }
  for (const a of applications) {
    const s = seriesAt.get(bucketKey(a.created_at, by));
    if (s) { s.owners++; if (a.source === 'meta') s.meta++; }
  }

  // ── Guest requests ──
  const count = <T>(rows: T[], f: (r: T) => boolean) => rows.filter(f).length;
  const confirmed = bookings.filter((b) => b.status === 'confirmed');
  const declined = count(bookings, (b) => b.status === 'declined');
  const decided = confirmed.length + declined;
  const value = confirmed.reduce((sum, b) => sum + (Number(b.quoted_total) || 0), 0);
  const replyHours = bookings
    .filter((b) => b.contacted_at)
    .map((b) => (Date.parse(b.contacted_at!) - Date.parse(b.created_at)) / 3600000)
    .filter((h) => h >= 0);
  const leadDays = bookings.map((b) => (Date.parse(b.check_in) - Date.parse(dayKey(new Date(b.created_at)))) / DAY).filter((d) => d >= 0);

  const sizes: [string, (n: number) => boolean][] = [
    ['1–4', (n) => n <= 4],
    ['5–8', (n) => n >= 5 && n <= 8],
    ['9–15', (n) => n >= 9 && n <= 15],
    ['16–30', (n) => n >= 16 && n <= 30],
    ['31+', (n) => n > 30],
  ];
  const groupOf = (b: StatsBooking) => Math.max(b.guests ?? 0, b.party_guests ?? 0);
  const arrivalMonths = Array.from({ length: 12 }, (_, i) => ({ month: i, requests: 0, confirmed: 0 }));
  for (const b of bookings) {
    const m = Number(b.check_in.slice(5, 7)) - 1;
    if (m >= 0 && m < 12) { arrivalMonths[m].requests++; if (b.status === 'confirmed') arrivalMonths[m].confirmed++; }
  }

  const guests = {
    total: bookings.length,
    status: {
      new: count(bookings, (b) => b.status === 'new'),
      contacted: count(bookings, (b) => b.status === 'contacted'),
      confirmed: confirmed.length,
      declined,
    },
    /** Of the requests that were decided (confirmed or declined) */
    confirmRate: pct(confirmed.length, decided),
    value,
    averageValue: confirmed.length ? Math.round(value / confirmed.length) : null,
    nightsMedian: median(bookings.map(nights)),
    guestsMedian: median(bookings.map(groupOf)),
    parties: count(bookings, (b) => (b.party_guests ?? 0) > 0),
    english: count(bookings, (b) => b.locale === 'en'),
    /** Hours from request to the first answer (known from migration 0043 on) */
    replyHoursMedian: median(replyHours),
    replyMeasured: replyHours.length,
    repliedWithinHour: count(replyHours, (h) => h <= 1),
    leadDaysMedian: median(leadDays),
    sizes: sizes.map(([label, f]) => ({ label, count: count(bookings, (b) => f(groupOf(b))) })),
    arrivalMonths,
  };

  // ── Per house and per destination ──
  const houseById = new Map(input.houses.map((h) => [h.id, h]));
  const destName = new Map(input.destinations.map((d) => [d.id, d.name]));
  const empty = (label: string): Row => ({ label, requests: 0, confirmed: 0, declined: 0, value: 0, reviews: 0, rating: null, applications: 0 });
  const perHouse = new Map<string, Row>();
  const perDest = new Map<string, Row>();
  const destOfHouse = (id: string | null) => (id ? houseById.get(id)?.destination_id : undefined);
  for (const b of bookings) {
    const key = b.house_id ?? `deleted:${b.house_name}`;
    const house = perHouse.get(key) ?? empty(houseById.get(b.house_id ?? '')?.name ?? `${b.house_name} (obrisana)`);
    const destId = destOfHouse(b.house_id) ?? '?';
    const dest = perDest.get(destId) ?? empty(destName.get(destId) ?? 'Bez destinacije');
    for (const row of [house, dest]) {
      row.requests++;
      if (b.status === 'confirmed') { row.confirmed++; row.value += Number(b.quoted_total) || 0; }
      if (b.status === 'declined') row.declined++;
    }
    perHouse.set(key, house);
    perDest.set(destId, dest);
  }
  // Reviews are counted for all time (there are few of them)
  const ratings = new Map<string, number[]>();
  for (const r of input.reviews) {
    if (r.status !== 'approved' || !r.rating) continue;
    ratings.set(r.house_id, [...(ratings.get(r.house_id) ?? []), r.rating]);
  }
  for (const [houseId, list] of ratings) {
    const house = perHouse.get(houseId) ?? empty(houseById.get(houseId)?.name ?? 'Obrisana kuća');
    house.reviews = list.length;
    house.rating = Math.round((list.reduce((a, b) => a + b, 0) / list.length) * 10) / 10;
    perHouse.set(houseId, house);
  }
  // Published houses without any request in the period still show (with 0)
  for (const h of input.houses) if (h.is_published && !perHouse.has(h.id)) perHouse.set(h.id, empty(h.name));
  // Owner applications by destination, matched by the written place
  const plain = (s: string) => s.toLowerCase().replace(/đ/g, 'dj').normalize('NFD').replace(/[̀-ͯ]/g, '');
  for (const a of applications) {
    const d = input.destinations.find((x) => plain(a.location).includes(plain(x.name)));
    const key = d?.id ?? '?';
    const row = perDest.get(key) ?? empty(d?.name ?? 'Bez destinacije');
    row.applications++;
    perDest.set(key, row);
  }
  const byRequests = (a: Row, b: Row) => b.requests - a.requests || b.confirmed - a.confirmed || b.applications - a.applications || a.label.localeCompare(b.label, 'sr');

  // ── Owner applications ──
  const daysToPublish = applications
    .filter((a) => a.status === 'published' && a.closed_at)
    .map((a) => (Date.parse(a.closed_at!) - Date.parse(a.created_at)) / DAY);
  const campaigns = new Map<string, number>();
  for (const a of applications) {
    if (a.source !== 'meta') continue;
    const name = a.campaign?.trim() || 'Meta (bez naziva)';
    campaigns.set(name, (campaigns.get(name) ?? 0) + 1);
  }
  const ownerReply = applications
    .filter((a) => a.contacted_at)
    .map((a) => (Date.parse(a.contacted_at!) - Date.parse(a.created_at)) / 3600000)
    .filter((h) => h >= 0);
  const owners = {
    total: applications.length,
    site: count(applications, (a) => (a.source ?? 'site') === 'site'),
    meta: count(applications, (a) => a.source === 'meta'),
    status: {
      new: count(applications, (a) => a.status === 'new'),
      contacted: count(applications, (a) => a.status === 'contacted'),
      visited: count(applications, (a) => a.status === 'visited'),
      published: count(applications, (a) => a.status === 'published'),
      rejected: count(applications, (a) => a.status === 'rejected'),
    },
    publishRate: pct(count(applications, (a) => a.status === 'published'), applications.length),
    daysToPublishMedian: median(daysToPublish),
    replyHoursMedian: median(ownerReply),
    campaigns: [...campaigns].map(([name, n]) => ({ name, count: n })).sort((a, b) => b.count - a.count),
  };

  // ── Per team member: who handles the person (inbox), and who closed it ──
  const assigned = new Map(input.contacts.map((c) => [c.id, c.assigned_to]));
  const members = input.team.map((m) => {
    const mine = <T extends { contact_id?: string | null; closed_by?: string | null }>(rows: T[]) =>
      rows.filter((r) => (r.closed_by ? r.closed_by === m.user_id : !!r.contact_id && assigned.get(r.contact_id) === m.user_id));
    const myBookings = mine(bookings);
    const myApps = mine(applications);
    const people = new Set([...bookings, ...applications].filter((r) => r.contact_id && assigned.get(r.contact_id) === m.user_id).map((r) => r.contact_id));
    return {
      name: m.name,
      people: people.size,
      confirmed: count(myBookings, (b) => b.status === 'confirmed'),
      value: myBookings.filter((b) => b.status === 'confirmed').reduce((s, b) => s + (Number(b.quoted_total) || 0), 0),
      published: count(myApps, (a) => a.status === 'published'),
    };
  });

  return {
    period,
    by,
    series,
    guests,
    owners,
    houses: [...perHouse.values()].sort(byRequests),
    destinations: [...perDest.values()].sort(byRequests),
    members,
    houseCount: { published: count(input.houses, (h) => h.is_published), hidden: count(input.houses, (h) => !h.is_published) },
  };
}
