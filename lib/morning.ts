/**
 * The 9:00 morning summary on the team's phones (migration 0044): only things to do today, most
 * urgent first. Nothing to do → no notification. Kept free of server code so it can be tested.
 */

export type MorningSummary = {
  new_bookings: number;
  bookings_waiting: number;
  arrivals_today: string[];
  arrivals_tomorrow: string[];
  review_links: number;
  reviews_pending: number;
  new_owners: number;
  owners_old: number;
  calls: { assigned_to: string | null; overdue: boolean }[];
};

const houses = (names: string[]) => {
  const unique = [...new Set(names)];
  return unique.length <= 2 ? unique.join(', ') : `${unique.slice(0, 2).join(', ')} i još ${unique.length - 2}`;
};

/** Lines of the summary for one team member (their own calls are counted apart) */
export function morningLines(s: MorningSummary, userId: string): string[] {
  const lines: string[] = [];
  const due = s.calls.filter((c) => !c.overdue);
  const missed = s.calls.filter((c) => c.overdue);
  const mine = (list: typeof s.calls) => list.filter((c) => c.assigned_to === userId).length;

  if (s.arrivals_today.length) lines.push(`🏡 Danas dolaze gosti: ${houses(s.arrivals_today)}`);
  if (missed.length) {
    const m = mine(missed);
    lines.push(`⏰ Propušteni pozivi: ${missed.length}${m && m !== missed.length ? ` (vaših ${m})` : ''}`);
  }
  if (due.length) {
    const m = mine(due);
    lines.push(`📞 Zvati danas: ${due.length}${m && m !== due.length ? ` (vaših ${m})` : ''}`);
  }
  if (s.new_bookings) lines.push(`✉️ Novi upiti gostiju: ${s.new_bookings}`);
  if (s.new_owners) {
    lines.push(`🏠 Vlasnici koje niko nije zvao: ${s.new_owners}${s.owners_old ? ` (${s.owners_old} čeka duže od dan)` : ''}`);
  }
  if (s.bookings_waiting) lines.push(`⌛ Upiti bez odgovora 2+ dana: ${s.bookings_waiting}`);
  if (s.arrivals_tomorrow.length) lines.push(`🧳 Sutra dolaze: ${houses(s.arrivals_tomorrow)}`);
  if (s.review_links) lines.push(`⭐ Pošaljite link za ocenu: ${s.review_links}`);
  if (s.reviews_pending) lines.push(`📝 Ocene čekaju odobrenje: ${s.reviews_pending}`);
  return lines;
}

/** Notification for one person, or null when there is nothing to do */
export function morningMessage(s: MorningSummary, userId: string): { title: string; body: string } | null {
  const lines = morningLines(s, userId);
  if (!lines.length) return null;
  return { title: '☀️ Dobro jutro – danas', body: lines.join('\n') };
}
