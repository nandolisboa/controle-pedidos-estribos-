import { describe, expect, test } from 'bun:test';
import { buildFactoryItemWeightMap } from './src/factoryItemWeightMap';

const formerAppCalculation = (
  current: Record<string, number> | undefined,
  isMLivre: boolean,
  itemIdx: number,
  weightKg: number | undefined,
): Record<string, number> | undefined => {
  if (weightKg === undefined) return undefined;
  const weightKey = isMLivre ? String(itemIdx) : `f${itemIdx}`;
  return { ...(current || {}), [weightKey]: weightKg };
};

describe('factory item weight map', () => {
  test('matches the former App mapping for normal and M.Livre items', () => {
    const current = { kept: 2.5, f0: 1 };
    for (const isMLivre of [false, true]) {
      for (const itemIdx of [0, 1, 12, -1]) {
        for (const weightKg of [0, 2.75]) {
          expect(buildFactoryItemWeightMap(current, isMLivre, itemIdx, weightKg)).toEqual(
            formerAppCalculation(current, isMLivre, itemIdx, weightKg),
          );
        }
      }
    }
  });

  test('omits updates when no weight was entered and leaves existing state untouched', () => {
    const current = { f0: 3.25 };
    expect(buildFactoryItemWeightMap(current, false, 0, undefined)).toBeUndefined();
    expect(buildFactoryItemWeightMap(undefined, true, 0, undefined)).toBeUndefined();
    expect(current).toEqual({ f0: 3.25 });
  });

  test('returns a fresh map while preserving other weights', () => {
    const current = { f0: 3.25, f2: 1.5 };
    const next = buildFactoryItemWeightMap(current, false, 1, 0);
    expect(next).toEqual({ f0: 3.25, f1: 0, f2: 1.5 });
    expect(next).not.toBe(current);
    expect(current).toEqual({ f0: 3.25, f2: 1.5 });
  });
});
