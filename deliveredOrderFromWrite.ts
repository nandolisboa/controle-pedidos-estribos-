import type { Pedido, PedidoWritePayload } from './types';

/** Reconstructs the locally cached delivered order after an existing edit succeeds. */
export function buildDeliveredOrderFromWrite(
  payload: PedidoWritePayload,
  pedidoId: string,
): Pedido {
  return {
    ...payload,
    id: pedidoId,
    mLivre: Boolean(payload.mLivre),
    entregaMLivre: payload.entregaMLivre || '',
    mLivreVisto: Boolean(payload.mLivreVisto),
  };
}
