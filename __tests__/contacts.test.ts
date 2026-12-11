import { phoneKey } from '@/lib/contacts';

describe('phoneKey (same person, however the number was typed)', () => {
  it('treats Serbian numbers written in different ways as one', () => {
    const forms = ['064 123 4567', '+381 64 123 4567', '00381641234567', '381641234567', '064/123-4567', '64 1234567'];
    expect(new Set(forms.map(phoneKey))).toEqual(new Set(['381641234567']));
  });

  it('keeps foreign numbers as they are', () => {
    expect(phoneKey('+387 65 123 456')).toBe('38765123456');
    expect(phoneKey('0049 151 2345678')).toBe('491512345678');
  });

  it('ignores numbers that are too short', () => {
    expect(phoneKey('123')).toBeNull();
    expect(phoneKey('')).toBeNull();
    expect(phoneKey(null)).toBeNull();
  });
});
