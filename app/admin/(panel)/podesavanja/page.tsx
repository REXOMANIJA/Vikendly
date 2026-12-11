import { getMetaStatus, getTeamSettings } from '@/lib/inbox-data';
import MetaPanel from '@/components/admin/MetaPanel';
import PushSetup from '@/components/admin/PushSetup';
import MyNameForm from '@/components/admin/MyNameForm';
import MorningTest from '@/components/admin/MorningTest';

const card = 'rounded-2xl bg-white p-5 shadow-sm space-y-3';
const h2 = 'font-serif text-xl font-bold text-primary';

export default async function SettingsPage() {
  const [{ team, me, ready }, meta] = await Promise.all([getTeamSettings(), getMetaStatus()]);
  const mine = team.find((t) => t.user_id === me);

  return (
    <>
      <h1 className="mb-6 font-serif text-3xl font-bold text-primary md:text-4xl">Podešavanja</h1>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className={card}>
          <h2 className={h2}>Obaveštenja na ovom uređaju</h2>
          <PushSetup variant="full" />
          <MorningTest />
        </section>

        <section className={card}>
          <h2 className={h2}>Meta reklame (lidovi)</h2>
          <MetaPanel status={meta} />
        </section>

        <section className={card}>
          <h2 className={h2}>Aplikacija na telefonu</h2>
          <div className="space-y-2 text-sm text-text/85">
            <p><strong>Android (Chrome):</strong> meni ⋮ → „Instaliraj aplikaciju“ (ili „Dodaj na početni ekran“).</p>
            <p>
              <strong>iPhone (Safari):</strong> dugme Podeli → „Dodaj na početni ekran“. Zatim otvorite <strong>Vikendly Tim</strong> sa
              početnog ekrana, prijavite se još jednom (aplikacija ima svoju prijavu) i ovde uključite obaveštenja.
            </p>
            <p className="text-text/60">Samo naloge iz tima pušta unutra; svima ostalima traži prijavu.</p>
          </div>
        </section>

        <section className={card}>
          <h2 className={h2}>Vaše ime u timu</h2>
          {ready ? (
            <>
              <p className="text-sm text-text/70">Ovo ime vidi kolega na karticama („Ko radi“) i uz beleške.</p>
              <MyNameForm initial={mine?.name ?? ''} />
            </>
          ) : (
            <p className="text-sm text-text/80">Prvo pokrenite migraciju 0041 u Supabase-u.</p>
          )}
        </section>

        {team.length > 0 && (
          <section className={card}>
            <h2 className={h2}>Tim</h2>
            <ul className="divide-y divide-primary/10 text-sm">
              {team.map((t) => (
                <li key={t.user_id} className="flex justify-between gap-3 py-2">
                  <span className="font-medium text-primary">{t.name}{t.user_id === me ? ' (vi)' : ''}</span>
                  <span className="truncate text-text/60">{t.email}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
