import type { TabKey } from './types';

/** Preserve the editor destination chosen for an order's production mode. */
export function getOrderEditorTab(mLivre: boolean): TabKey {
  return mLivre ? 'mlivre' : 'pedidos';
}
