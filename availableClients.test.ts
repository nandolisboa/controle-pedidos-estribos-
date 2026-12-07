import { describe, expect, test } from 'bun:test';
import { deriveAvailableClients } from './src/availableClients';
import type { Pedido } from './src/types';

const order = (cliente: string): Pick<Pedido, 'cliente'> => ({ cliente });

// Characterization of the previous clientesDisponiveis useMemo in App.tsx.
function legacyDerive(cachedClientes: string[], pedidos: Array<Pick<Pedido, 'cliente'>>): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const nome of [...cachedClientes, ...pedidos.map((p) => p.cliente)]) {
    const clean = String(nome || '').trim();
    if (!clean || clean === 'M.LIVRE') continue;
    const key = clean.toLocaleLowerCase('pt-BR');
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
    }
  }
  return out.sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

describe('available customer name derivation', () => {
  test('matches the previous inline behavior for trimming, exclusion, case-insensitive deduplication and pt-BR sorting', () => {
    const cached = ['  Zeta ', 'aço forte', 'CLIENTE', '', 'M.LIVRE'];
    const pedidos = [
      order('AÇO FORTE'),
      order('  Beta '),
      order('Cliente'),
      order('M.Livre'),
      order('M.LIVRE'),
      order('Ágata'),
    ];
    expect(deriveAvailableClients(cached, pedidos)).toEqual(legacyDerive(cached, pedidos));
    expect(deriveAvailableClients(cached, pedidos)).toEqual([
      'aço forte', 'Ágata', 'Beta', 'CLIENTE', 'M.Livre', 'Zeta',
    ]);
  });

  test('handles an empty source and does not mutate cached names or order snapshots', () => {
    expect(deriveAvailableClients([], [])).toEqual([]);
    const cached = [' Cliente ', 'Outro'];
    const pedidos = [order('Cliente'), order('Terceiro')];
    const cachedBefore = [...cached];
    const pedidosBefore = structuredClone(pedidos);
    deriveAvailableClients(cached, pedidos);
    expect(cached).toEqual(cachedBefore);
    expect(pedidos).toEqual(pedidosBefore);
  });
});
