import { describe, expect, test } from 'bun:test';
import { buildPedidoWritePayload } from './src/orderPayload';
import type { Pedido, PedidoItem } from './src/types';
import type { DraftOrderPayload } from './src/components/OrderForm';

const estribo = (overrides: Partial<PedidoItem> = {}): PedidoItem => ({
  tipo: 'estribo', medida: '10x20', material: '4.2', qtd: 500, ...overrides,
});
const pedido = (overrides: Partial<Pedido> = {}): Pedido => ({
  id: 'pedido-ficticio', cliente: 'Cliente Exemplo', itens: [estribo()], estribosProntos: [false],
  criadoEm: 100, dataEntrada: '2026-12-01', pretensaoEntrega: '', urgente: false,
  mLivre: false, entregaMLivre: '', mLivreVisto: false, pronto: false, entregue: false,
  temEstribo: true, obs: '', ...overrides,
});
const draft = (overrides: Partial<DraftOrderPayload> = {}): DraftOrderPayload => ({
  editingId: null, mLivre: false, cliente: 'Cliente Exemplo', dataEntrada: '2026-12-06',
  pretensaoEntrega: '2026-12-08', entregaMLivreHora: '', urgente: true,
  itens: [estribo()], obs: 'Observação fictícia', ...overrides,
});

describe('construção pura do payload de pedido (somente dados fictícios)', () => {
  test('novo pedido normal recebe metadados e não altera os itens recebidos', () => {
    const item = estribo({ pronto: true });
    const entrada = draft({ itens: [item] });
    const result = buildPedidoWritePayload(entrada, null, 'teste@example.invalid', 500);

    expect(result).toMatchObject({
      cliente: 'Cliente Exemplo', numeroPedido: '', kg: 0, pesoKgPorItem: {},
      criadoEm: 500, criadoPor: 'teste@example.invalid', atualizadoEm: 500,
      atualizadoPor: 'teste@example.invalid', dataEntrada: '2026-12-06',
      pretensaoEntrega: '2026-12-08', urgente: true, obs: 'Observação fictícia',
      pronto: false, estribosProntos: [false], temEstribo: true, prontoEm: null,
      entregue: false, entregueEm: null,
    });
    expect(result.itens).toEqual([estribo({ pronto: false })]);
    expect(item.pronto).toBe(true);
  });

  test('edição inalterada preserva status, pesos, número e criação', () => {
    const anterior = pedido({
      numeroPedido: 'PV-42', kg: 12.5, criadoEm: 123, criadoPor: 'autor@example.invalid',
      pronto: true, prontoEm: 456, entregue: true, entregueEm: 789,
      estribosProntos: [true], pesoKgPorItem: { f0: 12.5 },
    });
    const result = buildPedidoWritePayload(draft({ urgente: false }), anterior, 'editor@example.invalid', 999);

    expect(result).toMatchObject({
      numeroPedido: 'PV-42', kg: 12.5, criadoEm: 123, criadoPor: 'autor@example.invalid',
      atualizadoEm: 999, atualizadoPor: 'editor@example.invalid', pronto: true,
      prontoEm: 456, entregue: true, entregueEm: 789, estribosProntos: [true],
      pesoKgPorItem: { f0: 12.5 },
    });
  });

  test('mudança em estribo reinicia sua conclusão e descarta pesos antigos', () => {
    const anterior = pedido({ pronto: true, prontoEm: 456, estribosProntos: [true], pesoKgPorItem: { f0: 12.5 } });
    const result = buildPedidoWritePayload(draft({ itens: [estribo({ qtd: 600, pronto: true })] }), anterior, '', 999);

    expect(result).toMatchObject({ pronto: false, prontoEm: null, estribosProntos: [false], pesoKgPorItem: {} });
    expect(result.itens[0].qtd).toBe(600);
  });

  test('edição M.Livre mantém pesos e visto quando os estribos não mudaram', () => {
    const anterior = pedido({
      mLivre: true, cliente: 'M.LIVRE', mLivreVisto: true, pronto: true,
      estribosProntos: [true], pesoKgPorItem: { '0': 31.2 },
    });
    const result = buildPedidoWritePayload(
      draft({ mLivre: true, cliente: 'ignorado', entregaMLivreHora: '15:30', urgente: true }),
      anterior, 'teste@example.invalid', 900,
    );

    expect(result).toMatchObject({
      cliente: 'M.LIVRE', mLivre: true, entregaMLivre: '15:30', mLivreVisto: true,
      urgente: false, pretensaoEntrega: '', pesoKgPorItem: { '0': 31.2 }, pronto: true,
    });
  });

  test('pedido somente com outros materiais fica pronto e mantém prontoEm existente', () => {
    const material: PedidoItem = { tipo: 'outro', medida: '', material: 'Barra', qtd: 2 };
    const anterior = pedido({ itens: [material], pronto: true, prontoEm: 321, temEstribo: false });
    const result = buildPedidoWritePayload(draft({ itens: [material] }), anterior, '', 900);

    expect(result).toMatchObject({ pronto: true, temEstribo: false, prontoEm: 321, estribosProntos: [] });
  });
});
