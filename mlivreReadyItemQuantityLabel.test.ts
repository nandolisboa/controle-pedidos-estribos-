import { describe, expect, it } from 'bun:test';
import { getMLivreReadyItemQuantityLabel } from './src/mlivreReadyItemQuantityLabel';

type Item = { tipo?: string; qtd?: unknown };

const previousInline = (item: Item, getOtherQuantity: (item: Item) => string) =>
  item.tipo === 'outro'
    ? getOtherQuantity(item)
    : `${Number(item.qtd || 0).toLocaleString('pt-BR')} estribos`;

describe('getMLivreReadyItemQuantityLabel', () => {
  it('matches the previous normal-item quantity expression for synthetic values', () => {
    const items: Item[] = [
      { tipo: 'normal', qtd: 1234 },
      { tipo: 'normal', qtd: 0 },
      { tipo: 'normal', qtd: '' },
      { tipo: 'normal' },
      { tipo: 'normal', qtd: 'texto' },
      { tipo: 'Outro', qtd: 12 },
    ];

    for (const item of items) {
      const getOtherQuantity = () => {
        throw new Error('The other-material callback must stay lazy for normal items');
      };
      expect(getMLivreReadyItemQuantityLabel(item, getOtherQuantity)).toBe(
        previousInline(item, getOtherQuantity)
      );
    }
  });

  it('delegates only the other-material quantity label and preserves the item reference', () => {
    const item: Item = { tipo: 'outro', qtd: 999 };
    const calls: Item[] = [];
    const getOtherQuantity = (target: Item) => {
      calls.push(target);
      return '3 barras';
    };

    expect(getMLivreReadyItemQuantityLabel(item, getOtherQuantity)).toBe('3 barras');
    expect(calls).toEqual([item]);
  });
});
