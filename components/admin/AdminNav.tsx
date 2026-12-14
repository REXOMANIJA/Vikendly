'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, CalendarCheck, Home, Inbox, Star, Sparkles, MapPin, Binoculars, MessagesSquare, Settings, Menu, X,
  ExternalLink, LogOut, BarChart3, HandHeart,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { signOut } from '@/app/admin/actions';

type Item = { href: string; label: string; icon: LucideIcon; badge?: number; badgeTitle?: string };
type Counts = { requests: number; applications: number; reviews: number; aid: number };

function menu(counts: Counts) {
  const inbox = counts.requests + counts.applications;
  const items: Item[] = [
    { href: '/admin/sanduce', label: 'Sanduče', icon: MessagesSquare, badge: inbox, badgeTitle: 'Novi upiti i prijave' },
    { href: '/admin/pomoc', label: 'Pomoć Barič', icon: HandHeart, badge: counts.aid, badgeTitle: 'Traže smeštaj' },
    { href: '/admin', label: 'Pregled', icon: LayoutDashboard },
    { href: '/admin/kuce', label: 'Kuće', icon: Home },
    { href: '/admin/statistika', label: 'Statistika', icon: BarChart3 },
    { href: '/admin/upiti', label: 'Upiti', icon: CalendarCheck, badge: counts.requests, badgeTitle: 'Novi upiti' },
    { href: '/admin/prijave', label: 'Prijave vlasnika', icon: Inbox, badge: counts.applications, badgeTitle: 'Nove prijave' },
    { href: '/admin/ocene', label: 'Ocene', icon: Star, badge: counts.reviews, badgeTitle: 'Čekaju odobrenje' },
    { href: '/admin/praznici', label: 'Praznici', icon: Sparkles },
    { href: '/admin/destinacije', label: 'Destinacije', icon: MapPin },
    { href: '/admin/mesta', label: 'Mesta', icon: Binoculars },
    { href: '/admin/podesavanja', label: 'Podešavanja', icon: Settings },
  ];
  return items;
}

/** On the phone's bottom bar; the rest is under "Još" */
const BOTTOM = ['/admin/sanduce', '/admin', '/admin/kuce'];

const Badge = ({ n, title, className = '' }: { n?: number; title?: string; className?: string }) =>
  n ? (
    <span title={title} className={`min-w-5 rounded-full bg-accent px-1.5 text-center text-xs font-bold leading-5 text-white ${className}`}>
      {n}
    </span>
  ) : null;

/**
 * Admin menu. `side`: the sidebar on computers. `bottom`: the phone app's bar at the bottom of the
 * screen (Sanduče, Pregled, Kuće, Još), "Još" opens the rest. Red numbers = things waiting.
 */
export default function AdminNav({ counts, variant }: { counts: Counts; variant: 'side' | 'bottom' }) {
  const pathname = usePathname();
  const [more, setMore] = useState(false);
  const items = menu(counts);
  const active = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href));

  useEffect(() => setMore(false), [pathname]);
  useEffect(() => {
    if (!more) return;
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setMore(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [more]);

  if (variant === 'bottom') {
    const main = items.filter((i) => BOTTOM.includes(i.href));
    const rest = items.filter((i) => !BOTTOM.includes(i.href));
    const restBadge = counts.reviews + counts.aid;
    const restActive = rest.some((i) => active(i.href));
    const tab = 'relative flex flex-1 flex-col items-center gap-0.5 pb-1.5 pt-2 text-[11px] font-medium';
    return (
      <>
        {more && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Još">
            <button type="button" className="absolute inset-0 bg-black/40" aria-label="Zatvori" onClick={() => setMore(false)} />
            <div className="absolute inset-x-0 bottom-0 rounded-t-3xl bg-background p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-2xl">
              <div className="mb-2 flex items-center justify-between">
                <p className="font-serif text-lg font-bold text-primary">Još</p>
                <button type="button" onClick={() => setMore(false)} aria-label="Zatvori" className="rounded-lg p-2 text-text/60">
                  <X className="size-5" />
                </button>
              </div>
              <nav className="grid grid-cols-3 gap-2" aria-label="Ostale stranice">
                {rest.map(({ href, label, icon: Icon, badge, badgeTitle }) => (
                  <Link key={href} href={href} aria-current={active(href) ? 'page' : undefined}
                    className={`relative flex flex-col items-center gap-1.5 rounded-2xl p-3 text-center text-xs font-medium ${
                      active(href) ? 'bg-primary text-white' : 'bg-white text-primary shadow-sm'
                    }`}>
                    <Icon className="size-6" aria-hidden />
                    {label}
                    <Badge n={badge} title={badgeTitle} className="absolute right-2 top-2" />
                  </Link>
                ))}
                <a href="/" target="_blank" className="flex flex-col items-center gap-1.5 rounded-2xl bg-white p-3 text-center text-xs font-medium text-primary shadow-sm">
                  <ExternalLink className="size-6" aria-hidden /> Otvorite sajt
                </a>
                <form action={signOut} className="contents">
                  <button className="flex flex-col items-center gap-1.5 rounded-2xl bg-white p-3 text-center text-xs font-medium text-accent-dark shadow-sm">
                    <LogOut className="size-6" aria-hidden /> Odjava
                  </button>
                </form>
              </nav>
            </div>
          </div>
        )}
        <nav
          className="fixed inset-x-0 bottom-0 z-40 flex border-t border-white/10 bg-primary pb-[env(safe-area-inset-bottom)] lg:hidden"
          aria-label="Admin meni"
        >
          {main.map(({ href, label, icon: Icon, badge, badgeTitle }) => (
            <Link key={href} href={href} aria-current={active(href) ? 'page' : undefined}
              className={`${tab} ${active(href) ? 'text-white' : 'text-white/60'}`}>
              <Icon className="size-6" aria-hidden />
              {label}
              <Badge n={badge} title={badgeTitle} className="absolute left-1/2 top-1 ml-2" />
            </Link>
          ))}
          <button type="button" onClick={() => setMore(true)} className={`${tab} ${restActive ? 'text-white' : 'text-white/60'}`}>
            <Menu className="size-6" aria-hidden />
            Još
            <Badge n={restBadge} className="absolute left-1/2 top-1 ml-2" />
          </button>
        </nav>
      </>
    );
  }

  return (
    <nav className="flex flex-col gap-1" aria-label="Admin meni">
      {items.map(({ href, label, icon: Icon, badge, badgeTitle }) => (
        <Link
          key={href}
          href={href}
          aria-current={active(href) ? 'page' : undefined}
          className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
            active(href) ? 'bg-white text-primary shadow-sm' : 'text-white/80 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Icon className="size-[18px]" aria-hidden />
          <span className="flex-1">{label}</span>
          <Badge n={badge} title={badgeTitle} className="leading-6" />
        </Link>
      ))}
    </nav>
  );
}
