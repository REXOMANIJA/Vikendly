import { bucketKey, computeStats, median, parsePeriod, type StatsBooking, type StatsApplication } from '@/lib/stats';

const now = new Date('2026-12-11T12:00:00Z');
const booking = (over: Partial<StatsBooking>): StatsBooking => ({
  id: Math.random().toString(36),
  house_id: 'h1',
  house_name: 'Kuća 1',
  check_in: '2026-12-25',
  check_out: '2026-12-27',
  guests: 6,
  party_guests: null,
  quoted_total: 200,
  locale: 'sr',
  status: 'new',
  created_at: '2026-12-10T10:00:00Z',
  ...over,
});
const application = (over: Partial<StatsApplication>): StatsApplication => ({
  id: Math.random().toString(36),
  location: 'Tara, Kaluđerske Bare',
  status: 'new',
  created_at: '2026-12-09T10:00:00Z',
  source: 'site',
  ...over,
});

const base = {
  houses: [
    { id: 'h1', name: 'Kuća 1', destination_id: 'tara', is_published: true },
    { id: 'h2', name: 'Kuća 2', destination_id: 'zlatibor', is_published: true },
    { id: 'h3', name: 'Skrivena', destination_id: 'tara', is_published: false },
  ],
  destinations: [{ id: 'tara', name: 'Tara' }, { id: 'zlatibor', name: 'Zlatibor' }],
  reviews: [
    { house_id: 'h1', rating: 5, status: 'approved' },
    { house_id: 'h1', rating: 4, status: 'approved' },
    { house_id: 'h1', rating: 1, status: 'hidden' },
  ],
  contacts: [{ id: 'c1', assigned_to: 'u1' }, { id: 'c2', assigned_to: 'u2' }],
  team: [{ user_id: 'u1', name: 'Vanja' }, { user_id: 'u2', name: 'Kolega' }],
};

describe('stats helpers', () => {
  it('median', () => {
    expect(median([])).toBeNull();
    expect(median([3, 1, 2])).toBe(2);
    expect(median([1, 2, 3, 4])).toBe(2.5);
  });
  it('weeks start on Monday, Belgrade time', () => {
    expect(bucketKey('2026-12-10T10:00:00Z', 'week')).toBe('2026-12-07');
    // Sunday 23:30 UTC is already Monday in Belgrade
    expect(bucketKey('2026-12-06T23:30:00Z', 'week')).toBe('2026-12-07');
    expect(bucketKey('2026-12-10T10:00:00Z', 'month')).toBe('2026-12');
  });
  it('unknown period falls back to 3 months', () => {
    expect(parsePeriod('x')).toBe('90');
    expect(parsePeriod('all')).toBe('all');
  });
});

describe('computeStats', () => {
  const stats = computeStats(
    {
      ...base,
      bookings: [
        booking({ status: 'confirmed', quoted_total: 300, contact_id: 'c1', contacted_at: '2026-12-10T10:30:00Z' }),
        booking({ status: 'confirmed', quoted_total: 100, house_id: 'h2', contact_id: 'c2', closed_by: 'u1', contacted_at: '2026-12-10T13:00:00Z' }),
        booking({ status: 'declined', party_guests: 40, locale: 'en' }),
        booking({ status: 'new', created_at: '2026-01-01T10:00:00Z', check_in: '2026-02-01', check_out: '2026-02-03' }), // outside 90 days
      ],
      applications: [
        application({ status: 'published', closed_at: '2026-12-11T10:00:00Z' }),
        application({ source: 'meta', campaign: 'Vlasnici dec', location: 'Zlatibor' }),
        application({ source: 'meta', campaign: 'Vlasnici dec', location: 'Negde' }),
      ],
    },
    '90',
    now
  );

  it('counts guest requests in the period', () => {
    expect(stats.guests.total).toBe(3);
    expect(stats.guests.status).toEqual({ new: 0, contacted: 0, confirmed: 2, declined: 1 });
    expect(stats.guests.confirmRate).toBe(67);
    expect(stats.guests.value).toBe(400);
    expect(stats.guests.averageValue).toBe(200);
    expect(stats.guests.parties).toBe(1);
    expect(stats.guests.english).toBe(1);
    expect(stats.guests.replyHoursMedian).toBe(1.75);
    expect(stats.guests.repliedWithinHour).toBe(1);
    expect(stats.guests.sizes.find((s) => s.label === '31+')?.count).toBe(1);
    expect(stats.guests.arrivalMonths[11].requests).toBe(3);
  });

  it('weekly series covers the whole period', () => {
    expect(stats.by).toBe('week');
    expect(stats.series.length).toBeGreaterThanOrEqual(13);
    const last = stats.series[stats.series.length - 1];
    expect(last.key).toBe('2026-12-07');
    expect(last).toMatchObject({ bookings: 3, confirmed: 2, owners: 3, meta: 2 });
  });

  it('per house, with reviews and published houses without requests', () => {
    const h1 = stats.houses.find((h) => h.label === 'Kuća 1')!;
    expect(h1).toMatchObject({ requests: 2, confirmed: 1, declined: 1, value: 300, reviews: 2, rating: 4.5 });
    expect(stats.houses.find((h) => h.label === 'Kuća 2')).toMatchObject({ requests: 1, confirmed: 1 });
    expect(stats.houses.some((h) => h.label === 'Skrivena')).toBe(false);
  });

  it('per destination, owner applications matched by place', () => {
    expect(stats.destinations.find((d) => d.label === 'Tara')).toMatchObject({ requests: 2, applications: 1 });
    expect(stats.destinations.find((d) => d.label === 'Zlatibor')).toMatchObject({ requests: 1, applications: 1 });
    expect(stats.destinations.find((d) => d.label === 'Bez destinacije')).toMatchObject({ applications: 1 });
  });

  it('owner applications by source and campaign', () => {
    expect(stats.owners).toMatchObject({ total: 3, site: 1, meta: 2, publishRate: 33 });
    expect(stats.owners.campaigns).toEqual([{ name: 'Vlasnici dec', count: 2 }]);
    expect(stats.owners.daysToPublishMedian).toBe(2);
  });

  it('per team member: closed_by wins over who handles the person', () => {
    expect(stats.members.find((m) => m.name === 'Vanja')).toMatchObject({ people: 1, confirmed: 2, value: 400 });
    expect(stats.members.find((m) => m.name === 'Kolega')).toMatchObject({ people: 1, confirmed: 0 });
  });

  it('"all" goes by month from the first row', () => {
    const all = computeStats({ ...base, bookings: [booking({ created_at: '2026-01-01T10:00:00Z' })], applications: [] }, 'all', now);
    expect(all.by).toBe('month');
    expect(all.series[0].key).toBe('2026-01');
    expect(all.series).toHaveLength(12);
  });
});
