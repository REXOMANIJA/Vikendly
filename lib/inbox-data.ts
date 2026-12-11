import 'server-only';
import { createAdminClient } from '@/lib/supabase/server';
import { listBookingRequests, listOwnerApplications, type BookingRequest, type OwnerApplication } from '@/lib/admin-data';

/**
 * The team inbox ("Sanduče", migration 0041): one card per person, with everything they sent
 * (booking requests, owner applications), who handles them, notes and a "call again" time.
 */

export type TeamMember = { user_id: string; name: string; email: string };

export type InboxNote = { id: string; body: string; created_at: string; author: string | null };

export type InboxContact = {
  /** Contact id; "x-…" for the rare request whose phone couldn't be read (no assigning/notes) */
  id: string;
  virtual: boolean;
  name: string;
  phone: string | null;
  email: string | null;
  assigned_to: string | null;
  next_call_at: string | null;
  last_seen_at: string;
  bookings: BookingRequest[];
  applications: OwnerApplication[];
  notes: InboxNote[];
};

export type Inbox = { contacts: InboxContact[]; team: TeamMember[]; me: string };

type ContactRow = Omit<InboxContact, 'virtual' | 'bookings' | 'applications' | 'notes'> & {
  contact_notes: InboxNote[] | null;
};

/** Null before migration 0041 is run */
export async function getInbox(): Promise<Inbox | null> {
  const supabase = await createAdminClient();
  const [contactsRes, teamRes, userRes, bookings, applications] = await Promise.all([
    supabase
      .from('contacts')
      .select('id, name, phone, email, assigned_to, next_call_at, last_seen_at, contact_notes(id, body, created_at, author)')
      .order('last_seen_at', { ascending: false }),
    supabase.rpc('admin_team'),
    supabase.auth.getUser(),
    listBookingRequests(),
    listOwnerApplications(),
  ]);
  if (contactsRes.error) return null;

  const byId = new Map<string, InboxContact>();
  for (const c of contactsRes.data as unknown as ContactRow[]) {
    const { contact_notes, ...rest } = c;
    byId.set(c.id, {
      ...rest,
      virtual: false,
      bookings: [],
      applications: [],
      notes: (contact_notes ?? []).sort((a, b) => a.created_at.localeCompare(b.created_at)),
    });
  }

  // Lists come newest first, so each card's items are newest first too
  const cardFor = (item: { id: string; contact_id?: string | null; name: string; phone: string; created_at: string }) => {
    const found = item.contact_id ? byId.get(item.contact_id) : undefined;
    if (found) return found;
    const virtual: InboxContact = {
      id: `x-${item.id}`, virtual: true, name: item.name, phone: item.phone, email: null, assigned_to: null,
      next_call_at: null, last_seen_at: item.created_at, bookings: [], applications: [], notes: [],
    };
    byId.set(virtual.id, virtual);
    return virtual;
  };
  for (const b of bookings) cardFor(b).bookings.push(b);
  for (const a of applications) cardFor(a).applications.push(a);

  return {
    contacts: [...byId.values()].filter((c) => c.bookings.length + c.applications.length > 0 || c.notes.length > 0),
    team: (teamRes.data as TeamMember[] | null) ?? [],
    me: userRes.data.user?.id ?? '',
  };
}

/** My own display name and the team, for the settings page */
export async function getTeamSettings(): Promise<{ team: TeamMember[]; me: string; ready: boolean }> {
  const supabase = await createAdminClient();
  const [{ data, error }, { data: user }] = await Promise.all([supabase.rpc('admin_team'), supabase.auth.getUser()]);
  return { team: (data as TeamMember[] | null) ?? [], me: user.user?.id ?? '', ready: !error };
}
