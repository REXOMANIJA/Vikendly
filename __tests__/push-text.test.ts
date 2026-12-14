import { clip, noci, osobe, pushLines } from '@/lib/push-text';

describe('phone notification text', () => {
  it('cuts long text on a word', () => {
    expect(clip('Kratko', 20)).toBe('Kratko');
    expect(clip('Dolazimo sa dva psa i mačkom, da li je to u redu?', 30)).toBe('Dolazimo sa dva psa i…');
    expect(clip('  više   razmaka\nnovi red ', 40)).toBe('više razmaka novi red');
  });

  it('leaves out empty lines', () => {
    expect(pushLines('a', '', false, null, undefined, 'b')).toBe('a\nb');
  });

  it('uses Serbian plurals', () => {
    expect([1, 2, 5, 11, 21, 22, 12].map(osobe)).toEqual([
      '1 osoba', '2 osobe', '5 osoba', '11 osoba', '21 osoba', '22 osobe', '12 osoba',
    ]);
    expect([1, 2, 11, 21].map(noci)).toEqual(['1 noć', '2 noći', '11 noći', '21 noć']);
  });
});
