import { describe, expect, test } from 'bun:test';
import { findOrderById } from './src/orderLookup';

type Order = { id: string; cliente: string };

const formerInlineFind = (orders: Order[], id: string) =>
  orders.find((order) => order.id === id);

describe('findOrderById', () => {
  test('matches the former inline Array.find result for missing, blank, and duplicate ids', () => {
    const orders: Order[] = [
      { id: 'same', cliente: 'first' },
      { id: '', cliente: 'blank id' },
      { id: 'same', cliente: 'duplicate' },
    ];
    const original = orders.map((order) => ({ ...order }));

    for (const id of ['same', '', 'missing']) {
      expect(findOrderById(orders, id)).toBe(formerInlineFind(orders, id));
    }
    expect(orders).toEqual(original);
  });

  test('returns undefined for an empty list and the first matching record by identity', () => {
    const first = { id: 'pedido-1', cliente: 'A' };
    const second = { id: 'pedido-1', cliente: 'B' };

    expect(findOrderById([], 'pedido-1')).toBeUndefined();
    expect(findOrderById([first, second], 'pedido-1')).toBe(first);
  });
});
