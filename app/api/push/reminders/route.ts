import { NextResponse } from 'next/server';
import { sendDueReminders } from '@/lib/push';
import { metaConfigured, syncMetaLeads } from '@/lib/meta-leads';

/**
 * Called every 5 minutes by Supabase (pg_cron, migration 0041): sends "call again" reminders
 * that are due, and brings in new Meta lead-ad leads (migration 0042). Safe for anyone to call:
 * it only sends reminders whose time has come (once each) and only saves leads Meta has.
 */
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET() {
  const [sent, meta] = await Promise.all([
    sendDueReminders(),
    metaConfigured() ? syncMetaLeads() : Promise.resolve(undefined),
  ]);
  return NextResponse.json({ ok: true, sent, meta: meta === null ? null : meta ? (meta.ok ? { imported: meta.imported } : { error: true }) : null });
}
