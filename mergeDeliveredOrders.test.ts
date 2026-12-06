import { describe, expect, test } from 'bun:test';
import { mergeDeliveredOrders } from './src/mergeDeliveredOrders';
import type { Pedido } from './src/types';

function pedido(id: string): Pedido {
  return { id } as Pedido;
}

// Characterizes the former inline App expression, including its duplicate-ID edge behavior.
function legacyMerge(pedidos: Pedido[], deliveredPedidos: Pedido[]): Pedido[] {
  if (!deliveredPedidos.length) return pedidos;
  const seen = new Set(pedidos.map((p) => p.id));
  return [...pedidos, ...deliveredPedidos.filter((p) => !seen.has(p.id))];
}

describe('merge delivered orders', () => {
  test('returns the active array itself when there are no fetched delivered orders', () => {
    const active = [pedido('active')];
    expect(mergeDeliveredOrders(active, [])).toBe(active);
  });

  test('appends unseen delivered orders in source order without mutating inputs', () => {
    const active = [pedido('active'), pedido('already-delivered')];
    const delivered = [pedido('already-delivered'), pedido('older-1'), pedido('older-2')];
    const activeSnapshot = [...active];
    const deliveredSnapshot = [...delivered];
    const merged = mergeDeliveredOrders(active, delivered);
    expect(merged).toEqual(legacyMerge(active, delivered));
    expect(merged.map((p) => p.id)).toEqual(['active', 'already-delivered', 'older-1', 'older-2']);
    expect(active).toEqual(activeSnapshot);
    expect(delivered).toEqual(deliveredSnapshot);
  });

  test('preserves legacy behavior for duplicate IDs within the fetched batch', () => {
    const active = [pedido('active')];
    const delivered = [pedido('same'), pedido('same')];
    expect(mergeDeliveredOrders(active, delivered)).toEqual(legacyMerge(active, delivered));
    expect(mergeDeliveredOrders(active, delivered).map((p) => p.id)).toEqual(['active', 'same', 'same']);
  });
});
