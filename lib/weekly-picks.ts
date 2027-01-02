import { getUpcomingWeekend, toDateParam } from '@/lib/dates';
import { countNights, isVenue, quoteStay, stayMinNights } from '@/lib/pricing';
import { completenessPoints, dailyShuffle, newPoints, reviewPoints } from '@/lib/ranking';
import type { House } from '@/types';

/**
 * "Izdvojeno za ovaj vikend" on the homepage: the site picks the houses itself and changes them
 * once a week (on Saturday, when the section moves on to the next weekend).
 *
 * Who can be picked: a house with photos and beds that can be booked for just that weekend
 * (two nights are enough, and it has a price). Party-only venues are left out.
 *
 * Who is picked (points, higher first):
 *   - Waiting (10 for every week since it was last shown): this matters most, so every house
 *     gets its turn. Houses shown last week sit out.
 *   - Season (up to 12): fireplace, sauna, hot tub, skiing in winter; pool, river, lake in summer.
 *   - Complete listing (up to 10), guest reviews (up to 10), visited by the team (4), new (up to 5).
 *   - A small weekly shuffle (up to 6).
 * At most two houses from the same destination.
 *
 * Nothing is saved: the weeks since FIRST_FRIDAY are replayed from the list of houses, so the
 * answer is the same all week. A house added during the week joins from the next one.
 */

const FIRST_FRIDAY = new Date(2027, 0, 8);
const MAX_PER_DESTINATION = 2;

const WINTER = ['fireplace', 'wood_stove', 'hot_tub', 'wood_hot_tub', 'sauna', 'steam_room', 'indoor_pool', 'heated_pool', 'near_ski'];
const SUMMER = ['pool', 'river_access', 'lake_access', 'beach_access', 'ac', 'summer_kitchen', 'gazebo', 'sun_loungers'];
const SPRING_AUTUMN = ['fireplace', 'hot_tub', 'sauna', 'bbq', 'fire_pit', 'gazebo', 'hiking_trails', 'forest_view', 'mountain_view'];

export function seasonPoints(house: Pick<House, 'amenities'>, date: Date): number {
  const month = date.getMonth();
  const wanted = month >= 10 || month <= 2 ? WINTER : month >= 5 && month <= 7 ? SUMMER : SPRING_AUTUMN;
  return Math.min(3, wanted.filter((id) => house.amenities.includes(id)).length) * 4;
}

const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

function bookableForWeekend(house: House, friday: Date): boolean {
  if (!house.photos.length || isVenue(house)) return false;
  const sunday = addDays(friday, 2);
  if (stayMinNights(house, friday, sunday) > countNights(friday, sunday)) return false;
  return (quoteStay(house, friday, sunday, 1)?.total ?? 0) > 0;
}

/** The houses for the weekend that is coming up on `today`, in the order to show them */
export function weeklyPicks<T extends House>(houses: T[], limit = 6, today: Date = new Date()): T[] {
  const target = getUpcomingWeekend(today).checkIn;
  const lastShown = new Map<string, number>();
  let picks: T[] = [];

  let friday = target < FIRST_FRIDAY ? target : FIRST_FRIDAY;
  for (let week = 0; friday <= target; week++, friday = addDays(friday, 7)) {
    const weekStart = addDays(friday, -6); // Saturday, when this weekend came on the homepage
    const shuffleDay = new Date(`${toDateParam(friday)}T12:00:00Z`);
    const score = new Map<string, number>();
    const candidates = houses.filter((h) => {
      if (h.createdAt && new Date(h.createdAt) >= weekStart) return false;
      if (!bookableForWeekend(h, friday)) return false;
      // Never shown = waiting since the first week the house was here
      if (!lastShown.has(h.id)) lastShown.set(h.id, week - 2);
      score.set(
        h.id,
        (week - lastShown.get(h.id)!) * 10 +
          seasonPoints(h, friday) +
          completenessPoints(h) * 0.4 +
          reviewPoints(h) / 3 +
          (h.verifiedAt ? 4 : 0) +
          newPoints(h, friday) / 2 +
          dailyShuffle(h.id, shuffleDay) * 6
      );
      return true;
    });
    candidates.sort((a, b) => score.get(b.id)! - score.get(a.id)! || a.id.localeCompare(b.id));

    const rested = (h: T) => lastShown.get(h.id) !== week - 1;
    const chosen: T[] = [];
    const take = (allowed: (h: T) => boolean) => {
      for (const h of candidates) {
        if (chosen.length < limit && !chosen.includes(h) && allowed(h)) chosen.push(h);
      }
    };
    take((h) => rested(h) && chosen.filter((c) => c.destinationId === h.destinationId).length < MAX_PER_DESTINATION);
    // Too few houses to choose from: loosen the rules rather than leave empty places
    take(rested);
    take(() => true);

    for (const h of chosen) lastShown.set(h.id, week);
    picks = chosen;
  }
  return picks;
}
