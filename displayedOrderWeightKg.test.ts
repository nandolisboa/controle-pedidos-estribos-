import { describe, expect, it } from 'bun:test';
import { getDisplayedTotalWeightKg } from './src/displayedOrderWeightKg';
import { sumItemWeightsKg } from './src/itemWeightTotal';

describe('getDisplayedTotalWeightKg', () => {
  const previousInline = (orderKg: unknown, itemWeights: Record<string, unknown> | null | undefined) =>
    Number(orderKg) > 0 ? Number(orderKg) : sumItemWeightsKg(itemWeights);

  it('preserves the explicit positive order weight, including numeric coercion', () => {
    for (const orderKg of [12, '12.5', true]) {
      expect(getDisplayedTotalWeightKg(orderKg, { item: 99 })).toBe(previousInline(orderKg, { item: 99 }));
    }
  });

  it('falls back to the item-weight sum for zero, negative, missing, and nonnumeric order weights', () => {
    const itemWeights = { first: 2.25, second: '1.5', ignored: '', negative: -0.25 };
    for (const orderKg of [0, '0', -3, undefined, null, 'invalid']) {
      expect(getDisplayedTotalWeightKg(orderKg, itemWeights)).toBe(previousInline(orderKg, itemWeights));
    }
    expect(getDisplayedTotalWeightKg(0, null)).toBe(previousInline(0, null));
    expect(getDisplayedTotalWeightKg(0, undefined)).toBe(previousInline(0, undefined));
  });
});
