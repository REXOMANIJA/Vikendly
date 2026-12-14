/**
 * Small helpers for the text of the team's phone notifications (lib/push.ts). Kept free of
 * server-only imports so tests can use them.
 */

/** Cuts long text to `max` characters, on a word where possible, with "…" */
export function clip(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${space > max * 0.6 ? cut.slice(0, space) : cut}…`;
}

/** One notification line per item; empty items are left out */
export const pushLines = (...items: (string | false | null | undefined)[]) =>
  items.filter((x): x is string => typeof x === 'string' && x.trim() !== '').join('\n');

/** Serbian plural: 1 osoba, 2 osobe, 5 osoba, 21 osoba, 22 osobe */
export function osobe(n: number): string {
  const last = n % 10;
  const lastTwo = n % 100;
  if (last === 1 && lastTwo !== 11) return `${n} osoba`;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return `${n} osobe`;
  return `${n} osoba`;
}

/** 1 noć, 2 noći, 5 noći */
export const noci = (n: number) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'noć' : 'noći'}`;
