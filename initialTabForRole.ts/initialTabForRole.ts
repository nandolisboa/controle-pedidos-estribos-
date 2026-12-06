import type { TabKey, UserRole } from './types';

/** Preserve the starting workspace selected for each signed-in role. */
export function initialTabForRole(role: UserRole): TabKey {
  return role === 'fabrica' ? 'fabrica' : role === 'conferencia' ? 'mlivre' : 'pedidos';
}
