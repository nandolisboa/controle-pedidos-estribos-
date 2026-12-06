import { describe, expect, it } from 'bun:test';
import { updateNoticePreferences } from './src/noticePreferences';

describe('updateNoticePreferences', () => {
  const previousInline = <T extends object, K extends keyof T>(current: T, key: K, value: T[K]): T => ({ ...current, [key]: value });

  it('preserves the previous spread-update behavior for each preference key', () => {
    const initial = { som: false, navegador: true, volume: 0.5 };
    const cases = [
      ['som', true],
      ['navegador', false],
      ['volume', 0],
    ] as const;

    for (const [key, value] of cases) {
      const actual = updateNoticePreferences(initial, key, value);
      expect(actual).toEqual(previousInline(initial, key, value));
      expect(actual).not.toBe(initial);
      expect(initial).toEqual({ som: false, navegador: true, volume: 0.5 });
    }
  });
});
