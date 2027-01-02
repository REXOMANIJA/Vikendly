'use client';

import { useEffect } from 'react';
import { RotateCw, TriangleAlert } from 'lucide-react';
import { reportClientError } from '@/lib/actions';

/** Shown instead of an admin page that crashed (the built-in page is English and black) */
export default function AdminErrorPage({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error(error);
    // Errors with a digest came from the server and were already reported (instrumentation.ts)
    if (!error.digest) {
      reportClientError({ message: error.message || String(error), path: window.location.pathname }).catch(() => {});
    }
  }, [error]);

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <TriangleAlert className="mx-auto size-10 text-accent-dark" aria-hidden />
      <h1 className="mt-4 font-serif text-2xl font-bold text-primary">Stranica se nije učitala</h1>
      <p className="mt-3 text-text/75">
        Osvežite je i pokušajte ponovo. Ako ste unosili kuću, na vrhu forme će se pojaviti „Vratite ih“ i vratiti ono što ste upisali.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => window.location.reload()}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-white">
          <RotateCw className="size-4" aria-hidden /> Osvežite stranicu
        </button>
        {/* A full load on purpose: it also brings the newest version of the site */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/admin" className="rounded-lg border border-primary/30 px-5 py-2.5 font-medium text-primary">Početna</a>
      </div>
    </div>
  );
}
