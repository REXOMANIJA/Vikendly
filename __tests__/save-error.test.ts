import { saveProblem } from '@/lib/save-error';

describe('message when saving a house throws', () => {
  it('asks for a reload when a new version of the site is live', () => {
    const p = saveProblem(true, true);
    expect(p.reload).toBe(true);
    expect(p.message).toContain('Vratite ih');
  });
  it('asks to check the list first when there is no answer (it may have been saved)', () => {
    const p = saveProblem(false, true);
    expect(p.reload).toBe(false);
    expect(p.message).toContain('u listi kuća');
  });
  it('never promises a kept copy when the device could not store it', () => {
    expect(saveProblem(true, false).message).not.toMatch(/ostalo|Vratite/);
    expect(saveProblem(false, false).message).not.toContain('ostalo');
  });
});
