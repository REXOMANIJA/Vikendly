import fs from 'fs';
import path from 'path';
import { AMENITY_ORDER, amenityGroupsFor, sortAmenities } from '@/lib/amenities';
import sr from '@/locales/sr/common.json';
import en from '@/locales/en/common.json';

describe('amenity catalogue', () => {
  it('has no duplicates and a Serbian and English label for every option', () => {
    expect(new Set(AMENITY_ORDER).size).toBe(AMENITY_ORDER.length);
    for (const id of AMENITY_ORDER) {
      expect((sr.amenities as Record<string, string>)[id]).toBeTruthy();
      expect((en.amenities as Record<string, string>)[id]).toBeTruthy();
    }
    expect(Object.keys(sr.amenities).sort()).toEqual([...AMENITY_ORDER].sort());
    expect(Object.keys(en.amenities).sort()).toEqual([...AMENITY_ORDER].sort());
  });

  it('every option is added to the database by a migration', () => {
    const sql = fs.readFileSync(path.join(__dirname, '../supabase/migrations/0025_more_amenities.sql'), 'utf8');
    for (const id of AMENITY_ORDER) expect(sql).toContain(`('${id}',`);
  });

  it('sorts in catalogue order and keeps unknown ids last', () => {
    expect(sortAmenities(['washer', 'x', 'wifi', 'sauna'])).toEqual(['wifi', 'washer', 'sauna', 'x']);
  });

  it('admin groups show only options that exist in the database', () => {
    const groups = amenityGroupsFor(['wifi', 'bbq', 'legacy']);
    expect(groups.map((g) => g.ids)).toEqual([['wifi'], ['bbq'], ['legacy']]);
    expect(groups.at(-1)?.label).toBe('Ostalo');
  });
});
