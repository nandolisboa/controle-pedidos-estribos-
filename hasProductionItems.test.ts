import { describe, expect, test } from 'bun:test';
import { hasProductionItems } from './src/hasProductionItems';

type Item = { tipo: string; qtd?: number };

// The former App expression was `items.some((item) => item.tipo !== 'outro')`.
function legacyHasProductionItems(items: readonly Item[]): boolean {
  return items.some((item) => item.tipo !== 'outro');
}

describe('production-item classification', () => {
  test('matches the legacy predicate for synthetic item lists', () => {
    const cases: Item[][] = [
      [],
      [{ tipo: 'outro', qtd: 2 }],
      [{ tipo: 'outro' }, { tipo: 'outro', qtd: 5 }],
      [{ tipo: 'estribo', qtd: 1 }],
      [{ tipo: 'outro' }, { tipo: 'barra', qtd: 4 }],
      [{ tipo: 'tela', qtd: 3 }, { tipo: 'outro' }],
    ];

    for (const items of cases) {
      expect(hasProductionItems(items)).toBe(legacyHasProductionItems(items));
    }
    expect(hasProductionItems([])).toBe(false);
    expect(hasProductionItems([{ tipo: 'outro' }])).toBe(false);
    expect(hasProductionItems([{ tipo: 'estribo' }])).toBe(true);
  });
});
