import { describe, expect, test } from 'bun:test';
import {
  prependDeliveredOrder,
  removeDeliveredOrdersById,
  replaceDeliveredOrderById,
} from './src/deliveredOrderCache';

type Row = { id: string; value: string };
const row = (id: string, value = id): Row => ({ id, value });

describe('delivered-order cache transitions', () => {
  test('removes multiple IDs, retains order, and does not mutate the input', () => {
    const original = [row('a'), row('b'), row('c'), row('b', 'duplicate')];
    const snapshot = structuredClone(original);
    // Characterization of the former inline App expression.
    const before = original.filter((item) => !['b', 'c'].includes(item.id));
    expect(removeDeliveredOrdersById(original, ['b', 'c'])).toEqual(before);
    expect(original).toEqual(snapshot);
    expect(removeDeliveredOrdersById(original, [])).toEqual(original);
  });

  test('replaces matching cached rows in place without changing other rows', () => {
    const original = [row('a'), row('b'), row('b', 'duplicate'), row('c')];
    const replacement = row('b', 'updated');
    const snapshot = structuredClone(original);
    const before = original.map((item) => item.id === 'b' ? replacement : item);
    expect(replaceDeliveredOrderById(original, replacement)).toEqual(before);
    expect(original).toEqual(snapshot);
    expect(replaceDeliveredOrderById(original, row('missing'))).toEqual(original);
  });

  test('prepends the delivered row and removes prior copies, matching App behavior', () => {
    const original = [row('a'), row('b'), row('b', 'duplicate'), row('c')];
    const delivered = row('b', 'now delivered');
    const snapshot = structuredClone(original);
    const before = [delivered, ...original.filter((item) => item.id !== delivered.id)];
    expect(prependDeliveredOrder(original, delivered)).toEqual(before);
    expect(original).toEqual(snapshot);
  });
});
