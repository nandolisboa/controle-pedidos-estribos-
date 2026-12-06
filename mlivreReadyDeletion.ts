import type { Pedido } from './types';
import { dataPedidoPronto } from './utils';

/** Returns eligible M.Livre ready-order IDs for the selected ready day. */
export function deriveMLivreReadyDeletionIds(
  pedidos: readonly Pedido[],
  diaPronto: string,
): string[] {
  if (!diaPronto) return [];
  return pedidos
    .filter(
      (pedido) =>
        pedido.mLivre &&
        pedido.pronto &&
        !pedido.entregue &&
        dataPedidoPronto(pedido) === diaPronto,
    )
    .map((pedido) => pedido.id);
}
