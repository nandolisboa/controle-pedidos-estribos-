import { describe, expect, test } from 'bun:test';
import { sortIndexedItems } from './src/indexedItemOrder';

type SyntheticItem = { id: string; group: number };
const compare = (left: SyntheticItem, right: SyntheticItem) => left.group - right.group;

// Compatibility oracle: the former inline map/sort expression in App.
function legacyIndexedSort<T>(items: readonly T[], comparator: (left: T, right: T) => number) {
  return items
    .map((item, itemIndex) => ({ item, itemIndex }))
    .sort((left, right) => comparator(left.item, right.item) || left.itemIndex - right.itemIndex);
}

describe('sortIndexedItems', () => {
  test('matches the former inline ordering across 32 synthetic tie patterns', () => {
    for (let mask = 0; mask < 32; mask += 1) {
      const items: SyntheticItem[] = [0, 1, 2, 3, 4].map((sourceIndex) => ({
        id: `item-${sourceIndex}`,
        group: (mask >> sourceIndex) & 1,
      }));

      expect(sortIndexedItems(items, compare)).toEqual(legacyIndexedSort(items, compare));
    }
  });

  test('preserves original indexes, empty inputs and the caller array', () => {
    const items: SyntheticItem[] = [
      { id: 'later', group: 2 },
      { id: 'first-tie', group: 1 },
      { id: 'second-tie', group: 1 },
    ];
    const original = items.map((item) => ({ ...item }));

    expect(sortIndexedItems([], compare)).toEqual([]);
    expect(sortIndexedItems([items[0]], compare)).toEqual([{ item: items[0], itemIndex: 0 }]);
    expect(sortIndexedItems(items, compare)).toEqual([
      { item: items[1], itemIndex: 1 },
      { item: items[2], itemIndex: 2 },
      { item: items[0], itemIndex: 0 },
    ]);
    expect(items).toEqual(original);
  });
});
