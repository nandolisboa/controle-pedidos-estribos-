import { describe, expect, it } from 'bun:test';
import { getMLivreReadyOrderCustomerLabel } from './src/mlivreReadyOrderCustomerLabel';

const previousInline = (numeroPedido: string | undefined, cliente: string) =>
  numeroPedido ? cliente || 'M.LIVRE' : undefined;

describe('getMLivreReadyOrderCustomerLabel', () => {
  it('preserves the synthetic customer subtitle for numbered and unnumbered ready orders', () => {
    const cases: Array<[string | undefined, string]> = [
      ['PV-42', 'Cliente Exemplo'],
      ['PV-42', ''],
      ['PV-42', '   '],
      ['', 'Cliente sem número'],
      [undefined, 'Cliente sem número'],
    ];

    for (const [numeroPedido, cliente] of cases) {
      expect(getMLivreReadyOrderCustomerLabel(numeroPedido, cliente)).toBe(previousInline(numeroPedido, cliente));
    }
  });
});
