import { describe, expect, it } from 'bun:test';
import { shouldRenderOrderForm } from './src/shouldRenderOrderForm';
import type { TabKey, UserRole } from './src/types';

// Compatibility oracle: the render's previous inline visibility condition.
function legacyShouldRenderOrderForm(role: UserRole | null, tab: TabKey): boolean {
  return (role === 'lancamento' || role === 'conferencia') && (tab === 'pedidos' || tab === 'mlivre');
}

describe('shouldRenderOrderForm', () => {
  it('preserves the old render decision for every role and tab', () => {
    const roles: Array<UserRole | null> = ['lancamento', 'fabrica', 'conferencia', 'patrao', null];
    const tabs: TabKey[] = ['pedidos', 'fabrica', 'mlivre', 'fabrica-mlivre', 'approvals'];

    for (const role of roles) {
      for (const tab of tabs) {
        expect(shouldRenderOrderForm(role, tab)).toBe(legacyShouldRenderOrderForm(role, tab));
      }
    }
  });

  it('renders only for lançamento/conferência on pedidos/M.Livre', () => {
    expect(shouldRenderOrderForm('lancamento', 'pedidos')).toBe(true);
    expect(shouldRenderOrderForm('lancamento', 'mlivre')).toBe(true);
    expect(shouldRenderOrderForm('conferencia', 'pedidos')).toBe(true);
    expect(shouldRenderOrderForm('conferencia', 'mlivre')).toBe(true);
    expect(shouldRenderOrderForm('fabrica', 'pedidos')).toBe(false);
    expect(shouldRenderOrderForm('patrao', 'mlivre')).toBe(false);
    expect(shouldRenderOrderForm(null, 'pedidos')).toBe(false);
  });
});
