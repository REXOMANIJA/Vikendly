import { NextResponse, type NextRequest } from 'next/server';
import { saveLeadById, validMetaSignature } from '@/lib/meta-leads';

/**
 * Meta webhook for lead ads (instant). Set up in the Meta app → Webhooks → Page → "leadgen",
 * callback https://vikendly.com/api/meta/webhook, verify token = META_VERIFY_TOKEN.
 * Without it, leads still arrive within 5 minutes (lib/meta-leads.ts syncMetaLeads).
 */
export const dynamic = 'force-dynamic';

/** Meta checks the address once when the webhook is set up */
export function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const token = process.env.META_VERIFY_TOKEN;
  if (token && q.get('hub.mode') === 'subscribe' && q.get('hub.verify_token') === token) {
    return new NextResponse(q.get('hub.challenge') ?? '', { status: 200, headers: { 'content-type': 'text/plain' } });
  }
  return new NextResponse('Forbidden', { status: 403 });
}

type Change = { field?: string; value?: { leadgen_id?: string | number; form_id?: string | number } };

export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (!validMetaSignature(raw, request.headers.get('x-hub-signature-256'))) {
    return new NextResponse('Bad signature', { status: 401 });
  }
  let body: { entry?: { changes?: Change[] }[] };
  try {
    body = JSON.parse(raw);
  } catch {
    return new NextResponse('Bad request', { status: 400 });
  }
  const leads = (body.entry ?? [])
    .flatMap((e) => e.changes ?? [])
    .filter((c) => c.field === 'leadgen' && c.value?.leadgen_id)
    .slice(0, 50);
  for (const c of leads) {
    try {
      await saveLeadById(String(c.value!.leadgen_id), c.value!.form_id ? String(c.value!.form_id) : undefined);
    } catch (e) {
      // The 5-minute check will pick it up
      console.error('Meta webhook lead failed:', e instanceof Error ? e.message : e);
    }
  }
  return NextResponse.json({ ok: true });
}
