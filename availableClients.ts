import type { Pedido } from './types';

/** Derives the sorted, de-duplicated customer names used by the order form. */
export function deriveAvailableClients(
  cachedClientes: readonly string[],
  pedidos: readonly Pick<Pedido, 'cliente'>[],
): string[] {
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
