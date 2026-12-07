import { describe, expect, it } from 'bun:test';
import { getMLivreItemWeightLabel } from './src/mlivreItemWeightLabel';

describe('getMLivreItemWeightLabel', () => {
  const previousInline = (weightKg: number | undefined) =>
    Number(weightKg) > 0 && ` · ${Number(weightKg).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 3 })} kg`;

  it('preserves the existing visible label for missing, non-positive, and positive weights', () => {
    const cases: Array<number | undefined> = [undefined, 0, -2, 1, 1.2, 1.23456];
    for (const weightKg of cases) {
      expect(getMLivreItemWeightLabel(weightKg)).toBe(previousInline(weightKg) || '');
    }
  });
});
