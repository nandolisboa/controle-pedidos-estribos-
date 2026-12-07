import type { Pedido } from './types';

/** Combines active and fetched delivered orders, preserving the former App behavior. */
export function mergeDeliveredOrders(
  pedidos: Pedido[],
  deliveredPedidos: Pedido[],
): Pedido[] {
  if (!deliveredPedidos.length) return pedidos;
  const seen = new Set(pedidos.map((pedido) => pedido.id));
  return [...pedidos, ...deliveredPedidos.filter((pedido) => !seen.has(pedido.id))];
}
