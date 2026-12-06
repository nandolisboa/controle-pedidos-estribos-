import type { Pedido } from './types';
import { dataEntradaDoPedido } from './utils';

/** Counts pending M.Livre factory orders that contain at least one production item. */
export function countMLivreFactoryPending(pedidos: readonly Pedido[]): number {
  return pedidos.filter(
    (pedido) =>
      pedido.mLivre &&
      !pedido.entregue &&
      !pedido.pronto &&
      pedido.itens.some((item) => item.tipo !== 'outro')
  ).length;
}

/**
 * Returns all orders in ready-but-unseen M.Livre entry-day groups.
 * Preserves the former App behavior: if one eligible group has unseen work,
 * every order in that group is returned, including delivered group members.
 */
export function deriveMLivreReadyUnseenGroups(pedidos: readonly Pedido[]): Pedido[] {
  const groupsByDay = new Map<string, Pedido[]>();
  for (const pedido of pedidos) {
    if (!pedido.mLivre) continue;
    const day = dataEntradaDoPedido(pedido);
    const group = groupsByDay.get(day);
    if (group) group.push(pedido);
    else groupsByDay.set(day, [pedido]);
  }

  const groups: Pedido[] = [];
  for (const orders of groupsByDay.values()) {
    const hasUndelivered = orders.some((pedido) => !pedido.entregue);
    const allReady = orders.length > 0 && orders.every((pedido) => pedido.pronto);
    const anyUnseen = orders.some(
      (pedido) =>
        !pedido.mLivreVisto ||
        (Number(pedido.prontoEm) > 0 && Number(pedido.mLivreVistoEm || 0) < Number(pedido.prontoEm))
    );
    if (hasUndelivered && allReady && anyUnseen) groups.push(...orders);
  }
  return groups;
}
