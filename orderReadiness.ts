import type { Pedido } from './types';

/** Mirrors the former App guard before marking a pedido ready. */
export function canConfirmOrderReady(pedido: Pedido | null | undefined): boolean {
  if (!pedido || pedido.pronto) return false;
  const estribos = pedido.itens.filter((item) => item.tipo !== 'outro');
  const marcados = pedido.estribosProntos || estribos.map((item) => item.pronto === true);
  return estribos.length > 0 && marcados.length === estribos.length && marcados.every(Boolean);
}
