import type { Pedido } from './types';
import { buildFactoryItemProgress } from './orderProgress';
import { buildFactoryItemWeightMap } from './factoryItemWeightMap';

export interface FactoryItemUpdate {
  estribosProntos: boolean[];
  retirarDePronto: boolean;
  pesoKgPorItem: Record<string, number> | undefined;
}

/** Purely combines the App's existing progress and optional-weight calculations. */
export function buildFactoryItemUpdate(
  pedido: Pick<Pedido, 'itens' | 'estribosProntos' | 'pronto' | 'mLivre' | 'pesoKgPorItem'>,
  itemIdx: number,
  pesoKg?: number,
): FactoryItemUpdate | null {
  const progress = buildFactoryItemProgress(pedido, itemIdx);
  if (!progress) return null;

  return {
    ...progress,
    pesoKgPorItem: buildFactoryItemWeightMap(pedido.pesoKgPorItem, pedido.mLivre, itemIdx, pesoKg),
  };
}
