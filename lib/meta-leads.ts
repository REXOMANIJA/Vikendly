import 'server-only';
import { createHmac } from 'node:crypto';
import { getSupabase } from '@/lib/supabase/public';
import { pushNewLead } from '@/lib/push';
import { esc, notifyTeam } from '@/lib/telegram';
import { site } from '@/lib/site';
import { mapMetaLead, type MetaLead } from '@/lib/meta-lead-map';

/**
 * Meta (Facebook/Instagram) lead ads → Sanduče (migration 0042).
 * - Every 5 minutes (Supabase pg_cron → /api/push/reminders) all forms of the page are checked
 *   for new leads; the first check also brings in the last 90 days.
 * - Optionally Meta calls /api/meta/webhook the moment a lead arrives (instant).
 * Needs META_ACCESS_TOKEN (system user token with leads_retrieval) and META_PAGE_ID; optional
 * META_APP_SECRET (signed requests, webhook) and META_VERIFY_TOKEN (webhook set-up).
 */

const GRAPH = 'https://graph.facebook.com/v23.0';
const LEAD_FIELDS = 'id,created_time,field_data,ad_name,adset_name,campaign_name,form_id,platform,is_organic';
const BASIC_FIELDS = 'id,created_time,field_data,form_id,platform,is_organic';
/** Only leads this fresh get a phone notification (older ones come in quietly) */
const NOTIFY_WITHIN_MS = 2 * 60 * 60 * 1000;

export const metaConfigured = () => !!(process.env.META_ACCESS_TOKEN && process.env.META_PAGE_ID && process.env.PUSH_SECRET);

type GraphError = { error?: { message?: string; code?: number } };

const proof = (token: string) =>
  process.env.META_APP_SECRET ? createHmac('sha256', process.env.META_APP_SECRET).update(token).digest('hex') : null;

async function graph<T>(path: string, token: string, params: Record<string, string> = {}, method: 'GET' | 'POST' = 'GET'): Promise<T> {
  const url = path.startsWith('https://') ? new URL(path) : new URL(`${GRAPH}/${path.replace(/^\//, '')}`);
  if (!path.startsWith('https://')) {
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    url.searchParams.set('access_token', token);
    const p = proof(token);
    if (p) url.searchParams.set('appsecret_proof', p);
  }
  const res = await fetch(url, { method, signal: AbortSignal.timeout(15000), cache: 'no-store' });
  const body = (await res.json().catch(() => ({}))) as T & GraphError;
  if (!res.ok || body.error) throw new Error(body.error?.message ?? `Meta je vratila grešku ${res.status}`);
  return body;
}

/** All pages of a list (at most `maxPages`) */
async function all<T>(path: string, token: string, params: Record<string, string>, maxPages = 20): Promise<T[]> {
  const out: T[] = [];
  let page = await graph<{ data: T[]; paging?: { next?: string } }>(path, token, params);
  for (let i = 0; ; i++) {
    out.push(...(page.data ?? []));
    if (!page.paging?.next || i >= maxPages) break;
    page = await graph(page.paging.next, token);
  }
  return out;
}

/** The page's own token (never expires when made from a system user token) */
async function pageToken(): Promise<string> {
  const token = process.env.META_ACCESS_TOKEN!;
  try {
    const page = await graph<{ access_token?: string }>(process.env.META_PAGE_ID!, token, { fields: 'access_token' });
    return page.access_token ?? token;
  } catch {
    return token; // META_ACCESS_TOKEN may already be the page token
  }
}

async function leadsOf(formId: string, token: string, since: Date): Promise<MetaLead[]> {
  const params = (fields: string) => ({
    fields,
    limit: '100',
    filtering: JSON.stringify([{ field: 'time_created', operator: 'GREATER_THAN', value: Math.floor(since.getTime() / 1000) }]),
  });
  try {
    return await all<MetaLead>(`${formId}/leads`, token, params(LEAD_FIELDS));
  } catch {
    // Ad names need the ads_read permission; without it, the leads alone
    return all<MetaLead>(`${formId}/leads`, token, params(BASIC_FIELDS));
  }
}

