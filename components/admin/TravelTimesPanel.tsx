'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Route } from 'lucide-react';
import { computeTravelTimes } from '@/app/admin/actions';
import type { TravelTimesStatus } from '@/lib/admin-data';

const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('sr-RS', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/**
 * Admin → Mesta: real travel times (OpenRouteService). They are measured on their own whenever a
 * house, place or destination is saved; the button measures everything still missing at once.
 */
export default function TravelTimesPanel({ status }: { status: TravelTimesStatus }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const run = () =>
    startTransition(async () => {
      setMessage(null);
      const result = await computeTravelTimes();
      if (!result.ok) {
        setMessage({ ok: false, text: result.error });
        return;
      }
      const parts = [
        result.measured > 0 ? `Izmereno novih puteva: ${result.measured}.` : 'Sve je već izmereno.',
        result.removed > 0 ? `Obrisano zastarelih: ${result.removed}.` : '',
        result.remaining > 0 ? `Ostalo još ${result.remaining} – kliknite ponovo za minut.` : '',
      ];
      setMessage({ ok: true, text: parts.filter(Boolean).join(' ') });
      router.refresh();
    });

  return (
    <section className="mb-6 max-w-3xl rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="flex items-center gap-2 font-semibold text-primary">
        <Route className="size-4 text-accent-dark" aria-hidden /> Vreme puta po pravim putevima
      </h2>
      <p className="mt-1 text-sm text-text/70">
        Vreme pešice i kolima od kuće do mesta meri OpenRouteService (putevi i staze sa OpenStreetMap-a). Meri se
        samo od sebe kad sačuvate kuću, mesto ili destinaciju. Gde puta nema, sajt i dalje računa okvirno po
        razdaljini.
      </p>
      {status.stored === null ? (
        <p role="alert" className="mt-3 rounded-xl bg-accent/10 p-3 text-sm text-accent-dark">
          Prvo pokrenite migraciju <strong>0035_travel_times.sql</strong> u Supabase-u (SQL Editor), pa osvežite stranu.
        </p>
      ) : !status.hasKey ? (
        <p role="alert" className="mt-3 rounded-xl bg-accent/10 p-3 text-sm text-accent-dark">
          Nedostaje ključ <strong>ORS_API_KEY</strong> (besplatan nalog na openrouteservice.org). Dodajte ga u
          .env.local i u Vercel → Settings → Environment Variables. Do tada sajt računa okvirno.
        </p>
      ) : (
        <>
          <p className="mt-3 text-sm text-text/80">
            Izmereno puteva: <strong>{status.stored}</strong>
            {status.lastComputed && <> · poslednje merenje {dateTime(status.lastComputed)}</>}
          </p>
          <button
            type="button"
            onClick={run}
            disabled={pending}
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-dark disabled:opacity-60"
          >
            {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {pending ? 'Merim…' : 'Izračunaj vremena puta'}
          </button>
        </>
      )}
      {message && (
        <p role="status" className={`mt-3 text-sm ${message.ok ? 'text-primary' : 'text-accent-dark'}`}>
          {message.text}
        </p>
      )}
    </section>
  );
}
