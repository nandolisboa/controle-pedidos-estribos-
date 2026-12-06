import { describe, expect, test } from 'bun:test';
import { countMLivreFactoryPending, deriveMLivreReadyUnseenGroups } from './src/mlivreFactoryAlerts';
import type { Pedido, PedidoItem } from './src/types';
import { dataEntradaDoPedido } from './src/utils';

const productionItem: PedidoItem = { tipo: 'estribo', medida: '10x20', material: '4,2', qtd: 50 };
const otherItem: PedidoItem = { tipo: 'outro', medida: 'Parafuso', material: 'Aço', qtd: 10 };

function pedido(id: string, overrides: Partial<Pedido> = {}): Pedido {
  return {
    id,
    cliente: 'M.LIVRE',
    itens: [productionItem],
    estribosProntos: [false],
    criadoEm: 1,
    dataEntrada: '2026-12-05',
    pretensaoEntrega: '',
    urgente: false,
    mLivre: true,
    entregaMLivre: '',
    mLivreVisto: false,
    pronto: false,
    entregue: false,
    obs: '',
    ...overrides,
  };
}

// Characterization of the two former inline App.tsx derivations.
function legacyPendingCount(pedidos: Pedido[]) {
  return pedidos.filter(
    (p) => p.mLivre && !p.entregue && !p.pronto && p.itens.some((i) => i.tipo !== 'outro')
  ).length;
}

function legacyReadyUnseenGroups(pedidos: Pedido[]) {
  const map = new Map<string, Pedido[]>();
  for (const p of pedidos) {
    if (!p.mLivre) continue;
    const day = dataEntradaDoPedido(p);
    const arr = map.get(day);
    if (arr) arr.push(p);
    else map.set(day, [p]);
  }
  const groups: Pedido[] = [];
  for (const ps of map.values()) {
    const hasUndelivered = ps.some((p) => !p.entregue);
    const allReady = ps.length > 0 && ps.every((p) => p.pronto);
    const anyUnseen = ps.some(
      (p) => !p.mLivreVisto || (Number(p.prontoEm) > 0 && Number(p.mLivreVistoEm || 0) < Number(p.prontoEm))
    );
    if (hasUndelivered && allReady && anyUnseen) groups.push(...ps);
  }
  return groups;
}

describe('derivações de alertas da fábrica M.Livre', () => {
  test('preserves pending factory count across normal, other-only, ready, delivered and non-M.Livre orders', () => {
    const orders = [
      pedido('pending'),
      pedido('other-only', { itens: [otherItem] }),
      pedido('mixed', { itens: [productionItem, otherItem] }),
      pedido('ready', { pronto: true }),
      pedido('delivered', { entregue: true }),
      pedido('normal', { mLivre: false }),
    ];
    expect(countMLivreFactoryPending(orders)).toBe(legacyPendingCount(orders));
    expect(countMLivreFactoryPending(orders)).toBe(2);
  });

  test('preserves ready/unseen grouping by entry day and legacy inclusion of delivered group members', () => {
    const olderSeenReady = pedido('older-seen', {
      dataEntrada: '2026-12-05', pronto: true, entregue: true,
      mLivreVisto: true, prontoEm: 200, mLivreVistoEm: 200,
    });
    const newerUnseenReady = pedido('newer-unseen', {
      dataEntrada: '2026-12-05', pronto: true, prontoEm: 300, mLivreVisto: false,
    });
    const activeOtherDay = pedido('active-other-day', { dataEntrada: '2026-12-07', pronto: false });
    const unseenOtherDay = pedido('unseen-other-day', {
      dataEntrada: '2026-12-06', pronto: true, prontoEm: 300, mLivreVisto: false,
    });
    const normalUnseen = pedido('normal-unseen', { mLivre: false, pronto: true });
    const orders = [olderSeenReady, newerUnseenReady, activeOtherDay, unseenOtherDay, normalUnseen];
    expect(deriveMLivreReadyUnseenGroups(orders)).toEqual(legacyReadyUnseenGroups(orders));
    expect(deriveMLivreReadyUnseenGroups(orders).map((p) => p.id)).toEqual([
      'older-seen', 'newer-unseen', 'unseen-other-day',
    ]);
  });

  test('preserves timestamp-based unseen checks and does not mutate the input snapshot', () => {
    const staleSeen = pedido('stale-seen', {
      pronto: true, prontoEm: 1000, mLivreVisto: true, mLivreVistoEm: 999,
    });
    const currentSeen = pedido('current-seen', {
      pronto: true, prontoEm: 1000, mLivreVisto: true, mLivreVistoEm: 1000,
    });
    const snapshot = [staleSeen, currentSeen];
    const before = structuredClone(snapshot);
    expect(deriveMLivreReadyUnseenGroups(snapshot)).toEqual(legacyReadyUnseenGroups(snapshot));
    expect(deriveMLivreReadyUnseenGroups(snapshot).map((p) => p.id)).toEqual(['stale-seen', 'current-seen']);
    expect(snapshot).toEqual(before);
  });
});
