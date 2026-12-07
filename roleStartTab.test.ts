import { describe, expect, it } from 'bun:test';
import { roleStartTab } from './src/roleStartTab';

type Role = 'lancamento' | 'fabrica' | 'conferencia' | 'patrao';

// Compatibility oracle: the auth listener's previous inline role ternary.
function legacyStartTab(role: Role): string {
  return role === 'fabrica' ? 'fabrica' : role === 'conferencia' ? 'mlivre' : 'pedidos';
}

describe('roleStartTab', () => {
  it('preserves the auth listener initial tab for every authorized role', () => {
    const roles: Role[] = ['lancamento', 'fabrica', 'conferencia', 'patrao'];
    for (const role of roles) expect(roleStartTab(role)).toBe(legacyStartTab(role));
    expect(roles.map(roleStartTab)).toEqual(['pedidos', 'fabrica', 'mlivre', 'pedidos']);
  });
});
