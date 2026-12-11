'use client';

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { Bell, BellOff, BellRing, Share, X } from 'lucide-react';
import { removePushSubscription, savePushSubscription, sendTestPush } from '@/app/admin/team-actions';

type State = 'loading' | 'unsupported' | 'ios-install' | 'denied' | 'off' | 'on';

const KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? '';

/** The service worker that shows notifications (public/admin-sw.js) */
export function registerTeamWorker() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
  return navigator.serviceWorker.register('/admin-sw.js', { scope: '/admin' });
}

function keyBytes(base64: string) {
  const padded = (base64 + '='.repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
const isInstalled = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;

function deviceName() {
  const ua = navigator.userAgent;
  const kind = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'Uređaj';
  return `${kind}${isInstalled() ? ' (aplikacija)' : ''}`;
}

/** Keeps the service worker registered on every admin page (needed for install + notifications) */
export function TeamWorker() {
  useEffect(() => {
    registerTeamWorker()?.catch(() => {});
  }, []);
  return null;
}

/**
 * Turning notifications on/off on this phone. `banner`: a short strip on the inbox, shown only
 * while they are off; `full`: the settings card with instructions and a test button.
 */
export default function PushSetup({ variant }: { variant: 'banner' | 'full' }) {
  const [state, setState] = useState<State>('loading');
  const [message, setMessage] = useState('');
  const [dismissed, setDismissed] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    (async () => {
      setDismissed(sessionStorage.getItem('push-banner-hidden') === '1');
      if (isIos() && !isInstalled()) return setState('ios-install');
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window) || !KEY) {
        return setState('unsupported');
      }
      if (Notification.permission === 'denied') return setState('denied');
      const reg = await registerTeamWorker()!;
      const sub = await reg.pushManager.getSubscription();
      if (sub && Notification.permission === 'granted') {
        setState('on');
        // Saved again in case the database lost it (e.g. before migration 0041)
        const json = sub.toJSON();
        savePushSubscription({ endpoint: sub.endpoint, p256dh: json.keys?.p256dh ?? '', auth: json.keys?.auth ?? '', device: deviceName() });
      } else setState('off');
    })().catch(() => setState('unsupported'));
  }, []);

  const enable = () =>
    startTransition(async () => {
      setMessage('');
      try {
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') {
          setState(permission === 'denied' ? 'denied' : 'off');
          return;
        }
        const reg = await registerTeamWorker()!;
        await navigator.serviceWorker.ready;
        const sub =
          (await reg.pushManager.getSubscription()) ??
          (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(KEY) }));
        const json = sub.toJSON();
        const result = await savePushSubscription({
          endpoint: sub.endpoint,
          p256dh: json.keys?.p256dh ?? '',
          auth: json.keys?.auth ?? '',
          device: deviceName(),
        });
        if (!result.ok) {
          setMessage(result.error);
          return;
        }
        setState('on');
        setMessage('Uključeno. Pošaljite probno obaveštenje da proverite.');
      } catch (e) {
        setMessage(`Nije uspelo: ${e instanceof Error ? e.message : String(e)}`);
      }
    });

  const disable = () =>
    startTransition(async () => {
      const reg = await navigator.serviceWorker.getRegistration('/admin');
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await removePushSubscription(sub.endpoint);
        await sub.unsubscribe();
      }
      setState('off');
      setMessage('Obaveštenja su isključena na ovom uređaju.');
    });

  const test = () =>
    startTransition(async () => {
      const result = await sendTestPush();
      setMessage(
        !result.ok ? result.error : result.data?.sent ? 'Poslato – trebalo bi da stigne za par sekundi.' : 'Nijedan vaš uređaj nije primio poruku. Isključite pa uključite obaveštenja.'
      );
    });

  if (variant === 'banner') {
    if (dismissed || !['off', 'ios-install', 'denied'].includes(state)) return null;
    return (
      <div className="mb-4 flex items-start gap-3 rounded-2xl bg-primary p-4 text-white shadow-sm">
        <BellRing className="mt-0.5 size-5 shrink-0" aria-hidden />
        <div className="flex-1 text-sm">
          {state === 'off' && (
            <>
              <p className="font-semibold">Uključite obaveštenja na ovom telefonu</p>
              <p className="text-white/80">Da odmah vidite svaki novi upit i prijavu vlasnika.</p>
              <button type="button" onClick={enable} disabled={pending}
                className="mt-2 rounded-lg bg-white px-3 py-1.5 font-semibold text-primary disabled:opacity-60">
                {pending ? 'Uključujem…' : 'Uključi obaveštenja'}
              </button>
            </>
          )}
          {state === 'ios-install' && (
            <>
              <p className="font-semibold">Na iPhone-u: prvo dodajte aplikaciju na početni ekran</p>
              <p className="text-white/80">
                Safari → <Share className="inline size-4 align-text-bottom" aria-label="Podeli" /> Podeli → „Dodaj na početni ekran“.
                Otvorite Vikendly Tim sa početnog ekrana, prijavite se i uključite obaveštenja.
              </p>
            </>
          )}
          {state === 'denied' && (
            <p>Obaveštenja su blokirana za ovaj sajt. Uključite ih u podešavanjima telefona/pregledača.</p>
          )}
          {message && <p className="mt-2 text-white/90">{message}</p>}
        </div>
        <button type="button" aria-label="Sakrij" className="rounded-md p-1 text-white/70 hover:bg-white/10"
          onClick={() => { sessionStorage.setItem('push-banner-hidden', '1'); setDismissed(true); }}>
          <X className="size-4" />
        </button>
      </div>
    );
  }

  const btn = 'inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60';
  return (
    <div className="space-y-3">
      {state === 'loading' && <p className="text-sm text-text/60">Proveravam…</p>}
      {state === 'on' && (
        <>
          <p className="flex items-center gap-2 font-medium text-primary"><Bell className="size-5" aria-hidden /> Obaveštenja su uključena na ovom uređaju.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={test} disabled={pending} className={`${btn} bg-primary text-white`}>Pošalji probno obaveštenje</button>
            <button type="button" onClick={disable} disabled={pending} className={`${btn} border border-primary/20 text-primary`}>
              <BellOff className="size-4" aria-hidden /> Isključi
            </button>
          </div>
        </>
      )}
      {state === 'off' && (
        <>
          <p className="text-sm text-text/80">Obaveštenja su isključena na ovom uređaju.</p>
          <button type="button" onClick={enable} disabled={pending} className={`${btn} bg-primary text-white`}>
            <BellRing className="size-4" aria-hidden /> {pending ? 'Uključujem…' : 'Uključi obaveštenja'}
          </button>
        </>
      )}
      {state === 'ios-install' && (
        <p className="text-sm text-text/80">
          Na iPhone-u obaveštenja rade samo iz aplikacije na početnom ekranu: Safari → Podeli → „Dodaj na početni ekran“, pa
          otvorite <strong>Vikendly Tim</strong> sa početnog ekrana, prijavite se i vratite se ovde.
        </p>
      )}
      {state === 'denied' && (
        <p className="text-sm text-text/80">
          Obaveštenja su blokirana. Android: dugo pritisnite ikonicu aplikacije → Informacije → Obaveštenja → uključite.
          iPhone: Podešavanja → Obaveštenja → Vikendly Tim.
        </p>
      )}
      {state === 'unsupported' && (
        <p className="text-sm text-text/80">
          Ovaj pregledač ne podržava obaveštenja{KEY ? '' : ' (na serveru fali ključ NEXT_PUBLIC_VAPID_PUBLIC_KEY)'}. Na Androidu koristite Chrome.
        </p>
      )}
      {message && <p className="text-sm font-medium text-accent-dark">{message}</p>}
      <p className="text-xs text-text/60">
        Obaveštenja stižu za svaki novi upit, prijavu vlasnika i ocenu, i za vaše podsetnike „pozovi ponovo“. Ako se ista osoba javi
        ponovo u roku od 7 dana, ne stiže drugo obaveštenje – samo se doda na njenu karticu u <Link href="/admin/sanduce" className="underline">Sandučetu</Link>.
      </p>
    </div>
  );
}
