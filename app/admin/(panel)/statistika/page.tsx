import Link from 'next/link';
import { getStats } from '@/lib/stats-data';
import { PERIODS, parsePeriod } from '@/lib/stats';
import { COMMISSION_RATE } from '@/lib/site';

// min-w-0: a wide table inside must scroll in its card, not stretch the card past the screen
const card = 'min-w-0 rounded-2xl bg-white p-5 shadow-sm md:p-6';
const h2 = 'font-serif text-xl font-bold text-primary';
const euro = new Intl.NumberFormat('sr-Latn', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'avg', 'sep', 'okt', 'nov', 'dec'];

/** "40 min", "5 h", "3 dana" */
function duration(hours: number | null): string {
  if (hours === null) return '—';
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))} min`;
  if (hours < 48) return `${Math.round(hours)} h`;
  return `${Math.round(hours / 24)} dana`;
}
const days = (d: number | null) => (d === null ? '—' : `${Math.round(d)} ${Math.round(d) === 1 ? 'dan' : 'dana'}`);
const PCT = Math.round(COMMISSION_RATE * 100);
const commission = (value: number) => (value ? euro.format(Math.round(value * COMMISSION_RATE)) : '—');
const rate = (p: number | null) => (p === null ? '—' : `${p}%`);
/** "7. 12." for a week, "dec 26" for a month */
const bucketLabel = (key: string) =>
  key.length === 7 ? `${MONTHS[Number(key.slice(5)) - 1]} ${key.slice(2, 4)}` : `${Number(key.slice(8))}. ${Number(key.slice(5, 7))}.`;

export default async function StatsPage({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const period = parsePeriod((await searchParams).p);
  const { stats: s, timesRecorded } = await getStats(period);
  const g = s.guests;
  const o = s.owners;
  const maxBar = Math.max(1, ...s.series.map((x) => Math.max(x.bookings, x.owners)));
  const maxMonth = Math.max(1, ...g.arrivalMonths.map((m) => m.requests));
  const maxSize = Math.max(1, ...g.sizes.map((x) => x.count));

  const numbers: [string, string, string?][] = [
    ['Upiti gostiju', String(g.total), g.parties ? `${g.parties} sa proslavom` : undefined],
    ['Potvrđeno', String(g.status.confirmed), g.confirmRate === null ? undefined : `${g.confirmRate}% od rešenih`],
    ['Vrednost potvrđenih', euro.format(g.value), g.averageValue ? `prosečno ${euro.format(g.averageValue)}` : undefined],
    [`Provizija (${PCT}%)`, euro.format(Math.round(g.value * COMMISSION_RATE)), 'od potvrđenih boravaka'],
    ['Prijave vlasnika', String(o.total), `Meta ${o.meta} · sajt ${o.site}`],
    ['Objavljeno iz prijava', String(o.status.published), o.publishRate === null ? undefined : `${o.publishRate}% prijava`],
    ['Kuće na sajtu', String(s.houseCount.published), s.houseCount.hidden ? `+ ${s.houseCount.hidden} skrivenih` : undefined],
  ];

  return (
    <>
      <h1 className="font-serif text-3xl font-bold text-primary md:text-4xl">Statistika</h1>
      <p className="mb-4 mt-1 text-text/70">Upiti gostiju, prijave vlasnika, kuće, destinacije i tim.</p>

      <nav aria-label="Period" className="mb-6 flex flex-wrap gap-1.5">
        {PERIODS.map(([p, label]) => (
          <Link key={p} href={`/admin/statistika?p=${p}`} aria-current={p === period ? 'page' : undefined}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium ring-1 ring-primary/10 ${
              p === period ? 'bg-primary text-white' : 'bg-white text-text/75 hover:bg-primary/5'
            }`}>
            {label}
          </Link>
        ))}
      </nav>

      {/* Main numbers */}
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
        {numbers.map(([label, value, note]) => (
          <div key={label} className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-text/55">{label}</p>
            <p className="mt-1 font-serif text-2xl font-bold text-primary md:text-3xl">{value}</p>
            {note && <p className="mt-0.5 text-xs text-text/60">{note}</p>}
          </div>
        ))}
      </div>

      {/* Over time */}
      <section className={`${card} mb-6`}>
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className={h2}>{s.by === 'week' ? 'Po nedeljama' : 'Po mesecima'}</h2>
          <span className="flex gap-3 text-sm text-text/70">
            <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-sm bg-primary" /> upiti gostiju</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-sm bg-accent" /> prijave vlasnika</span>
          </span>
        </div>
        <div className="-mx-1 overflow-x-auto px-1 pb-1">
          <div className="flex h-48 items-end gap-2" style={{ minWidth: `${s.series.length * 2.6}rem` }}
            role="img" aria-label="Upiti gostiju i prijave vlasnika kroz vreme">
            {s.series.map((x) => (
              <div key={x.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <div className="flex h-full w-full items-end justify-center gap-0.5">
                  {([['bookings', 'bg-primary'], ['owners', 'bg-accent']] as const).map(([k, color]) => (
                    <div key={k} className="flex h-full w-1/2 max-w-5 flex-col items-center justify-end">
                      <span className="text-[10px] font-semibold text-text/70">{x[k] || ''}</span>
                      <div className={`w-full rounded-t ${color}`}
                        style={{ height: `${Math.max(x[k] ? 4 : 1, (x[k] / maxBar) * 100)}%`, opacity: x[k] ? 1 : 0.2 }}
                        title={`${bucketLabel(x.key)}: ${k === 'bookings' ? `${x.bookings} upita (${x.confirmed} potvrđeno)` : `${x.owners} prijava (${x.meta} iz Mete)`}`} />
                    </div>
                  ))}
                </div>
                <span className="whitespace-nowrap text-[10px] text-text/50">{bucketLabel(x.key)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        {/* Guests */}
        <section className={card}>
          <h2 className={`${h2} mb-4`}>Upiti gostiju</h2>
          <Bars rows={[
            ['Novi', g.status.new, 'bg-accent'],
            ['Zvali smo', g.status.contacted, 'bg-amber-400'],
            ['Potvrđeni', g.status.confirmed, 'bg-primary'],
            ['Odbijeni / odustali', g.status.declined, 'bg-gray-400'],
          ]} />
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <Fact label="Javljamo se za (srednje)" value={timesRecorded ? duration(g.replyHoursMedian) : 'od migracije 0043'}
              note={g.replyMeasured ? `${g.repliedWithinHour} od ${g.replyMeasured} za manje od sat` : undefined} />
            <Fact label="Upit stiže pre dolaska" value={days(g.leadDaysMedian)} />
            <Fact label="Broj noći (srednje)" value={g.nightsMedian === null ? '—' : String(g.nightsMedian)} />
            <Fact label="Ljudi u grupi (srednje)" value={g.guestsMedian === null ? '—' : String(g.guestsMedian)} />
            <Fact label="Sa proslavom" value={String(g.parties)} />
            <Fact label="Na engleskom" value={String(g.english)} />
          </dl>

          <h3 className="mb-2 mt-6 text-sm font-semibold text-text/70">Veličina grupe</h3>
          <div className="space-y-1.5">
            {g.sizes.map((x) => (
              <BarRow key={x.label} label={`${x.label} osoba`} value={x.count} max={maxSize} color="bg-primary/70" />
            ))}
          </div>

          <h3 className="mb-2 mt-6 text-sm font-semibold text-text/70">Mesec dolaska</h3>
          <div className="flex h-28 items-end gap-1" role="img" aria-label="Upiti po mesecu dolaska">
            {g.arrivalMonths.map((m) => (
              <div key={m.month} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <span className="text-[10px] font-semibold text-text/70">{m.requests || ''}</span>
                <div className="w-full rounded-t bg-primary/70"
                  style={{ height: `${Math.max(m.requests ? 5 : 1, (m.requests / maxMonth) * 100)}%`, opacity: m.requests ? 1 : 0.2 }}
                  title={`${MONTHS[m.month]}: ${m.requests} upita, ${m.confirmed} potvrđeno`} />
                <span className="text-[10px] text-text/50">{MONTHS[m.month]}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Owners */}
        <section className={card}>
          <h2 className={`${h2} mb-4`}>Prijave vlasnika</h2>
          <Bars rows={[
            ['Nove', o.status.new, 'bg-accent'],
            ['Poslata poruka / pozvan', o.status.contacted, 'bg-amber-400'],
            ['U dogovoru', o.status.visited, 'bg-sky-500'],
            ['Objavljene', o.status.published, 'bg-primary'],
            ['Odbijene', o.status.rejected, 'bg-gray-400'],
          ]} />
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <Fact label="Sa sajta" value={String(o.site)} />
            <Fact label="Iz Meta reklama" value={String(o.meta)} />
            <Fact label="Javljamo se za (srednje)" value={timesRecorded ? duration(o.replyHoursMedian) : 'od migracije 0043'} />
            <Fact label="Od prijave do objave" value={timesRecorded ? days(o.daysToPublishMedian) : 'od migracije 0043'} />
          </dl>
          {o.campaigns.length > 0 && (
            <>
              <h3 className="mb-2 mt-6 text-sm font-semibold text-text/70">Meta kampanje / formulari</h3>
              <div className="space-y-1.5">
                {o.campaigns.map((c) => (
                  <BarRow key={c.name} label={c.name} value={c.count} max={o.campaigns[0].count} color="bg-accent/80" />
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {/* Per house */}
      <section className={`${card} mb-6`}>
        <h2 className={`${h2} mb-1`}>Po kući</h2>
        <p className="mb-4 text-sm text-text/60">Upiti i potvrde u izabranom periodu; ocene od početka.</p>
        <Table head={['Kuća', 'Upiti', 'Potvrđeno', '% potvrde', 'Vrednost', `Provizija ${PCT}%`, 'Ocena']}
          rows={s.houses.map((h) => [
            h.label, h.requests, h.confirmed, rate(h.confirmed + h.declined ? Math.round((h.confirmed / (h.confirmed + h.declined)) * 100) : null),
            h.value ? euro.format(h.value) : '—', commission(h.value), h.rating === null ? '—' : `★ ${h.rating} (${h.reviews})`,
          ])} />
      </section>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        {/* Per destination */}
        <section className={card}>
          <h2 className={`${h2} mb-4`}>Po destinaciji</h2>
          <Table head={['Destinacija', 'Upiti', 'Potvrđeno', 'Vrednost', 'Provizija', 'Prijave vlasnika']}
            rows={s.destinations.map((d) => [d.label, d.requests, d.confirmed, d.value ? euro.format(d.value) : '—', commission(d.value), d.applications])} />
          <p className="mt-3 text-xs text-text/55">Prijave vlasnika su raspoređene po mestu koje je vlasnik napisao.</p>
        </section>

        {/* Team */}
        <section className={card}>
          <h2 className={`${h2} mb-4`}>Tim</h2>
          {s.members.length ? (
            <Table head={['Ko', 'Ljudi koje vodi', 'Potvrđeni boravci', 'Vrednost', 'Provizija', 'Objavljene kuće']}
              rows={s.members.map((m) => [m.name, m.people, m.confirmed, m.value ? euro.format(m.value) : '—', commission(m.value), m.published])} />
          ) : (
            <p className="text-text/60">Tim se vidi posle migracije 0041.</p>
          )}
          <p className="mt-3 text-xs text-text/55">
            „Ljudi koje vodi“ = kartice u Sandučetu na kojima je ta osoba u „Ko radi“. Potvrde i objave se računaju onome ko
            je promenio status{timesRecorded ? '' : ' (beleži se od migracije 0043; do tada onome ko vodi karticu)'}.
          </p>
        </section>
      </div>
    </>
  );
}

function Bars({ rows }: { rows: [string, number, string][] }) {
  const max = Math.max(1, ...rows.map(([, n]) => n));
  return (
    <div className="space-y-1.5">
      {rows.map(([label, n, color]) => <BarRow key={label} label={label} value={n} max={max} color={color} />)}
    </div>
  );
}

function BarRow({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,9rem)_1fr_2.5rem] items-center gap-2 text-sm">
      <span className="truncate text-text/80" title={label}>{label}</span>
      <span className="h-3 overflow-hidden rounded-full bg-background">
        <span className={`block h-full rounded-full ${color}`} style={{ width: `${(value / max) * 100}%` }} />
      </span>
      <span className="text-right font-semibold text-primary">{value}</span>
    </div>
  );
}

function Fact({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div>
      <dt className="text-text/60">{label}</dt>
      <dd className="font-semibold text-primary">{value}</dd>
      {note && <dd className="text-xs text-text/55">{note}</dd>}
    </div>
  );
}

function Table({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  if (!rows.length) return <p className="py-4 text-center text-text/60">Još nema podataka za ovaj period.</p>;
  return (
    <div className="-mx-5 overflow-x-auto px-5 md:-mx-6 md:px-6">
      <table className="w-full min-w-[28rem] text-sm">
        <thead>
          <tr className="border-b border-primary/10 text-left text-xs uppercase tracking-wide text-text/55">
            {head.map((h, i) => <th key={h} className={`py-2 pr-3 font-medium ${i ? 'text-right' : ''}`}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-primary/5 last:border-0">
              {r.map((c, j) => (
                <td key={j} className={`py-2 pr-3 ${j ? 'text-right tabular-nums' : 'font-medium text-primary'}`}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
