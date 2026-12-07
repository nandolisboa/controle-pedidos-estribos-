import { describe, expect, it } from 'bun:test';
import { getReadyOrderStatusLabel } from './src/readyOrderStatusLabel';

describe('getReadyOrderStatusLabel', () => {
  const previousInline = (readyAt: number | null | undefined, formattedDateTime: string) =>
    readyAt ? `Pronto às ${formattedDateTime.split(' ').slice(-1)[0]}` : 'Pronto';

  it('preserves the inline ready-time label for synthetic formatted values', () => {
    for (const formattedDateTime of [
      '07/12/2026 14:35',
      '07/12/2026   14:35',
      '14:35',
      '07/12/2026 14:35 ',
    ]) {
      const formatter = () => formattedDateTime;
      expect(getReadyOrderStatusLabel(123, formatter)).toBe(previousInline(123, formattedDateTime));
    }
    expect(getReadyOrderStatusLabel(123, () => '07/12/2026 14:35')).toBe('Pronto às 14:35');
  });

  it('preserves the falsey fallback and does not format without a ready timestamp', () => {
    for (const readyAt of [0, null, undefined]) {
      let formatCalls = 0;
      const formatter = () => {
        formatCalls += 1;
        return 'unused';
      };
      expect(getReadyOrderStatusLabel(readyAt, formatter)).toBe(previousInline(readyAt, 'unused'));
      expect(formatCalls).toBe(0);
    }
  });
});
