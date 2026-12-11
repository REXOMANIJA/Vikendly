import Link from 'next/link';
import { getInbox } from '@/lib/inbox-data';
import Inbox from '@/components/admin/Inbox';
import PushSetup from '@/components/admin/PushSetup';

export default async function InboxPage({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
  const [{ k }, data] = await Promise.all([searchParams, getInbox()]);

  return (
    <>
      <h1 className="font-serif text-3xl font-bold text-primary md:text-4xl">Sanduče</h1>
      <p className="mb-4 mt-1 text-text/70">Svi koji su se javili – gosti i vlasnici. Jedna kartica po osobi.</p>
      <PushSetup variant="banner" />
      {data ? (
        <Inbox data={data} nowIso={new Date().toISOString()} focus={k} />
      ) : (
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <p className="font-semibold text-primary">Sanduče još nije uključeno</p>
          <p className="mt-1 text-text/80">
            Pokrenite <code>supabase/migrations/0041_team_app.sql</code> u Supabase → SQL Editor. Do tada su upiti i prijave na
            starim stranicama: <Link href="/admin/upiti" className="underline">Upiti</Link> ·{' '}
            <Link href="/admin/prijave" className="underline">Prijave vlasnika</Link>.
          </p>
        </div>
      )}
    </>
  );
}
