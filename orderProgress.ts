import type { Pedido } from './types';

export interface FactoryItemProgress {
  estribosProntos: boolean[];
  retirarDePronto: boolean;
}

/** Purely derives the next factory-item state without mutating the order. */
export function buildFactoryItemProgress(
  pedido: Pick<Pedido, 'itens' | 'estribosProntos' | 'pronto'>,
  itemIdx: number
): FactoryItemProgress | null {
  const estribos = pedido.itens.filter((item) => item.tipo !== 'outro');
  if (!estribos[itemIdx]) return null;

  const estribosProntos = estribos.map((item, idx) =>
    idx === itemIdx
      ? !Boolean(pedido.estribosProntos?.[idx] ?? item.pronto)
      : Boolean(pedido.estribosProntos?.[idx] ?? item.pronto)
  );

  return {
    estribosProntos,
    retirarDePronto: pedido.pronto && !estribosProntos.every(Boolean),
  };
}