/** Saves one lead; notifies the team if it is new and fresh. Returns true if it was new. */
async function saveLead(lead: MetaLead, formName: string | undefined): Promise<boolean> {
  const row = mapMetaLead(lead, formName);
  const { data, error } = await getSupabase().rpc('meta_lead_save', { p_secret: process.env.PUSH_SECRET, p_lead: row });
  if (error) throw new Error(`Čuvanje lida nije uspelo: ${error.message}`);
  const result = data as { inserted: boolean } | null;
  if (!result?.inserted) return false;

  if (Date.now() - new Date(row.created_at).getTime() < NOTIFY_WITHIN_MS) {
    const where = row.location ? ` · ${row.location}` : '';
    const { repeat } = await pushNewLead(
      { title: '📣 Nova prijava vlasnika (Meta)', body: `${row.name || 'Bez imena'}${where}` },
      { phone: row.phone, email: row.email }
    );
    await notifyTeam(
      [
        ...(repeat ? ['🔁 <i>Ista osoba se već javila ovih dana – vidi karticu u Sandučetu</i>'] : []),
        '📣 <b>Nova prijava vlasnika (Meta reklama)</b>',
        `👤 ${esc(row.name || '—')}`,
        `📞 ${esc(row.phone || '—')}`,
        ...(row.location ? [`📍 ${esc(row.location)}`] : []),
        ...(row.campaign ? [`🎯 ${esc(row.campaign)}`] : []),
        '',
        `<a href="${site.url}/admin/sanduce">Otvorite Sanduče</a>`,
      ].join('\n')
    );
  }
  return true;
}

export type MetaSyncResult =
  | { ok: true; forms: number; imported: number }
  | { ok: false; error: string };

/** Checks every form of the page for leads since the last check (first time: last 90 days) */
export async function syncMetaLeads({ force = false } = {}): Promise<MetaSyncResult | null> {
  if (!metaConfigured()) return { ok: false, error: 'Meta nije povezana (fale META_ACCESS_TOKEN i META_PAGE_ID).' };
  const secret = process.env.PUSH_SECRET;
  const started = new Date();
  const { data: state } = await getSupabase().rpc('meta_sync_state', { p_secret: secret });
  const last = state as { since: string | null; checked_at: string | null } | null;
  // Asked less than 2 minutes ago (e.g. the address was opened by hand): skip
  if (!force && last?.checked_at && started.getTime() - new Date(last.checked_at).getTime() < 2 * 60000) return null;
  const since = last?.since ? new Date(last.since) : new Date(started.getTime() - 90 * 86400000);
  let forms = 0;
  let imported = 0;
  try {
    const token = await pageToken();
    const list = await all<{ id: string; name?: string }>(`${process.env.META_PAGE_ID}/leadgen_forms`, token, {
      fields: 'id,name,status',
      limit: '100',
    });
    forms = list.length;
    for (const form of list) {
      for (const lead of await leadsOf(form.id, token, since)) {
        if (await saveLead(lead, form.name)) imported++;
      }
    }
    // Next time from a little before this check, so nothing that arrived meanwhile is missed
    await getSupabase().rpc('meta_sync_save', {
      p_secret: secret, p_ok: true, p_message: null, p_forms: forms, p_imported: imported,
      p_since: new Date(started.getTime() - 10 * 60000).toISOString(),
    });
    return { ok: true, forms, imported };
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    await getSupabase().rpc('meta_sync_save', {
      p_secret: secret, p_ok: false, p_message: error, p_forms: forms, p_imported: imported, p_since: since.toISOString(),
    });
    console.error('Meta leads sync failed:', error);
    return { ok: false, error };
  }
}

/** A lead Meta announced through the webhook (instant) */
export async function saveLeadById(leadId: string, formId?: string): Promise<boolean> {
  if (!metaConfigured() || !/^\d+$/.test(leadId)) return false;
  const token = await pageToken();
  let lead: MetaLead;
  try {
    lead = await graph<MetaLead>(leadId, token, { fields: LEAD_FIELDS });
  } catch {
    lead = await graph<MetaLead>(leadId, token, { fields: BASIC_FIELDS });
  }
  let formName: string | undefined;
  const form = formId ?? lead.form_id;
  if (form && /^\d+$/.test(form)) {
    formName = await graph<{ name?: string }>(form, token, { fields: 'name' }).then((f) => f.name).catch(() => undefined);
  }
  return saveLead(lead, formName);
}

/** Subscribes the page to the app for instant leads (webhook); safe to repeat */
export async function subscribePageToLeads(): Promise<void> {
  const token = await pageToken();
  await graph(`${process.env.META_PAGE_ID}/subscribed_apps`, token, { subscribed_fields: 'leadgen' }, 'POST');
}

/** Checks a webhook call really comes from Meta (X-Hub-Signature-256) */
export function validMetaSignature(rawBody: string, header: string | null): boolean {
  const secret = process.env.META_APP_SECRET;
  if (!secret || !header?.startsWith('sha256=')) return false;
  const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
  const given = header.slice(7);
  if (given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < given.length; i++) diff |= given.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}
