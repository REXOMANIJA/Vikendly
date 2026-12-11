import { morningLines, morningMessage, type MorningSummary } from '@/lib/morning';

const quiet: MorningSummary = {
  new_bookings: 0, bookings_waiting: 0, arrivals_today: [], arrivals_tomorrow: [], review_links: 0,
  reviews_pending: 0, new_owners: 0, owners_old: 0, calls: [],
};

describe('morning summary', () => {
  it('nothing to do → no notification', () => {
    expect(morningMessage(quiet, 'u1')).toBeNull();
  });

  it('most urgent first, own calls counted apart', () => {
    const lines = morningLines(
      {
        ...quiet,
        arrivals_today: ['Kutak u Vraniću'],
        new_bookings: 2,
        new_owners: 5,
        owners_old: 3,
        calls: [
          { assigned_to: 'u1', overdue: false },
          { assigned_to: 'u2', overdue: false },
          { assigned_to: 'u1', overdue: true },
        ],
        review_links: 1,
      },
      'u1'
    );
    expect(lines).toEqual([
      '🏡 Danas dolaze gosti: Kutak u Vraniću',
      '⏰ Propušteni pozivi: 1',
      '📞 Zvati danas: 2 (vaših 1)',
      '✉️ Novi upiti gostiju: 2',
      '🏠 Vlasnici koje niko nije zvao: 5 (3 čeka duže od dan)',
      '⭐ Pošaljite link za ocenu: 1',
    ]);
  });

  it('many houses are shortened', () => {
    const [line] = morningLines({ ...quiet, arrivals_tomorrow: ['A', 'B', 'C', 'C'] }, 'u1');
    expect(line).toBe('🧳 Sutra dolaze: A, B i još 1');
  });

  it('title and lines in the body', () => {
    expect(morningMessage({ ...quiet, reviews_pending: 1 }, 'u1')).toEqual({
      title: '☀️ Dobro jutro – danas',
      body: '📝 Ocene čekaju odobrenje: 1',
    });
  });
});
