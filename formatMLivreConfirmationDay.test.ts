import { describe, expect, test } from 'bun:test';
import { formatMLivreConfirmationDay } from './src/formatMLivreConfirmationDay';

const formerInlineFormat = (day: string | null) =>
  day ? day.split('-').reverse().join('/') : '';

describe('formatMLivreConfirmationDay', () => {
  test('matches the former confirmation expression for ISO, empty, and partial strings', () => {
    for (const day of ['2026-12-06', '', null, '2026-01', 'not-a-date']) {
      expect(formatMLivreConfirmationDay(day)).toBe(formerInlineFormat(day));
    }
  });

  test('formats an ISO day as day/month/year', () => {
    expect(formatMLivreConfirmationDay('2026-12-06')).toBe('06/12/2026');
  });
});
