'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient, getAdminUser } from '@/lib/supabase/server';
import { sendMorningSummary, sendPush } from '@/lib/push';

/** Team app actions (migration 0041): inbox cards, notes, reminders, notifications, my name */

export type TeamResult<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

const MIGRATION = 'Prvo pokrenite migraciju 0041 u Supabase-u.';

async function session() {
  const user = await getAdminUser();
  if (!user) throw new Error('Niste prijavljeni kao administrator.');
  return { user, supabase: await createAdminClient() };
}

const failed = (error: { message: string } | null): TeamResult<never> | null =>
  error ? { ok: false, error: /contacts|contact_notes|push_subscriptions|display_name/.test(error.message) ? MIGRATION : error.message } : null;

const isUuid = (id: string) => /^[0-9a-f-]{36}$/i.test(id);

/** Who handles this person (null = nobody) */
export async function assignContact(contactId: string, userId: string | null): Promise<TeamResult> {
  if (!isUuid(contactId) || (userId !== null && !isUuid(userId))) return { ok: false, error: 'Neispravan unos.' };
  const { supabase } = await session();
  const { error } = await supabase.from('contacts').update({ assigned_to: userId }).eq('id', contactId);
  return failed(error) ?? (revalidatePath('/admin/sanduce'), { ok: true });
}

/** "Call again at…" (null = done, no reminder). Sent as a notification when the time comes. */
export async function setNextCall(contactId: string, iso: string | null): Promise<TeamResult> {
  if (!isUuid(contactId)) return { ok: false, error: 'Neispravan unos.' };
  if (iso !== null && Number.isNaN(Date.parse(iso))) return { ok: false, error: 'Neispravno vreme.' };
  const { user, supabase } = await session();
  const update: Record<string, unknown> = { next_call_at: iso ? new Date(iso).toISOString() : null, reminded_at: null };
  const { error } = await supabase.from('contacts').update(update).eq('id', contactId);
  if (error) return failed(error)!;
  // Whoever sets a reminder for nobody's person takes it
  if (iso) await supabase.from('contacts').update({ assigned_to: user.id }).eq('id', contactId).is('assigned_to', null);
  revalidatePath('/admin/sanduce');
  return { ok: true };
}

export async function addNote(contactId: string, body: string): Promise<TeamResult<{ id: string; created_at: string; author: string }>> {
  const text = String(body ?? '').trim();
  if (!isUuid(contactId) || text.length < 1 || text.length > 2000) return { ok: false, error: 'Beleška je prazna ili preduga.' };
  const { user, supabase } = await session();
  const { data, error } = await supabase
    .from('contact_notes')
    .insert({ contact_id: contactId, body: text, author: user.id })
    .select('id, created_at')
    .single();
  if (error) return failed(error)!;
  revalidatePath('/admin/sanduce');
  return { ok: true, data: { id: data.id, created_at: data.created_at, author: user.id } };
}

export async function deleteNote(id: string): Promise<TeamResult> {
  if (!isUuid(id)) return { ok: false, error: 'Neispravan unos.' };
  const { supabase } = await session();
  const { error } = await supabase.from('contact_notes').delete().eq('id', id);
  return failed(error) ?? (revalidatePath('/admin/sanduce'), { ok: true });
}

// ───────────── Notifications on this phone ─────────────

export async function savePushSubscription(input: { endpoint: string; p256dh: string; auth: string; device: string }): Promise<TeamResult> {
  const endpoint = String(input?.endpoint ?? '');
  if (!/^https:\/\//.test(endpoint) || endpoint.length > 999 || !input.p256dh || !input.auth) {
    return { ok: false, error: 'Telefon nije poslao ispravne podatke za obaveštenja.' };
  }
  const { user, supabase } = await session();
  const { error } = await supabase.from('push_subscriptions').upsert({
    endpoint,
    user_id: user.id,
    p256dh: String(input.p256dh).slice(0, 200),
    auth: String(input.auth).slice(0, 100),
    device: String(input.device ?? '').slice(0, 120) || null,
  });
  return failed(error) ?? { ok: true };
}

export async function removePushSubscription(endpoint: string): Promise<TeamResult> {
  const { supabase } = await session();
  const { error } = await supabase.from('push_subscriptions').delete().eq('endpoint', String(endpoint));
  return failed(error) ?? { ok: true };
}

/** Test notification to all of my own devices */
export async function sendTestPush(): Promise<TeamResult<{ sent: number }>> {
  const { user, supabase } = await session();
  const { data, error } = await supabase.from('push_subscriptions').select('endpoint, p256dh, auth, user_id').eq('user_id', user.id);
  if (error) return failed(error)!;
  if (!process.env.VAPID_PRIVATE_KEY || !process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || !process.env.PUSH_SECRET) {
    return { ok: false, error: 'Na serveru fale ključevi za obaveštenja (VAPID_PRIVATE_KEY, NEXT_PUBLIC_VAPID_PUBLIC_KEY, PUSH_SECRET).' };
  }
  const sent = await sendPush(data ?? [], {
    title: '✅ Obaveštenja rade',
    body: 'Ovako će stizati novi upiti i prijave vlasnika.',
    url: '/admin/sanduce',
  });
  return { ok: true, data: { sent } };
}

/** "Pošaljite jutarnji pregled sada": today's 9:00 summary, only to my devices */
export async function sendMorningNow(): Promise<TeamResult<{ sent: number }>> {
  const { user } = await session();
  const sent = await sendMorningSummary({ force: true, onlyUser: user.id });
  if (sent === null) return { ok: false, error: 'Prvo pokrenite migraciju 0044 u Supabase-u (i proverite ključeve za obaveštenja).' };
  return { ok: true, data: { sent } };
}

// ───────────── My name in the team ─────────────

export async function setMyName(name: string): Promise<TeamResult> {
  const value = String(name ?? '').trim();
  if (value.length < 1 || value.length > 40) return { ok: false, error: 'Ime: od 1 do 40 znakova.' };
  const { user, supabase } = await session();
  const { error } = await supabase.from('admins').update({ display_name: value }).eq('user_id', user.id);
  if (error) return failed(error)!;
  revalidatePath('/admin', 'layout');
  return { ok: true };
}

// ───────────── Meta lead ads (migration 0042) ─────────────

/** "Proveri sada": brings in new Meta leads right away */
export async function checkMetaNow(): Promise<TeamResult<{ forms: number; imported: number }>> {
  await session();
  const { syncMetaLeads } = await import('@/lib/meta-leads');
  const result = await syncMetaLeads({ force: true });
  if (!result || !result.ok) return { ok: false, error: result?.error ?? 'Nije uspelo.' };
  revalidatePath('/admin', 'layout');
  return { ok: true, data: { forms: result.forms, imported: result.imported } };
}

/** Turns on instant leads (Meta calls the site the moment someone fills the form) */
export async function connectMetaInstant(): Promise<TeamResult> {
  await session();
  const { metaConfigured, subscribePageToLeads } = await import('@/lib/meta-leads');
  if (!metaConfigured()) return { ok: false, error: 'Meta nije povezana (fale META_ACCESS_TOKEN i META_PAGE_ID).' };
  try {
    await subscribePageToLeads();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}
