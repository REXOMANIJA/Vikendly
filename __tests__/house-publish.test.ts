import { publishMissing, publishMissingSentence } from '@/lib/house-publish';

const complete = {
  capacity: 6,
  weekday_price: 80,
  weekend_price: 100,
  units: 0,
  description_sr: 'Lepa kuća na Tari, sa pogledom na šumu.',
  description_en: 'A nice house on Tara with a forest view.',
  address: 'Kaluđerske Bare bb',
  owner_phone: '+381 64 123 4567',
  photos: 12,
};

describe('publishMissing', () => {
  it('a complete house can be published', () => {
    expect(publishMissing(complete)).toEqual([]);
  });

  it('a fresh draft lists everything, in order of the form', () => {
    const missing = publishMissing({
      capacity: 0, weekday_price: 0, weekend_price: 0, units: 0,
      description_sr: '', description_en: '', address: '', owner_phone: '', photos: 0,
    });
    expect(missing.map((m) => m.field)).toEqual([
      'capacity', 'weekday_price', 'weekend_price', 'description_sr', 'description_en', 'address', 'owner_phone', 'photos',
    ]);
  });

  it('with units, capacity and prices come from the units', () => {
    expect(publishMissing({ ...complete, units: 3, capacity: 0, weekday_price: 0, weekend_price: 0 })).toEqual([]);
  });

  it('short texts and a too short phone do not count', () => {
    const fields = publishMissing({ ...complete, description_en: 'Short.', owner_phone: '064' }).map((m) => m.field);
    expect(fields).toEqual(['description_en', 'owner_phone']);
  });

  it('says it in one sentence', () => {
    expect(publishMissingSentence(publishMissing({ ...complete, address: '', photos: 0 }))).toBe(
      'Za objavu fali: adresa, bar jedna fotografija.'
    );
  });
});
