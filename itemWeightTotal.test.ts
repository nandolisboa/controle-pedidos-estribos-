import { describe, expect, test } from 'bun:test';
import { sumItemWeightsKg } from './src/itemWeightTotal';

const formerAppCalculation = (weights: Record<string, unknown> | null | undefined): number =>
  Object.values(weights || {}).reduce((sum, value) => sum + Number(value || 0), 0);

describe('per-item weight total', () => {
  test('characterizes the former App calculation for empty and populated maps', () => {
    const cases: Array<Record<string, unknown> | null | undefined> = [
      undefined,
      null,
      {},
      { first: 2.5, second: 1.25 },
      { first: '2.5', second: 0, third: null, fourth: '' },
      { first: -1.5, second: 3 },
    ];

    for (const weights of cases) {
      expect(sumItemWeightsKg(weights)).toBe(formerAppCalculation(weights));
    }
    expect(sumItemWeightsKg({ first: 2.5, second: 1.25 })).toBe(3.75);
    expect(sumItemWeightsKg(null)).toBe(0);
  });

  test('preserves the former numeric-coercion behavior and does not mutate input', () => {
    const weights = Object.freeze({ first: '4', second: '', third: 1 });
    const before = { ...weights };

    expect(sumItemWeightsKg(weights)).toBe(formerAppCalculation(weights));
    expect(sumItemWeightsKg(weights)).toBe(5);
    expect(weights).toEqual(before);
    expect(sumItemWeightsKg({ first: 'not-a-number' })).toBeNaN();
  });
});
