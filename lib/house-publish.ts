/**
 * What a house still needs before it can be published. A hidden house (draft) can be saved with
 * only a name and a destination, so the team can fill it in step by step during a visit; these
 * checks run when it is published (admin form and the "Objavljena" switch in the house list).
 * Shared by the browser (live "Za objavu fali" list) and the server (admin actions).
 */

export type PublishCheckInput = {
  capacity: number;
  weekday_price: number;
  weekend_price: number;
  /** Number of units (rooms/cabins/party spaces); with units, capacity and prices come from them */
  units: number;
  description_sr: string;
  description_en: string;
  address: string;
  owner_phone: string;
  photos: number;
};

export type PublishMissing = { field: string; text: string };

export const MIN_DESCRIPTION = 20;

const positive = (v: number) => Number.isFinite(v) && v > 0;

export function publishMissing(h: PublishCheckInput): PublishMissing[] {
  const missing: PublishMissing[] = [];
  if (h.units === 0) {
    if (!positive(h.capacity)) missing.push({ field: 'capacity', text: 'broj osoba za noćenje' });
    if (!positive(h.weekday_price)) missing.push({ field: 'weekday_price', text: 'cena radnim danima' });
    if (!positive(h.weekend_price)) missing.push({ field: 'weekend_price', text: 'cena za petak i subotu' });
  }
  if ((h.description_sr ?? '').trim().length < MIN_DESCRIPTION) {
    missing.push({ field: 'description_sr', text: `opis na srpskom (bar ${MIN_DESCRIPTION} znakova)` });
  }
  if ((h.description_en ?? '').trim().length < MIN_DESCRIPTION) {
    missing.push({ field: 'description_en', text: `opis na engleskom (bar ${MIN_DESCRIPTION} znakova)` });
  }
  if ((h.address ?? '').trim().length < 3) missing.push({ field: 'address', text: 'adresa' });
  if ((h.owner_phone ?? '').replace(/\D/g, '').length < 6) missing.push({ field: 'owner_phone', text: 'telefon vlasnika' });
  if (h.photos < 1) missing.push({ field: 'photos', text: 'bar jedna fotografija' });
  return missing;
}

/** "Za objavu fali: opis na engleskom, adresa." */
export function publishMissingSentence(missing: PublishMissing[]): string {
  return `Za objavu fali: ${missing.map((m) => m.text).join(', ')}.`;
}
