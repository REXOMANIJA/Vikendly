/**
 * One key per phone number, however it was typed, so the same person is recognised when they
 * write again (site form, later Meta ads). Same rule as public.phone_key() in migration 0041:
 * "064 123 4567" = "+381 64 1234567" = "00381641234567" → "381641234567".
 */
export function phoneKey(phone: string | null | undefined): string | null {
  const d = String(phone ?? '').replace(/\D/g, '');
  if (d.length < 6) return null;
  if (d.startsWith('00')) return d.slice(2);
  if (d.startsWith('381')) return d;
  if (d.startsWith('0')) return '381' + d.slice(1);
  if (d.length <= 9) return '381' + d;
  return d;
}
