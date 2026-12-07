import { describe, expect, it } from 'bun:test';
import { getMLivreReadyTotalWeightLabel } from './src/mlivreReadyTotalWeightLabel';

const previousInline = (totalWeightKg: number) =>
  totalWeightKg > 0
    ? `${totalWeightKg.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 3 })} kg`
    : '—';

describe('getMLivreReadyTotalWeightLabel', () => {
  it('preserves the previous locale formatting and fallback for synthetic totals', () => {
    const totals = [0, -1, Number.NaN, 0.5, 12, 12.3456, 1234.5];

    for (const total of totals) {
      expect(getMLivreReadyTotalWeightLabel(total)).toBe(previousInline(total));
    }
  });
});
