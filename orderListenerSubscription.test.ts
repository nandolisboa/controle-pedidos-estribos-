import { describe, expect, test } from 'bun:test';
import type { SnapshotEvents } from './src/firebase';
import type { AvisosConfig } from './src/avisos';
import type { Pedido, UserRole } from './src/types';
import { subscribeToOrderUpdates, type OrderListenerDependencies } from './src/orderListenerSubscription';

const pedido = (id: string): Pedido => ({ id } as Pedido);
const events: SnapshotEvents = { novos: [pedido('new-1')], prontosAgora: [pedido('ready-1')] };

function makeHarness(role: UserRole | null, initialNotices: AvisosConfig = { novos: true, prontos: true, som: false }) {
  let onData: ((pedidos: Pedido[], events: SnapshotEvents, isFirstLoad: boolean) => void) | undefined;
  let onError: ((error: Error) => void) | undefined;
  const subscribedRoles: UserRole[] = [];
  const calls: Array<{ title: string; body: string; id: string }> = [];
  const updates: Pedido[][] = [];
  const reportedErrors: Error[] = [];
  const unsubscribe = () => {};
  let notices = initialNotices;

  const dependencies: OrderListenerDependencies = {
    listenPedidos: (receivedRole, data, error) => {
      subscribedRoles.push(receivedRole);
      onData = data;
      onError = error;
      return unsubscribe;
    },
    setPedidos: (pedidos) => updates.push(pedidos),
    getAvisos: () => notices,
    pushNotice: (title, body, id) => calls.push({ title, body, id }),
    summarizeNotice: (value) => `summary:${value.id}`,
    reportError: (error) => reportedErrors.push(error),
  };

  return {
    cleanup: subscribeToOrderUpdates(role, dependencies),
    subscribedRoles,
    calls,
    updates,
    reportedErrors,
    unsubscribe,
    emit(pedidos: Pedido[], isFirstLoad: boolean) { onData?.(pedidos, events, isFirstLoad); },
    fail(error: Error) { onError?.(error); },
    setNotices(value: AvisosConfig) { notices = value; },
  };
}

describe('subscribeToOrderUpdates', () => {
  test('does not subscribe until an eligible role is present', () => {
    for (const role of [null, 'patrao'] as const) {
      const harness = makeHarness(role);
      expect(harness.cleanup).toBeUndefined();
      expect(harness.subscribedRoles).toEqual([]);
    }
  });

  test('subscribes for an operational role, updates the list on first load, and returns listener cleanup', () => {
    const harness = makeHarness('conferencia');
    const first = [pedido('initial')];
    expect(harness.subscribedRoles).toEqual(['conferencia']);
    expect(harness.cleanup).toBe(harness.unsubscribe);
    harness.emit(first, true);
    expect(harness.updates).toEqual([first]);
    expect(harness.calls).toEqual([]);
    harness.cleanup?.();
  });

  test('routes only factory new-order notices, reads current preferences, and forwards listener errors', () => {
    const harness = makeHarness('fabrica', { novos: false, prontos: true, som: false });
    harness.emit([pedido('snapshot-1')], false);
    expect(harness.calls).toEqual([]);
    harness.setNotices({ novos: true, prontos: false, som: false });
    harness.emit([pedido('snapshot-2')], false);
    expect(harness.calls).toEqual([
      { title: 'Novo pedido para a fábrica', body: 'summary:new-1', id: 'new-1' },
    ]);
    const error = new Error('synthetic listener failure');
    harness.fail(error);
    expect(harness.reportedErrors).toEqual([error]);
    expect(harness.updates).toHaveLength(2);
  });

  test('routes only ready-order notices for launch role and none for conference role', () => {
    const launch = makeHarness('lancamento');
    launch.emit([], false);
    expect(launch.calls).toEqual([
      { title: 'Pedido pronto', body: 'summary:ready-1', id: 'ready-1' },
    ]);

    const conference = makeHarness('conferencia');
    conference.emit([], false);
    expect(conference.calls).toEqual([]);
  });
});
