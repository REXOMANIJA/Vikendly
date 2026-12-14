import { listAidForAdmin, listOwnerApplications } from '@/lib/admin-data';
import AidManager from '@/components/admin/AidManager';

/** An offer sent from /pomoc-baric (source 'pomoc', or marked in the text before migration 0065) */
const isAidOffer = (a: { source?: string; description: string }) => a.source === 'pomoc' || a.description.startsWith('🤝 POMOĆ BARIČ');

export default async function AdminAidPage() {
  const [aid, applications] = await Promise.all([listAidForAdmin(), listOwnerApplications()]);
  const offers = applications.filter((a) => isAidOffer(a) && (a.status === 'new' || a.status === 'contacted'));

  return (
    <>
      <h1 className="font-serif text-3xl font-bold text-primary">Pomoć Barič</h1>
      <p className="mb-6 max-w-3xl text-text/70">
        Besplatan smeštaj za porodice iz Bariča. Ljudi šalju upit bez datuma na stranici{' '}
        <a href="/pomoc-baric" target="_blank" className="font-medium text-accent-dark hover:underline">vikendly.com/pomoc-baric</a>
        ; pozovite ih, nađite smeštaj i označite „Smešten“. Ko nudi smeštaj stiže i u Sanduče. Telefon domaćina se nikad ne vidi na sajtu.
      </p>
      {aid === null ? (
        <p className="rounded-2xl bg-accent/10 p-6 text-accent-dark">
          Pomoć još nije uključena u bazi: pokrenite migraciju <strong>0065_pomoc_baric.sql</strong> u Supabase-u (SQL Editor), pa osvežite ovu stranicu.
        </p>
      ) : (
        <AidManager places={aid.places} requests={aid.requests} offers={offers} />
      )}
    </>
  );
}
