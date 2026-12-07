import { describe, expect, it } from 'bun:test';
import { getReadyTimeLabel } from './src/readyTimeLabel';

describe('getReadyTimeLabel', () => {
  const previousInline = (readyAt: unknown, formattedDateTime: string) =>
    readyAt ? `Pronto às ${formattedDateTime.split(' ').slice(-1)[0]}` : 'Pronto';
  const extracted = (readyAt: unknown, formattedDateTime: string) =>
    readyAt ? getReadyTimeLabel(formattedDateTime) : 'Pronto';

  it('preserves the last space-separated formatted segment for a ready order', () => {
    for (const formatted of ['07/12/2026 14:35', '07/12/2026   14:35', '14:35', '07/12/2026 14:35 ']) {
      expect(extracted(123, formatted)).toBe(previousInline(123, formatted));
    }
    expect(extracted(123, '07/12/2026 14:35')).toBe('Pronto às 14:35');
  });

  it('keeps the fallback for falsey ready timestamps without formatting', () => {
    for (const readyAt of [0, '', null, undefined, false]) {
      expect(extracted(readyAt, 'unused')).toBe(previousInline(readyAt, 'unused'));
      expect(extracted(readyAt, 'unused')).toBe('Pronto');
    }
  });
});
