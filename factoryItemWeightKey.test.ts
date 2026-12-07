import { describe, expect, test } from 'bun:test';
import { getFactoryItemWeightKey } from './src/factoryItemWeightKey';

const formerAppCalculation = (isMLivre: boolean, itemIdx: number): string =>
  isMLivre ? String(itemIdx) : `f${itemIdx}`;

describe('factory item weight key', () => {
  test('matches the former App mapping for M.Livre and regular factory orders', () => {
    for (const itemIdx of [0, 1, 12, -1]) {
      expect(getFactoryItemWeightKey(true, itemIdx)).toBe(formerAppCalculation(true, itemIdx));
      expect(getFactoryItemWeightKey(false, itemIdx)).toBe(formerAppCalculation(false, itemIdx));
    }
    expect(getFactoryItemWeightKey(true, 0)).toBe('0');
    expect(getFactoryItemWeightKey(false, 0)).toBe('f0');
  });
});
