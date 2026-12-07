import { describe, expect, it } from 'bun:test';
import { getFactoryPrintTitle } from './src/factoryPrintTitle';

const previousInline = (mLivre: boolean) =>
  mLivre ? 'Pedidos em Produção · M.Livre' : 'Pedidos em Produção';

describe('getFactoryPrintTitle', () => {
  it('preserves the existing synthetic PDF titles for each factory mode', () => {
    for (const mLivre of [false, true]) {
      expect(getFactoryPrintTitle(mLivre)).toBe(previousInline(mLivre));
    }
  });
});
