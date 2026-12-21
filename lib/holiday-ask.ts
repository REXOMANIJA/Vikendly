/**
 * Admin → Praznici → "Pitajte vlasnike": one message per owner ("Is the house free for New Year,
 * and what is the price?"), then the answer goes straight into the holiday offer on the site.
 * Plain helpers, shared by the admin page, the server action and the tests.
 */

/** Where the team is with one house for one holiday (table holiday_owner_answers, migration 0074) */
export type AskStatus = 'asked' | 'free' | 'busy';

export const ASK_STATUS_LABEL: Record<AskStatus, string> = {
  asked: 'Pitan – čekamo odgovor',
  free: 'Slobodna – na sajtu',
  busy: 'Zauzeta',
};

/** "2026-12-30" → "30.12." */
export function shortDate(date: string): string {
  const [, m, d] = date.split('-');
  return `${Number(d)}.${Number(m)}.`;
}

/** Day before a "yyyy-MM-dd" date (the last night of a stay is the night before departure) */
export function dayBefore(date: string): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/** Nights of the holiday: first = arrival day, last = night before departure */
export function holidayNights(checkIn: string, checkOut: string): { first_night: string; last_night: string } {
  return { first_night: checkIn, last_night: dayBefore(checkOut) };
}

/** Number of nights between arrival and departure */
export function nightCount(checkIn: string, checkOut: string): number {
  return Math.round((Date.parse(`${checkOut}T12:00:00Z`) - Date.parse(`${checkIn}T12:00:00Z`)) / 86400000);
}

/**
 * The message to the owner (WhatsApp, Viber or SMS). Short, one question, no commission talk:
 * the price on the site is the owner's own price.
 */
export function ownerAskMessage(o: { houseName: string; holidayName: string; checkIn: string; checkOut: string }): string {
  const dates = `${shortDate(o.checkIn)}–${shortDate(o.checkOut)}`;
  // For the (Gregorian) New Year we also ask about the Serbian New Year (night 13 → 14 January)
  const alsoSerbian = /nova godina/i.test(o.holidayName) && !/srpsk/i.test(o.holidayName);
  return (
    `Dobar dan, javlja se Vikendly tim 🎄\n` +
    `Pravimo novogodišnju ponudu na sajtu (${o.holidayName}, ${dates}). ` +
    `Da li je ${o.houseName} slobodna za te dane?\n` +
    (alsoSerbian ? `A da li je slobodna i za Srpsku novu godinu (13–14.1.)?\n` : '') +
    `Ako jeste, pošaljite nam cenu za noć tokom praznika i najmanji broj noći – ` +
    `odmah je stavljamo u ponudu na početnoj strani. Hvala!`
  );
}

/** WhatsApp link that opens the chat with the message already typed */
export function whatsappWithText(waUrl: string, text: string): string {
  return `${waUrl}?text=${encodeURIComponent(text)}`;
}

/** SMS link with the message typed (works on Android and iPhone) */
export function smsWithText(intlPhone: string, text: string): string {
  return `sms:${intlPhone}?body=${encodeURIComponent(text)}`;
}
