import 'server-only';
import { createAdminClient } from '@/lib/supabase/server';
import { listBookingRequests, listOwnerApplications } from '@/lib/admin-data';
import { computeStats, type Period, type StatsMember } from '@/lib/stats';

/** Everything admin → Statistika needs, read once and counted in lib/stats.ts */
export async function getStats(period: Period) {
  const supabase = await createAdminClient();
  const [bookings, applications, houses, destinations, reviews, contacts, team] = await Promise.all([
    listBookingRequests(),
    listOwnerApplications(),
    supabase.from('houses').select('id, name, destination_id, is_published'),
    supabase.from('destinations').select('id, name'),
    supabase.from('reviews').select('house_id, rating, status'),
    supabase.from('contacts').select('id, assigned_to'),
    supabase.rpc('admin_team'),
  ]);
  if (houses.error) throw new Error(houses.error.message);
  return {
    stats: computeStats(
      {
        bookings,
        // Offers of free places for Barič (0065) are not owner applications for the business numbers
        applications: applications.filter((a) => a.source !== 'pomoc') as (typeof applications[number] & { source?: 'site' | 'meta' })[],
        houses: houses.data ?? [],
        destinations: destinations.data ?? [],
        // Before migrations 0013/0041 these tables don't exist: counted as empty
        reviews: reviews.error ? [] : (reviews.data ?? []),
        contacts: contacts.error ? [] : (contacts.data ?? []),
        team: team.error ? [] : ((team.data as StatsMember[] | null) ?? []),
      },
      period,
      new Date()
    ),
    /** Migration 0043 run: reply times are being recorded */
    timesRecorded: bookings.some((b) => 'contacted_at' in b) || applications.some((a) => 'contacted_at' in a),
  };
}
