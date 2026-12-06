import { describe, expect, test } from 'bun:test';
import { canConfirmOrderReady } from './src/orderReadiness';
import type { Pedido } from './src/types';

function pedido(overrides: Partial<Pedido> = {}): Pedido {
  return {
    id: 'p1', cliente: 'Cliente',
    itens: [
      { tipo: 'estribo', medida: '10x20', material: 'CA-60', qtd: 1 },
      { tipo: 'outro', medida: '—', material: 'Tela Q138', qtd: 1 },
    ],
    estribosProntos: [true], criadoEm: 1, dataEntrada: '2026-12-01', pretensaoEntrega: '',
    urgente: false, mLivre: false, entregaMLivre: '', mLivreVisto: false, pronto: false,
    entregue: false, obs: '', ...overrides,
  };
}

// Characterizes the original inline handler guard from App.
function legacyGuard(p: Pedido | null | undefined): boolean {
  if (!p || p.pronto) return false;
  const estribos = p.itens.filter((i) => i.tipo !== 'outro');
  const marcados = p.estribosProntos || estribos.map((i) => i.pronto === true);
  if (!estribos.length || marcados.length !== estribos.length || !marcados.every(Boolean)) return false;
  return true;
}

describe('order readiness guard', () => {
  test('matches the legacy guard for missing, ready, empty and fully complete orders', () => {
    const cases = [
      null,
      pedido({ pronto: true }),
      pedido({ itens: [], estribosProntos: [] }),
      pedido({ estribosProntos: [true] }),
      pedido({ estribosProntos: [false] }),
      pedido({ estribosProntos: [true, true] }),
      pedido({ estribosProntos: [] }),
      pedido({ estribosProntos: undefined, itens: [
        { tipo: 'estribo', medida: '10x20', material: 'CA-60', qtd: 1, pronto: true },
        { tipo: 'outro', medida: '—', material: 'Tela', qtd: 1, pronto: false },
      ] }),
      pedido({ estribosProntos: undefined, itens: [
        { tipo: 'estribo', medida: '10x20', material: 'CA-60', qtd: 1, pronto: false },
      ] }),
    ] as const;
    for (const item of cases) expect(canConfirmOrderReady(item)).toBe(legacyGuard(item));
    expect(canConfirmOrderReady(null)).toBe(false);
    expect(canConfirmOrderReady(pedido())).toBe(true);
    expect(canConfirmOrderReady(pedido({ pronto: true }))).toBe(false);
  });
});
