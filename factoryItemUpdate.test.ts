import { describe, expect, test } from 'bun:test';
import { buildFactoryItemUpdate } from './src/factoryItemUpdate';
import { buildFactoryItemProgress } from './src/orderProgress';
import { buildFactoryItemWeightMap } from './src/factoryItemWeightMap';
import type { Pedido } from './src/types';

const fixtureOrder = (overrides: Partial<Pedido> = {}): Pedido => ({
  id: 'synthetic-order',
  itens: [{ tipo: 'estribo', pronto: false }],
  estribosProntos: [],
  pronto: false,
  mLivre: false,
  pesoKgPorItem: { f3: 2.5 },
  ...overrides,
} as unknown as Pedido);

const formerAppComposition = (pedido: Pedido, itemIdx: number, pesoKg?: number) => {
  const nextProgress = buildFactoryItemProgress(pedido, itemIdx);
  if (!nextProgress) return null;
  const { estribosProntos, retirarDePronto } = nextProgress;
  const pesoKgPorItem = buildFactoryItemWeightMap(pedido.pesoKgPorItem, pedido.mLivre, itemIdx, pesoKg);
  return { estribosProntos, retirarDePronto, pesoKgPorItem };
};

describe('factory item update composition', () => {
  test('matches the former App composition for pending, ready, and optional-weight cases', () => {
    const cases: Array<[Pedido, number, number | undefined]> = [
      [fixtureOrder(), 0, undefined],
      [fixtureOrder({ pronto: true, estribosProntos: [true] }), 0, 1.75],
      [fixtureOrder({ mLivre: true, pesoKgPorItem: { '2': 3 } }), 0, 0],
      [fixtureOrder({ itens: [{ tipo: 'outro' } as Pedido['itens'][number]] }), 0, 4],
      [fixtureOrder(), 4, 2],
    ];
    for (const [pedido, itemIdx, pesoKg] of cases) {
      expect(buildFactoryItemUpdate(pedido, itemIdx, pesoKg)).toEqual(
        formerAppComposition(pedido, itemIdx, pesoKg),
      );
    }
  });

  test('preserves input order and weight map without mutation', () => {
    const pedido = fixtureOrder({ itens: [{ tipo: 'estribo', pronto: false }, { tipo: 'outro' }] as Pedido['itens'] });
    const originalItems = pedido.itens;
    const originalWeights = pedido.pesoKgPorItem;
    const result = buildFactoryItemUpdate(pedido, 0, 0);
    expect(result).toEqual({ estribosProntos: [true], retirarDePronto: false, pesoKgPorItem: { f3: 2.5, f0: 0 } });
    expect(pedido.itens).toBe(originalItems);
    expect(pedido.pesoKgPorItem).toBe(originalWeights);
    expect(pedido.pesoKgPorItem).toEqual({ f3: 2.5 });
  });
});
