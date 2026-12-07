import { getFactoryItemWeightKey } from './factoryItemWeightKey';

/** Build the immutable per-item weight map used after a factory weight entry. */
export function buildFactoryItemWeightMap(
  current: Readonly<Record<string, number>> | null | undefined,
  isMLivre: boolean,
  itemIdx: number,
  weightKg: number | undefined,
): Record<string, number> | undefined {
  if (weightKg === undefined) return undefined;
  return {
    ...(current || {}),
    [getFactoryItemWeightKey(isMLivre, itemIdx)]: weightKg,
  };
}
