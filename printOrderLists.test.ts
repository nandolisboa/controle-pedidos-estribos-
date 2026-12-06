import { describe, expect, test } from 'bun:test';
import {
  deriveGeneralPrintList,
  deriveMLivrePrintList,
  deriveProductionPrintList,
  buildPdfPreviewData,
} from './src/printOrderLists';
import { agruparProntosPorDia } from './src/utils';
import type { Pedido } from './src/types';

function pedido(id: string, overrides: Partial<Pedido> = {}): Pedido {
  return {
    id,
    cliente: `Cliente ${id}`,
    itens: [{ tipo: 'estribo', medida: '10x20', material: 'CA-60', qtd: 1 }],
    estribosProntos: [],
    criadoEm: 1,
    dataEntrada: '2026-12-01',
    pretensaoEntrega: '',
    urgente: false,
    mLivre: false,
    entregaMLivre: '',
    mLivreVisto: false,
    pronto: false,
    entregue: false,
    obs: '',
    ...overrides,
  };
}

// Characterizes the former inline App expressions, before extraction.
function legacyProductionList(sortedAll: Pedido[]): Pedido[] {
  return sortedAll.filter((p) => !p.mLivre && !p.entregue && !p.pronto);
}
function legacyGeneralList(sortedAll: Pedido[]): Pedido[] {
  const normais = sortedAll.filter((p) => !p.mLivre && !p.entregue);
  return [
    ...normais.filter((p) => !p.pronto),
    ...agruparProntosPorDia(normais.filter((p) => p.pronto)).flatMap(([, pedidosDoDia]) => pedidosDoDia),
  ];
}
function legacyMLivreList(ativos: Pedido[], prontosPorDia: Array<[string, Pedido[]]>): Pedido[] {
  return [...ativos, ...prontosPorDia.flatMap(([, pedidosDoDia]) => pedidosDoDia)];
}

const sortedAll = [
  pedido('normal-pending-1'),
  pedido('mlivre-pending', { mLivre: true }),
  pedido('ready-dec-1-a', { pronto: true, prontoEm: new Date('2026-12-01T12:00:00Z').getTime() }),
  pedido('normal-pending-2'),
  pedido('ready-dec-2', { pronto: true, prontoEm: new Date('2026-12-02T12:00:00Z').getTime() }),
  pedido('normal-delivered', { entregue: true, pronto: true }),
  pedido('mlivre-ready-1', { mLivre: true, pronto: true, prontoEm: new Date('2026-12-03T12:00:00Z').getTime() }),
  pedido('mlivre-ready-2', { mLivre: true, pronto: true, prontoEm: new Date('2026-12-03T13:00:00Z').getTime() }),
  pedido('mlivre-delivered', { mLivre: true, pronto: true, entregue: true }),
];
const mlivreActive = [sortedAll[1]!];
const mlivreReadyByDay: Array<[string, Pedido[]]> = [
  ['2026-12-03', [sortedAll[6]!, sortedAll[7]!]],
];

describe('PDF order-list derivation', () => {
  test('builds the preview payload or returns null for an empty print list', () => {
    const row = pedido('one');
    expect(buildPdfPreviewData([], 'Title', 123)).toBeNull();
    expect(buildPdfPreviewData([row], 'Pedido de Produção', 456)).toEqual({
      pedidos: [row], titulo: 'Pedido de Produção', emittedAt: 456,
    });
    const list = [row];
    const snapshot = [...list];
    buildPdfPreviewData(list, 'Title', 789);
    expect(list).toEqual(snapshot);
  });

  test('preserves the former App filtering and pending-before-ready ordering', () => {
    expect(deriveProductionPrintList(sortedAll)).toEqual(legacyProductionList(sortedAll));
    expect(deriveGeneralPrintList(sortedAll)).toEqual(legacyGeneralList(sortedAll));
    expect(deriveMLivrePrintList(mlivreActive, mlivreReadyByDay)).toEqual(
      legacyMLivreList(mlivreActive, mlivreReadyByDay),
    );
    expect(deriveProductionPrintList(sortedAll).map((p) => p.id)).toEqual([
      'normal-pending-1', 'normal-pending-2',
    ]);
    expect(deriveGeneralPrintList(sortedAll).map((p) => p.id)).toEqual([
      'normal-pending-1', 'normal-pending-2', 'ready-dec-2', 'ready-dec-1-a',
    ]);
    expect(deriveMLivrePrintList(mlivreActive, mlivreReadyByDay).map((p) => p.id)).toEqual([
      'mlivre-pending', 'mlivre-ready-1', 'mlivre-ready-2',
    ]);
  });

  test('returns empty results for empty inputs and does not mutate source snapshots', () => {
    expect(deriveProductionPrintList([])).toEqual([]);
    expect(deriveGeneralPrintList([])).toEqual([]);
    expect(deriveMLivrePrintList([], [])).toEqual([]);
    const snapshot = structuredClone(sortedAll);
    const activeSnapshot = [...mlivreActive];
    const groupsSnapshot = structuredClone(mlivreReadyByDay);
    deriveProductionPrintList(sortedAll);
    deriveGeneralPrintList(sortedAll);
    deriveMLivrePrintList(mlivreActive, mlivreReadyByDay);
    expect(sortedAll).toEqual(snapshot);
    expect(mlivreActive).toEqual(activeSnapshot);
    expect(mlivreReadyByDay).toEqual(groupsSnapshot);
  });
});
