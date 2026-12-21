import { dayBefore, holidayNights, nightCount, ownerAskMessage, smsWithText, whatsappWithText } from '@/lib/holiday-ask';
import { specialFor } from '@/lib/pricing';

describe('holiday ask helpers', () => {
  it('holiday nights end the night before departure, also across the new year', () => {
    expect(holidayNights('2026-12-30', '2027-01-02')).toEqual({ first_night: '2026-12-30', last_night: '2027-01-01' });
    expect(dayBefore('2027-03-01')).toBe('2027-02-28');
    expect(nightCount('2026-12-30', '2027-01-02')).toBe(3);
  });

  it('message names the house and the dates, and links carry it', () => {
    const text = ownerAskMessage({ houseName: 'Luna kuća', holidayName: 'Nova godina 2027', checkIn: '2026-12-30', checkOut: '2027-01-02' });
    expect(text).toContain('Luna kuća');
    expect(text).toContain('30.12.–2.1.');
    expect(text).toContain('Srpsku novu godinu');
    const serbian = ownerAskMessage({ houseName: 'Luna kuća', holidayName: 'Srpska Nova godina', checkIn: '2027-01-13', checkOut: '2027-01-14' });
    expect(serbian).not.toContain('Srpsku novu godinu');
    expect(whatsappWithText('https://wa.me/381641234567', 'a b')).toBe('https://wa.me/381641234567?text=a%20b');
    expect(smsWithText('+381641234567', 'ć')).toBe('sms:+381641234567?body=%C4%87');
  });
});

describe('overlapping holiday prices', () => {
  const winter = { firstNight: '2026-11-01', lastNight: '2027-04-30', price: 100 };
  const newYear = { firstNight: '2026-12-30', lastNight: '2027-01-01', price: 250 };

  it('the shorter (New Year) range wins over a season range, whatever the order', () => {
    expect(specialFor([winter, newYear], new Date(2026, 11, 31))?.price).toBe(250);
    expect(specialFor([newYear, winter], new Date(2026, 11, 31))?.price).toBe(250);
  });

  it('outside the New Year nights the season price still applies', () => {
    expect(specialFor([winter, newYear], new Date(2027, 0, 2))?.price).toBe(100);
    expect(specialFor([winter, newYear], new Date(2026, 9, 31))).toBeUndefined();
  });

  it('party prices (with a party size) are never nightly prices', () => {
    expect(specialFor([{ ...newYear, maxGuests: 30 }], new Date(2026, 11, 31))).toBeUndefined();
  });
});
