'use client';

import { useState } from 'react';
import { Check, Copy, Eye, MessageCircle } from 'lucide-react';
import { whatsappUrl } from '@/lib/phone';
import { site } from '@/lib/site';

/**
 * Admin → house: the private preview link (also works before the house is published), to open
 * it yourself or send it to the owner. Shown only after migration 0030 gave the house a code.
 */
export default function PreviewLink({
  token,
  houseName,
  ownerPhone,
  published,
}: {
  token: string;
  houseName: string;
  ownerPhone: string;
  published: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const link = `${site.url}/pregled/${token}`;
  const message = `Zdravo! Ovako će izgledati stranica kuće ${houseName} na Vikendly-ju: ${link}`;
  const wa = whatsappUrl(ownerPhone);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Kopirajte link:', link);
    }
  };

  const chip =
    'inline-flex items-center gap-1.5 rounded-lg border border-primary/20 bg-white px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary/5';

  return (
    <div className="mb-6 rounded-xl border border-primary/15 bg-primary/5 p-4">
      <p className="flex items-center gap-1.5 font-medium text-primary">
        <Eye className="size-4" aria-hidden /> Link za pregled
      </p>
      <p className="mt-1 text-sm text-text/70">
        {published
          ? 'Privatni link do stranice kuće.'
          : 'Kuća nije objavljena, ali stranicu vidi svako ko ima ovaj link (npr. vlasnik pre objave). Ne pojavljuje se u pretrazi ni na Google-u.'}{' '}
        Prikazuje poslednje sačuvane podatke.
      </p>
      <p className="mt-2 break-all rounded-lg bg-white px-3 py-2 font-mono text-xs text-text/80">{link}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a href={`/pregled/${token}`} target="_blank" className={chip}>
          <Eye className="size-4" aria-hidden /> Otvori
        </a>
        <button type="button" onClick={copy} className={chip}>
          {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          {copied ? 'Kopirano' : 'Kopiraj link'}
        </button>
        {wa && (
          <a href={`${wa}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className={chip}>
            <MessageCircle className="size-4" aria-hidden /> Pošalji vlasniku (WhatsApp)
          </a>
        )}
      </div>
    </div>
  );
}
