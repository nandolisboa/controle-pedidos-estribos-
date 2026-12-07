import { describe, expect, test } from 'bun:test';
import { deriveMLivreOrderLists } from './src/mlivreLists';
import type { Pedido, PedidoItem } from './src/types';
import { dataEntradaDoPedido, dataPedidoPronto, normalizarBusca, ordenarPedidosMLivre } from './src/utils';

const item = (medida: string, material = '4,2'): PedidoItem => ({
  tipo: 'estribo', medida, material, qtd: 50,
});

function pedido(id: string, overrides: Partial<Pedido> = {}): Pedido {
  return {
    id,
    cliente: 'M.LIVRE',
    itens: [item('10x20')],
    estribosProntos: [false],
    criadoEm: 1,
    dataEntrada: '2026-12-05',
    pretensaoEntrega: '',
    urgente: false,
    mLivre: true,
    entregaMLivre: '',
    mLivreVisto: false,
    pronto: false,
    entregue: false,
    obs: '',
    ...overrides,
  };
}

// Characterization of the original inline App.tsx filtering and partitioning.
function legacyDerive(pedidosOrdenados: Pedido[], busca: string, filtroData: string) {
  const termo = normalizarBusca(busca);
  const ml = pedidosOrdenados.filter((p) => {
    if (!p.mLivre) return false;
    if (filtroData && (p.pronto && !p.entregue ? dataPedidoPronto(p) : dataEntradaDoPedido(p)) !== filtroData) return false;
    if (termo) {
      const matchObs = normalizarBusca(p.obs).includes(termo);
      const matchHora = normalizarBusca(p.entregaMLivre).includes(termo);
      const matchItem = p.itens.some(
        (i) => normalizarBusca(i.medida).includes(termo) || normalizarBusca(i.material).includes(termo)
      );
      if (!matchObs && !matchHora && !matchItem) return false;
    }
    return true;
  });
  return {
    ativosMLivre: ordenarPedidosMLivre(ml.filter((p) => !p.entregue && !p.pronto)),
    prontosMLivre: ordenarPedidosMLivre(ml.filter((p) => !p.entregue && p.pronto)),
  };
}

describe('derivação pura das listas de M.Livre', () => {
  test('preserves the prior inline behavior for mixed states, search fields, and date rules', () => {
    const prontoHoje = pedido('ready-today', {
      pronto: true,
      prontoEm: new Date(2026, 11, 6, 12).getTime(),
      itens: [item('2x4')],
      obs: 'Separar no galpão',
    });
    const prontoOntem = pedido('ready-yesterday', {
      pronto: true,
      prontoEm: new Date(2026, 11, 5, 12).getTime(),
      itens: [item('1x2')],
      entregaMLivre: 'Janela da tarde',
    });
    const ativo = pedido('active', {
      itens: [item('3x5', 'Arame liso')],
      entregaMLivre: 'Manhã',
    });
    const entregue = pedido('delivered', {
      pronto: true,
      entregue: true,
      prontoEm: new Date(2026, 11, 6, 12).getTime(),
      itens: [item('1x1')],
    });
    const normal = pedido('normal', { mLivre: false });
    const ordered = [normal, prontoHoje, ativo, prontoOntem, entregue];

    for (const [busca, data] of [
      ['', ''],
      ['  SEPARAR ', '2026-12-06'],
      ['tarde', '2026-12-05'],
      ['lÍso', ''],
      ['2x4', '2026-12-06'],
      ['sem correspondência', ''],
    ]) {
      expect(deriveMLivreOrderLists(ordered, busca, data)).toEqual(legacyDerive(ordered, busca, data));
    }
    expect(deriveMLivreOrderLists(ordered, '', '').ativosMLivre.map((p) => p.id)).toEqual(['active']);
    expect(deriveMLivreOrderLists(ordered, '', '').prontosMLivre.map((p) => p.id)).toEqual(['ready-yesterday', 'ready-today']);
    expect(deriveMLivreOrderLists(ordered, '', '2026-12-06').prontosMLivre.map((p) => p.id)).toEqual(['ready-today']);
    expect(deriveMLivreOrderLists(ordered, '', '2026-12-05').prontosMLivre.map((p) => p.id)).toEqual(['ready-yesterday']);
  });

  test('does not mutate the caller snapshot or item ordering', () => {
    const first = pedido('first', { itens: [item('10x20'), item('2x4')] });
    const second = pedido('second', { pronto: true, itens: [item('5x5')] });
    const snapshot = [first, second];
    const before = structuredClone(snapshot);
    deriveMLivreOrderLists(snapshot, '', '');
    expect(snapshot).toEqual(before);
    expect(snapshot[0].itens.map((i) => i.medida)).toEqual(['10x20', '2x4']);
  });
});
