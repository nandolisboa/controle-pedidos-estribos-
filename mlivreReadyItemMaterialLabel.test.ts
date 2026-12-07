import { describe, expect, it } from 'bun:test';
import { getMLivreReadyItemMaterialLabel } from './src/mlivreReadyItemMaterialLabel';

type Item = {
  tipo?: string;
  codigo?: string;
  bitola?: string;
  material?: string;
};
type Info = { codigo?: unknown; bitola?: unknown } | null | undefined;

const previousInline = (item: Item, getItemInfo: () => Info) =>
  item.tipo === 'outro'
    ? (getItemInfo() ? `${getItemInfo()?.codigo} · ${getItemInfo()?.bitola}` : item.codigo ? `${item.codigo} · ${item.bitola || ''}` : item.material || '—')
    : `${item.material || '—'} mm`;

describe('getMLivreReadyItemMaterialLabel', () => {
  it('preserves the existing other-material details and fallback precedence', () => {
    const cases: Array<{ item: Item; info: Info }> = [
      { item: { tipo: 'outro', codigo: 'OUT-7', bitola: '2.4', material: 'Tela' }, info: { codigo: 'TEL-9', bitola: '3.0' } },
      { item: { tipo: 'outro', codigo: 'OUT-7', bitola: '2.4', material: 'Tela' }, info: null },
      { item: { tipo: 'outro', codigo: 'OUT-7', material: 'Tela' }, info: undefined },
      { item: { tipo: 'outro', material: 'Tela' }, info: null },
      { item: { tipo: 'outro', material: '' }, info: null },
      { item: { tipo: 'normal', material: 'CA-60' }, info: { codigo: 'ignored', bitola: 'ignored' } },
      { item: { tipo: 'normal', material: '' }, info: undefined },
      { item: {}, info: undefined },
    ];

    for (const { item, info } of cases) {
      const getItemInfo = () => info;
      expect(getMLivreReadyItemMaterialLabel(item, getItemInfo)).toBe(previousInline(item, getItemInfo));
    }
  });

  it('preserves the original number of detail lookups for an item with detail data', () => {
    const item: Item = { tipo: 'outro' };
    let calls = 0;
    const getItemInfo = () => {
      calls += 1;
      return { codigo: 'X', bitola: 'Y' };
    };

    expect(getMLivreReadyItemMaterialLabel(item, getItemInfo)).toBe('X · Y');
    expect(calls).toBe(3);
  });
});
