import type { TabKey, UserRole } from './types';

/** Preserve the order-form visibility rule used by the App render. */
export function shouldRenderOrderForm(role: UserRole | null, tab: TabKey): boolean {
  return (role === 'lancamento' || role === 'conferencia') && (tab === 'pedidos' || tab === 'mlivre');
}
