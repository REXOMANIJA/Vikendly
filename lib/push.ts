import 'server-only';
import webpush from 'web-push';
import { getSupabase } from '@/lib/supabase/public';
import { morningMessage, type MorningSummary } from '@/lib/morning';

/**
 * Push notifications on the team's phones (the "Vikendly Tim" app = /admin installed on the
 * home screen). Needs NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and PUSH_SECRET (Vercel)
 * and migration 0041. Without them nothing is sent, and a failure never breaks a visitor's form.
 */

type Target = { endpoint: string; p256dh: string; auth: string; user_id: string };

export type PushMessage = {
  title: string;
  body: string;
  /** Page to open when the notification is tapped (admin path) */
  url: string;
  /** Same tag = replaces the older notification instead of stacking */
  tag?: string;
  /** Full address of a picture shown big under the text (Android only) */
  image?: string;
};

function configured(): boolean {
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv || !process.env.PUSH_SECRET) return false;
  // Apple only accepts a real https address here (never localhost)
  webpush.setVapidDetails('https://vikendly.com', pub, priv);
  return true;
}

/** Sends one message to the given devices; forgets devices that no longer accept notifications */
export async function sendPush(targets: Target[], message: PushMessage): Promise<number> {
  if (!configured() || targets.length === 0) return 0;
  const payload = JSON.stringify(message);
  let sent = 0;
  await Promise.all(
    targets.map(async (t) => {
      try {
        await webpush.sendNotification({ endpoint: t.endpoint, keys: { p256dh: t.p256dh, auth: t.auth } }, payload, {
          TTL: 60 * 60 * 24,
          urgency: 'high',
          timeout: 8000,
        });
        sent++;
      } catch (e) {
        const status = (e as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          await getSupabase().rpc('push_drop', { p_secret: process.env.PUSH_SECRET, p_endpoint: t.endpoint });
        } else {
          console.error('Push notification failed:', status ?? e);
        }
      }
    })
  );
  return sent;
}

/**
 * A new booking request / owner application / review: notifies every team device, unless the
 * same person (same phone or e-mail) already wrote in the last 7 days – then their card just
 * shows it, without a second notification. Returns whether it was such a repeat.
 */
export async function pushNewLead(
  message: Omit<PushMessage, 'url'> & { url?: string },
  who?: { phone?: string | null; email?: string | null }
): Promise<{ repeat: boolean }> {
  if (!configured()) return { repeat: false };
  const { data, error } = await getSupabase().rpc('push_prepare', {
    p_secret: process.env.PUSH_SECRET,
    p_phone: who?.phone ?? null,
    p_email: who?.email ?? null,
  });
  if (error || !data) {
    if (error && !/push_prepare/.test(error.message)) console.error('Push prepare failed:', error.message);
    return { repeat: false }; // before migration 0041
  }
  const info = data as { contact_id: string | null; repeat: boolean; targets: Target[] };
  if (info.repeat) return { repeat: true };
  const url = message.url ?? (info.contact_id ? `/admin/sanduce?k=${info.contact_id}` : '/admin/sanduce');
  await sendPush(info.targets, { ...message, url });
  return { repeat: false };
}

/**
 * 9:00 morning summary (migration 0044): the database decides when (once a day, 9–12 h Belgrade).
 * `force` sends it now (test button in Podešavanja), only to `onlyUser` when given.
 */
export async function sendMorningSummary(opts: { force?: boolean; onlyUser?: string } = {}): Promise<number | null> {
  if (!configured()) return null;
  const { data, error } = await getSupabase().rpc('morning_summary', {
    p_secret: process.env.PUSH_SECRET,
    p_force: opts.force === true,
  });
  if (error || !data) return error ? null : 0; // null = before migration 0044; 0 = not the time
  const { targets, ...summary } = data as MorningSummary & { targets: Target[] };
  let sent = 0;
  const users = [...new Set(targets.map((t) => t.user_id))].filter((u) => !opts.onlyUser || u === opts.onlyUser);
  for (const user of users) {
    const text = morningMessage(summary, user);
    if (!text && !opts.force) continue;
    sent += await sendPush(targets.filter((t) => t.user_id === user), {
      ...(text ?? { title: '☀️ Dobro jutro', body: 'Danas nema ništa hitno. ✓' }),
      url: '/admin',
      tag: 'morning',
    });
  }
  return sent;
}

/** Sends "call again" reminders that are due (called every 5 minutes by Supabase pg_cron) */
export async function sendDueReminders(): Promise<number> {
  if (!configured()) return 0;
  const { data, error } = await getSupabase().rpc('due_reminders', { p_secret: process.env.PUSH_SECRET });
  if (error || !data) return 0;
  const { due, targets } = data as {
    due: { contact_id: string; name: string; phone: string | null; assigned_to: string | null }[];
    targets: Target[];
  };
  let sent = 0;
  for (const d of due) {
    // To whoever handles this person; to everyone if nobody does
    const mine = d.assigned_to ? targets.filter((t) => t.user_id === d.assigned_to) : targets;
    sent += await sendPush(mine.length ? mine : targets, {
      title: `📞 Pozovite: ${d.name}`,
      body: d.phone ? `Podsetnik · ${d.phone}` : 'Podsetnik',
      url: `/admin/sanduce?k=${d.contact_id}`,
      tag: `call-${d.contact_id}`,
    });
  }
  return sent;
}
