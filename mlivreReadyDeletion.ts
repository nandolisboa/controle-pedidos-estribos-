import type { Pedido } from './types';
import { dataPedidoPronto } from './utils';

function getMLivreReadyOrdersForDay(
  pedidos: readonly Pedido[],
  diaPronto: string,
): readonly Pedido[] {
  if (!diaPronto) return [];
  return pedidos.filter(
    (pedido) =>
      pedido.mLivre &&
      pedido.pronto &&
      !pedido.entregue &&
      dataPedidoPronto(pedido) === diaPronto,
  );
}

/** Returns eligible M.Livre ready-order IDs for the selected ready day. */
export function deriveMLivreReadyDeletionIds(
  pedidos: readonly Pedido[],
  diaPronto: string,
): string[] {
  return getMLivreReadyOrdersForDay(pedidos, diaPronto).map((pedido) => pedido.id);
}

/** Counts the eligible orders shown in the ready-group deletion confirmation. */
export function countMLivreReadyOrdersForDay(
  pedidos: readonly Pedido[],
  diaPronto: string,
): number {
  return getMLivreReadyOrdersForDay(pedidos, diaPronto).length;
}
