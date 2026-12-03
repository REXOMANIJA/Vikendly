import { getHousePreview } from '@/lib/data';
import fs from 'fs';
import path from 'path';
import sr from '@/locales/sr/common.json';
import en from '@/locales/en/common.json';

describe('private house preview link', () => {
  it('ignores anything that is not a code', async () => {
    expect(await getHousePreview('')).toBeUndefined();
    expect(await getHousePreview('vila-ribnica')).toBeUndefined();
    expect(await getHousePreview("x' or 1=1 --")).toBeUndefined();
  });

  it('loads a house for a valid code (sample data in tests)', async () => {
    const house = await getHousePreview('00000000-0000-4000-8000-000000000000');
    expect(house?.slug).toBeTruthy();
    expect(house?.isPublished).toBe(false);
  });

  it('has its own URL in both languages and texts in both', () => {
    const routing = fs.readFileSync(path.join(__dirname, '../i18n/routing.ts'), 'utf8');
    expect(routing).toContain("'/preview/[token]': {\n      sr: '/pregled/[token]',\n      en: '/preview/[token]',");
    for (const messages of [sr, en]) {
      expect(messages.house.preview.title).toBeTruthy();
      expect(messages.house.preview.notPublished).toBeTruthy();
      expect(messages.house.booking.previewNoSend).toBeTruthy();
    }
  });
});
