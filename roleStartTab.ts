import type { TabKey, UserRole } from './types';

/** Preserve the initial tab chosen for each authorized role. */
export function roleStartTab(role: UserRole): TabKey {
  return role === 'fabrica' ? 'fabrica' : role === 'conferencia' ? 'mlivre' : 'pedidos';
}
