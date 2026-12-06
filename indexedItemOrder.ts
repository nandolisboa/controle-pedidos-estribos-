export type IndexedItem<T> = {
  item: T;
  itemIndex: number;
};

/** Sorts indexed items while keeping their source order when the comparator ties. */
export function sortIndexedItems<T>(
  items: readonly T[],
  compare: (left: T, right: T) => number,
): IndexedItem<T>[] {
  return items
    .map((item, itemIndex) => ({ item, itemIndex }))
    .sort((left, right) => compare(left.item, right.item) || left.itemIndex - right.itemIndex);
}
