import { describe, expect, test } from 'bun:test';
import { countMLivreReadyOrdersForDay, deriveMLivreReadyDeletionIds } from './src/mlivreReadyDeletion';
import type { Pedido } from './src/types';
import { dataPedidoPronto } from './src/utils';

function pedido(id: string, overrides: Partial<Pedido> = {}): Pedido {
  return {
    id,
    cliente: 'M.LIVRE',
    itens: [{ tipo: 'estribo', medida: '10x20', material: '4,2', qtd: 1 }],
    estribosProntos: [true],
    criadoEm: 1,
    dataEntrada: '2026-12-05',
    pretensaoEntrega: '',
    urgente: false,
    mLivre: true,
    entregaMLivre: '',
    mLivreVisto: false,
    pronto: true,
    entregue: false,
    obs: '',
    ...overrides,
  };
}

// Characterizes the former inline filter/map in App's group-delete confirmation.
function legacyIds(pedidos: Pedido[], diaPronto: string): string[] {
  if (!diaPronto) return [];
  return pedidos
    .filter(
      (p) => p.mLivre && p.pronto && !p.entregue && dataPedidoPronto(p) === diaPronto,
    )
    .map((p) => p.id);
}

function legacyCount(pedidos: Pedido[], diaPronto: string): number {
  return pedidos.filter(
    (p) => p.mLivre && p.pronto && !p.entregue && dataPedidoPronto(p) === diaPronto,
  ).length;
}

describe('M.Livre ready-group deletion selection', () => {
  test('matches the former guard and confirmation count for ready, undelivered orders on the chosen day only', () => {
    const orders = [
      pedido('eligible'),
      pedido('wrong-ready-day', { prontoEm: Date.parse('2026-12-06T15:00:00Z') }),
      pedido('already-delivered', { entregue: true }),
      pedido('not-ready', { pronto: false }),
      pedido('normal-order', { mLivre: false }),
      pedido('legacy-without-ready-timestamp', { prontoEm: undefined }),
    ];
    const ids = deriveMLivreReadyDeletionIds(orders, '2026-12-05');
    expect(ids).toEqual(legacyIds(orders, '2026-12-05'));
    expect(ids).toEqual(['eligible', 'legacy-without-ready-timestamp']);
    expect(countMLivreReadyOrdersForDay(orders, '2026-12-05')).toBe(legacyCount(orders, '2026-12-05'));
    expect(countMLivreReadyOrdersForDay(orders, '2026-12-05')).toBe(2);
    expect(deriveMLivreReadyDeletionIds(orders, '2026-12-06')).toEqual(['wrong-ready-day']);
    expect(countMLivreReadyOrdersForDay(orders, '2026-12-06')).toBe(1);
  });

  test('returns no matches for an empty date and does not mutate the snapshot', () => {
    const orders = [pedido('eligible'), pedido('delivered', { entregue: true })];
    const before = structuredClone(orders);
    expect(deriveMLivreReadyDeletionIds(orders, '')).toEqual([]);
    expect(countMLivreReadyOrdersForDay(orders, '')).toBe(0);
    expect(deriveMLivreReadyDeletionIds(orders, '2026-12-05')).toEqual(legacyIds(orders, '2026-12-05'));
    expect(countMLivreReadyOrdersForDay(orders, '2026-12-05')).toBe(legacyCount(orders, '2026-12-05'));
    expect(orders).toEqual(before);
  });
});
