import { describe, expect, test } from 'bun:test';
import { deriveNormalOrderLists } from './src/normalOrderLists';
import type { Pedido, PedidoItem, StatusFiltro } from './src/types';
import { filtrarPedidos } from './src/utils';

const item = (medida: string, codigo = ''): PedidoItem => ({
  tipo: 'estribo', medida, material: '4,2', qtd: 20, codigo,
});

function pedido(id: string, overrides: Partial<Pedido> = {}): Pedido {
  return {
    id, cliente: `Cliente ${id}`, itens: [item('10x20')], estribosProntos: [false],
    criadoEm: 100, dataEntrada: '2026-12-06', pretensaoEntrega: '', urgente: false,
    mLivre: false, entregaMLivre: '', mLivreVisto: false, pronto: false, entregue: false,
    obs: '',
    ...overrides,
  };
}

// Characterization of the previous App.tsx inline derivation.
function legacyDerive(pedidosOrdenados: Pedido[], busca: string, filtroStatus: StatusFiltro) {
  const normais = filtrarPedidos(
    pedidosOrdenados.filter((p) => !p.mLivre),
    busca,
    filtroStatus,
  );
  return {
    ativosNormais: normais.filter((p) => !p.entregue && !p.pronto),
    prontosNormais: normais.filter((p) => !p.entregue && p.pronto),
    entreguesNormais: normais
      .filter((p) => p.entregue)
      .sort((a, b) => (b.entregueEm || b.criadoEm || 0) - (a.entregueEm || a.criadoEm || 0)),
  };
}

const ids = (orders: Pedido[]) => orders.map((p) => p.id);

describe('derivação pura das listas de pedidos normais', () => {
  test('matches the previous inline behavior for searches and all status filters', () => {
    const source = [
      pedido('active', { urgente: true, cliente: 'Aço Forte', itens: [item('2x4', 'F-4')] }),
      pedido('ready', { pronto: true, cliente: 'Aço Forte', prontoEm: 200, itens: [item('3x5')] }),
      pedido('delivered-old', { entregue: true, pronto: true, criadoEm: 500, entregueEm: 650 }),
      pedido('delivered-fallback', { entregue: true, pronto: true, criadoEm: 700, entregueEm: 0 }),
      pedido('delivered-new', { entregue: true, criadoEm: 50, entregueEm: 800 }),
      pedido('mlivre', { mLivre: true, pronto: true, cliente: 'Aço Forte' }),
    ];
    const combinations: Array<[string, StatusFiltro]> = [
      ['', 'todos'], ['aço', 'todos'], ['f-4', 'todos'], ['2x4', 'urgente'],
      ['', 'urgente'], ['', 'produzindo'], ['', 'pronto'], ['', 'entregue'],
      ['sem resultado', 'todos'],
    ];
    for (const [search, status] of combinations) {
      expect(deriveNormalOrderLists(source, search, status)).toEqual(legacyDerive(source, search, status));
    }
    const all = deriveNormalOrderLists(source, '', 'todos');
    expect(ids(all.ativosNormais)).toEqual(['active']);
    expect(ids(all.prontosNormais)).toEqual(['ready']);
    expect(ids(all.entreguesNormais)).toEqual(['delivered-new', 'delivered-fallback', 'delivered-old']);
    expect(ids(deriveNormalOrderLists(source, '', 'urgente').ativosNormais)).toEqual(['active']);
    expect(ids(deriveNormalOrderLists(source, '', 'produzindo').ativosNormais)).toEqual(['active']);
    expect(ids(deriveNormalOrderLists(source, '', 'pronto').prontosNormais)).toEqual(['ready']);
    expect(ids(deriveNormalOrderLists(source, '', 'entregue').entreguesNormais)).toEqual(['delivered-new', 'delivered-fallback', 'delivered-old']);
  });

  test('does not mutate the input order snapshot or item arrays', () => {
    const source = [
      pedido('delivered-later', { entregue: true, entregueEm: 20, itens: [item('10x20'), item('2x4')] }),
      pedido('delivered-earlier', { entregue: true, entregueEm: 10 }),
    ];
    const before = structuredClone(source);
    deriveNormalOrderLists(source, '', 'todos');
    expect(source).toEqual(before);
    expect(source[0].itens.map((i) => i.medida)).toEqual(['10x20', '2x4']);
  });
});
