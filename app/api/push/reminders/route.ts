import { NextResponse } from 'next/server';
import { sendDueReminders, sendMorningSummary } from '@/lib/push';
import { metaConfigured, syncMetaLeads } from '@/lib/meta-leads';

/**
 * Called every 5 minutes by Supabase (pg_cron, migration 0041): sends "call again" reminders
 * that are due, the 9:00 morning summary once a day (migration 0044), and brings in new Meta
 * lead-ad leads (migration 0042). Safe for anyone to call: reminders go out once each, the
 * morning summary once a day, and only leads Meta has are saved.
 */
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET() {
  const [sent, morning, meta] = await Promise.all([
    sendDueReminders(),
    sendMorningSummary(),
    metaConfigured() ? syncMetaLeads() : Promise.resolve(undefined),
  ]);
  return NextResponse.json({
    ok: true,
    sent,
    morning,
    meta: meta === null ? null : meta ? (meta.ok ? { imported: meta.imported } : { error: true }) : null,
  });
}
