/** Persisted key used for each factory item's manually entered weight. */
export function getFactoryItemWeightKey(isMLivre: boolean, itemIdx: number): string {
  return isMLivre ? String(itemIdx) : `f${itemIdx}`;
}
