import { describe, expect, it } from 'bun:test';
import { getMLivreOrderHeading } from './src/mlivreOrderHeading';

describe('getMLivreOrderHeading', () => {
  const previousInline = (numeroPedido: string | undefined, cliente: string) =>
    numeroPedido ? `Pedido ${numeroPedido}` : (cliente || 'M.LIVRE');

  it('preserves the existing title for numbered, client-named, and unnamed orders', () => {
    const cases: Array<[string | undefined, string]> = [
      ['0042', 'Cliente A'],
      [undefined, 'Cliente B'],
      ['', ''],
      [undefined, ''],
    ];

    for (const [numeroPedido, cliente] of cases) {
      expect(getMLivreOrderHeading(numeroPedido, cliente)).toBe(previousInline(numeroPedido, cliente));
    }
  });
});
