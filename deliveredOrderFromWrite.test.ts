import { describe, expect, test } from 'bun:test';
import type { PedidoWritePayload } from './src/types';
import { buildDeliveredOrderFromWrite } from './src/deliveredOrderFromWrite';

const formerAppReconstruction = (payload: PedidoWritePayload, pedidoId: string) => ({
  ...payload,
  id: pedidoId,
  mLivre: Boolean(payload.mLivre),
  entregaMLivre: payload.entregaMLivre || '',
  mLivreVisto: Boolean(payload.mLivreVisto),
});

const payloadFixture = (overrides: Partial<PedidoWritePayload> = {}): PedidoWritePayload => ({
  cliente: 'Cliente fictício',
  itens: [{ tipo: 'estribo', medida: '15x20', material: 'BWG 10', qtd: 12 }],
  estribosProntos: [false],
  criadoEm: 100,
  dataEntrada: '2026-12-06',
  pretensaoEntrega: '2026-12-10',
  urgente: false,
  pronto: false,
  entregue: true,
  entregueEm: 200,
  obs: 'observação sintética',
  mLivre: false,
  entregaMLivre: '',
  mLivreVisto: false,
  ...overrides,
});

describe('delivered order reconstruction after editing', () => {
  test('preserves payload fields and adds the ID while matching the former App shape', () => {
    const payload = payloadFixture({
      mLivre: true,
      entregaMLivre: '14:30',
      mLivreVisto: true,
      pesoKgPorItem: { '0': 8.5 },
    });
    const before = structuredClone(payload);

    expect(buildDeliveredOrderFromWrite(payload, 'synthetic-id'))
      .toEqual(formerAppReconstruction(payload, 'synthetic-id'));
    expect(buildDeliveredOrderFromWrite(payload, 'synthetic-id')).toMatchObject({
      id: 'synthetic-id',
      cliente: 'Cliente fictício',
      mLivre: true,
      entregaMLivre: '14:30',
      mLivreVisto: true,
      entregue: true,
      entregueEm: 200,
      pesoKgPorItem: { '0': 8.5 },
    });
    expect(payload).toEqual(before);
  });

  test('retains the former falsey-value fallbacks for optional M.Livre fields', () => {
    const payload = payloadFixture({
      mLivre: undefined,
      entregaMLivre: undefined,
      mLivreVisto: undefined,
    });
    expect(buildDeliveredOrderFromWrite(payload, 'synthetic-id'))
      .toEqual(formerAppReconstruction(payload, 'synthetic-id'));
    expect(buildDeliveredOrderFromWrite(payload, 'synthetic-id')).toMatchObject({
      id: 'synthetic-id',
      mLivre: false,
      entregaMLivre: '',
      mLivreVisto: false,
    });
  });
});
