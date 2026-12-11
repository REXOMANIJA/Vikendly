'use client';

/**
 * Per-person prices (migration 0046), shared by the house form and the units editor:
 * the choice "for the whole place / per person" and the optional fewest number of people.
 */

const inputClass =
  'w-full h-11 px-3 rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-primary';

/** Two big options: a price for the whole place (or party size levels), or a price per person */
export function PriceKindChoice({
  name,
  perPerson,
  onChange,
  party = false,
}: {
  /** Radio group name (unique on the page) */
  name: string;
  perPerson: boolean;
  onChange: (perPerson: boolean) => void;
  /** A party-only space: "price by party size" instead of "price for the whole place" */
  party?: boolean;
}) {
  const options: [boolean, string, string][] = [
    party
      ? [false, 'Cena po veličini žurke', 'Npr. do 30 ljudi €200, do 50 ljudi €300.']
      : [false, 'Cena za ceo smeštaj', 'Jedna cena za noć, bez obzira na broj gostiju.'],
    [true, 'Cena po osobi', party
      ? 'Npr. €15 po osobi; gost plaća za onoliko ljudi koliko dolazi.'
      : 'Npr. €30 po osobi za noć; gost plaća za onoliko ljudi koliko dolazi.'],
  ];
  return (
    <div role="radiogroup" aria-label="Kako se naplaćuje" className="grid gap-2 sm:grid-cols-2">
      {options.map(([value, title, hint]) => (
        <label
          key={title}
          className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${perPerson === value ? 'border-primary bg-primary/5' : 'border-gray-200 bg-white'}`}
        >
          <input
            type="radio"
            name={name}
            className="mt-1 size-4 accent-primary"
            checked={perPerson === value}
            onChange={() => onChange(value)}
          />
          <span>
            <span className="block font-medium">{title}</span>
            <span className="block text-xs text-text/60">{hint}</span>
          </span>
        </label>
      ))}
    </div>
  );
}

/** "2 osobe", "5 osoba", "21 osoba" */
const people = (n: number) => (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'osobe' : 'osoba');

/** "Najmanje osoba": fewer guests still pay for this many. Shows a small worked example. */
export function MinGuestsField({
  id,
  value,
  onChange,
  price,
  error,
  unit = 'noć',
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  /** Weekday price per person, for the example */
  price: string;
  error?: React.ReactNode;
  /** What one price is for: a night, or the party day */
  unit?: string;
}) {
  const min = Math.max(1, parseInt(value, 10) || 1);
  const perPerson = Number(price.replace(',', '.'));
  return (
    <div id={`field-${id}`} className="grid gap-3 sm:grid-cols-[minmax(0,12rem)_1fr] sm:items-start">
      <div>
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
          Najmanje osoba <span className="font-normal text-text/60">(opciono)</span>
        </label>
        <input
          id={id}
          className={inputClass}
          inputMode="numeric"
          placeholder="1"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))}
        />
        {error}
      </div>
      <p className="rounded-lg bg-background px-3 py-2 text-sm text-text/70 sm:mt-7">
        {Number.isFinite(perPerson) && perPerson > 0 ? (
          <>
            Primer: {min + 1} {people(min + 1)} × €{perPerson} = <strong>€{(min + 1) * perPerson}</strong> za {unit}.
            {min > 1 && <> Ako dođe manje od {min}, plaća se kao za {min} (€{min * perPerson}).</>}
          </>
        ) : (
          <>Ako dođe manje ljudi od ovog broja, plaća se kao za ovaj broj. Prazno = svako plaća samo za sebe.</>
        )}
      </p>
    </div>
  );
}
