'use client';

import { useState, useTransition } from 'react';
import { setMyName } from '@/app/admin/team-actions';

export default function MyNameForm({ initial }: { initial: string }) {
  const [name, setName] = useState(initial);
  const [message, setMessage] = useState('');
  const [pending, startTransition] = useTransition();

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await setMyName(name);
      setMessage(result.ok ? 'Sačuvano.' : result.error);
    });
  };

  return (
    <form onSubmit={save} className="flex flex-wrap gap-2">
      <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} aria-label="Vaše ime"
        className="h-11 min-w-0 flex-1 rounded-xl border border-primary/15 px-3" />
      <button disabled={pending || !name.trim()} className="rounded-xl bg-primary px-4 font-semibold text-white disabled:opacity-50">
        Sačuvaj
      </button>
      {message && <p className="w-full text-sm text-text/70" role="status">{message}</p>}
    </form>
  );
}
