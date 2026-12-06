import type { Pedido } from './types';
import { agruparProntosPorDia } from './utils';

/** Keeps the exact source-order filtering used by the production PDF action. */
export function deriveProductionPrintList(sortedAll: readonly Pedido[]): Pedido[] {
  return sortedAll.filter((pedido) => !pedido.mLivre && !pedido.entregue && !pedido.pronto);
}

/**
 * Builds the active-order PDF list: pending orders first, then ready orders
 * grouped by ready date, using the same grouping/ordering as the former App logic.
 */
export function deriveGeneralPrintList(sortedAll: readonly Pedido[]): Pedido[] {
  const normais = sortedAll.filter((pedido) => !pedido.mLivre && !pedido.entregue);
  const prontos = normais.filter((pedido) => pedido.pronto);
  return [
    ...normais.filter((pedido) => !pedido.pronto),
    ...agruparProntosPorDia(prontos).flatMap(([, pedidosDoDia]) => pedidosDoDia),
  ];
}

/** Keeps the active M.Livre list before ready groups, without re-sorting either input. */
export function deriveMLivrePrintList(
  ativosMLivre: readonly Pedido[],
  prontosMLivrePorDia: ReadonlyArray<readonly [string, Pedido[]]>,
): Pedido[] {
  return [
    ...ativosMLivre,
    ...prontosMLivrePorDia.flatMap(([, pedidosDoDia]) => pedidosDoDia),
  ];
}
