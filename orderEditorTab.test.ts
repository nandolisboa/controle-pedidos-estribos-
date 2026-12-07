import { describe, expect, it } from 'bun:test';
import { getOrderEditorTab } from './src/orderEditorTab';

// Compatibility oracle: the previous inline edit/duplicate handler expression.
function legacyEditorTab(mLivre: boolean): 'mlivre' | 'pedidos' {
  return mLivre ? 'mlivre' : 'pedidos';
}

describe('getOrderEditorTab', () => {
  it('preserves the editor destination for both production modes', () => {
    for (const mLivre of [false, true]) {
      expect(getOrderEditorTab(mLivre)).toBe(legacyEditorTab(mLivre));
    }
  });

  it('routes M.Livre to its tab and regular orders to pedidos', () => {
    expect(getOrderEditorTab(true)).toBe('mlivre');
    expect(getOrderEditorTab(false)).toBe('pedidos');
  });
});
