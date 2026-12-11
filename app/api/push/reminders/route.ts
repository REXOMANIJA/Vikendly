import { NextResponse } from 'next/server';
import { sendDueReminders } from '@/lib/push';

/**
 * Called every 5 minutes by Supabase (pg_cron, migration 0041). Sends "call again" reminders
 * that are due. Safe for anyone to call: it only sends reminders whose time has come, once each.
 */
export const dynamic = 'force-dynamic';

export async function GET() {
  const sent = await sendDueReminders();
  return NextResponse.json({ ok: true, sent });
}
