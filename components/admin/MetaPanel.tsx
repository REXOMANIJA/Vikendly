'use client';

import { useState, useTransition } from 'react';
import { CheckCircle2, AlertTriangle, RefreshCw, Zap } from 'lucide-react';
import { checkMetaNow, connectMetaInstant } from '@/app/admin/team-actions';
import type { MetaStatus } from '@/lib/inbox-data';

const fmt = new Intl.DateTimeFormat('sr-Latn', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Belgrade' });

/** Admin → Podešavanja: are Meta lead-ad leads coming into the inbox? */
export default function MetaPanel({ status }: { status: MetaStatus }) {
  const [message, setMessage] = useState('');
  const [pending, startTransition] = useTransition();

  const check = () =>
    startTransition(async () => {
      const r = await checkMetaNow();
      setMessage(
        r.ok
          ? `Provereno: ${r.data!.forms} ${r.data!.forms === 1 ? 'formular' : 'formulara'}, ${r.data!.imported} novih lidova.`
          : r.error
      );
    });

  const instant = () =>
    startTransition(async () => {
      const r = await connectMetaInstant();
      setMessage(r.ok ? 'Stranica je prijavljena za trenutne lidove.' : r.error);
    });

  if (!status.ready) return <p className="text-sm text-text/80">Prvo pokrenite migraciju 0042 u Supabase-u.</p>;

  if (!status.configured) {
    return (
      <p className="text-sm text-text/80">
        Meta još nije povezana: na serveru fale <code>META_ACCESS_TOKEN</code> i <code>META_PAGE_ID</code> (uputstvo u
        <code> LAUNCH_CHECKLIST.md</code>). Do tada lidovi stižu samo u Meta Leads Center.
      </p>
    );
  }

  const btn = 'inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60';
  return (
    <div className="space-y-3 text-sm">
      {status.checked_at ? (
        <p className={`flex items-start gap-2 font-medium ${status.ok ? 'text-primary' : 'text-accent-dark'}`}>
          {status.ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden /> : <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />}
          <span>
            Poslednja provera: {fmt.format(new Date(status.checked_at))}
            {status.ok ? ` · ${status.forms ?? 0} ${status.forms === 1 ? 'formular' : 'formulara'}` : ` · greška: ${status.message}`}
          </span>
        </p>
      ) : (
        <p className="text-text/80">Još nije provereno. Prva provera donosi lidove iz poslednjih 90 dana (bez obaveštenja).</p>
      )}
      <p className="text-text/70">
        Ukupno Meta lidova u Sandučetu: <strong>{status.total}</strong>. Novi stižu sami na svakih 5 minuta
        {status.instant ? ' (ili odmah, ako je uključeno „trenutno“)' : ''}.
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={check} disabled={pending} className={`${btn} bg-primary text-white`}>
          <RefreshCw className={`size-4 ${pending ? 'animate-spin' : ''}`} aria-hidden /> Proveri sada
        </button>
        {status.instant && (
          <button type="button" onClick={instant} disabled={pending} className={`${btn} border border-primary/20 text-primary`}>
            <Zap className="size-4" aria-hidden /> Uključi trenutne lidove
          </button>
        )}
      </div>
      {message && <p className="font-medium text-accent-dark" role="status">{message}</p>}
    </div>
  );
}
