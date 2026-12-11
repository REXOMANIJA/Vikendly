'use client';

import { useState, useTransition } from 'react';
import { Loader2, Sun } from 'lucide-react';
import { sendMorningNow } from '@/app/admin/team-actions';

/** Settings → notifications: try the 9:00 morning summary right now (only on my devices) */
export default function MorningTest() {
  const [pending, start] = useTransition();
  const [note, setNote] = useState('');
  return (
    <div className="space-y-2 border-t border-primary/10 pt-3">
      <p className="text-sm text-text/75">
        <strong className="text-primary">Jutarnji pregled u 9h:</strong> svako jutro stiže šta je danas na redu – gosti koji
        dolaze, pozivi za danas i propušteni, novi upiti, vlasnici koje niko nije zvao, linkovi za ocenu. Ako nema ništa, ne stiže.
      </p>
      <button type="button" disabled={pending}
        onClick={() => start(async () => {
          const r = await sendMorningNow();
          setNote(r.ok ? (r.data!.sent ? 'Poslato na vaše uređaje.' : 'Nijedan vaš uređaj nema uključena obaveštenja.') : r.error);
        })}
        className="inline-flex items-center gap-2 rounded-lg border border-primary/30 px-3 py-2 text-sm font-medium text-primary hover:bg-primary/5 disabled:opacity-60">
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Sun className="size-4" aria-hidden />}
        Pošaljite jutarnji pregled sada
      </button>
      {note && <p role="status" className="text-sm text-text/70">{note}</p>}
    </div>
  );
}
