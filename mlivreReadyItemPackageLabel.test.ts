import { describe, expect, it } from 'bun:test';
import { getMLivreReadyItemPackageLabel } from './src/mlivreReadyItemPackageLabel';

type Item = { tipo?: string; caixaNumero?: string | number };
type PackageLookup = (item: Item, includeMLivre: boolean) => string;

const previousInline = (item: Item, itemIndex: number, getPackageType: PackageLookup) =>
  item.tipo !== 'outro'
    ? `${getPackageType(item, true) === 'caixa' ? 'Cx ' : ''}${item.caixaNumero || itemIndex + 1} · `
    : '';

describe('getMLivreReadyItemPackageLabel', () => {
  it('matches the previous package prefix and item-number fallback for synthetic items', () => {
    const cases: Array<{ item: Item; index: number; packageType: string }> = [
      { item: { tipo: 'normal', caixaNumero: 12 }, index: 0, packageType: 'caixa' },
      { item: { tipo: 'normal', caixaNumero: 0 }, index: 2, packageType: 'pacote' },
      { item: { tipo: 'normal', caixaNumero: '' }, index: 1, packageType: 'caixa' },
      { item: { tipo: 'normal' }, index: 4, packageType: 'pacote' },
      { item: { tipo: 'outro', caixaNumero: 8 }, index: 0, packageType: 'caixa' },
      { item: {}, index: 3, packageType: 'pacote' },
    ];

    for (const { item, index, packageType } of cases) {
      const lookups: Array<{ item: Item; includeMLivre: boolean }> = [];
      const getPackageType: PackageLookup = (target, includeMLivre) => {
        lookups.push({ item: target, includeMLivre });
        return packageType;
      };

      expect(getMLivreReadyItemPackageLabel(item, index, getPackageType)).toBe(
        previousInline(item, index, getPackageType)
      );
      expect(lookups.every((lookup) => lookup.item === item && lookup.includeMLivre)).toBe(true);
      expect(lookups).toHaveLength(item.tipo === 'outro' ? 0 : 2);
    }
  });
});
