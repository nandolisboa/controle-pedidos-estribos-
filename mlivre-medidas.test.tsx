// @ts-ignore Bun's test module is supplied by the CI runtime, not the app dependency graph.
import { describe, expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { upsertMLivreDraftItem, deleteMLivreDraftItem } from './src/mlivreDraftItems';
import { OrderFormFooter } from './src/components/OrderFormFooter';
import { buildPedidoWritePayload } from './src/orderPayload';
import type { PedidoItem } from './src/types';

const item = (medida: string, caixaNumero: number): PedidoItem => ({
  tipo: 'estribo', medida, material: '4.2', qtd: 20,
  embalagem: 'caixa', unidadeLancamento: 'caixa', caixaNumero, pronto: false,
});

describe('caixas M.Livre com medidas independentes', () => {
  test('adiciona caixas com medidas diferentes mantendo bitola 4,2 mm e ordem', () => {
    let items: PedidoItem[] = [];
    items = upsertMLivreDraftItem(items, null, { medida: '15x30', material: '4.2', qtd: 20, embalagem: 'caixa' });
    items = upsertMLivreDraftItem(items, null, { medida: '20x40', material: '4.2', qtd: 12, embalagem: 'caixa' });
    expect(items.map(({ medida, material, caixaNumero }) => [medida, material, caixaNumero])).toEqual([
      ['15x30', '4.2', 1], ['20x40', '4.2', 2],
    ]);
  });

  test('edita somente a caixa selecionada, sem alterar as demais', () => {
    const items = upsertMLivreDraftItem(
      [item('15x30', 1), item('20x40', 2)], 1,
      { medida: '25x50', material: '4.2', qtd: 8, embalagem: 'caixa' },
    );
    expect(items.map(({ medida, qtd, caixaNumero }) => [medida, qtd, caixaNumero])).toEqual([
      ['15x30', 20, 1], ['25x50', 8, 2],
    ]);
  });

  test('ao excluir uma caixa, renumera as restantes sem reordená-las', () => {
    const items = deleteMLivreDraftItem([item('15x30', 1), item('20x40', 2), item('25x50', 3)], 1);
    expect(items.map(({ medida, caixaNumero }) => [medida, caixaNumero])).toEqual([
      ['15x30', 1], ['25x50', 2],
    ]);
  });

  test('grava observação e mantém os pesos associados ao índice de cada caixa', () => {
    const pending = {
      editingId: null, regiao: '',
      mLivre: true, cliente: 'M.LIVRE', dataEntrada: '2026-12-14', pretensaoEntrega: '',
      entregaMLivreHora: '16:00', urgente: false, obs: 'Separar por medida',
      itens: [item('15x30', 1), item('20x40', 2)],
    };
    const prior = {
      id: 'fixture', cliente: 'M.LIVRE', itens: pending.itens, estribosProntos: [false, false],
      criadoEm: 1, dataEntrada: '2026-12-14', pretensaoEntrega: '', urgente: false,
      mLivre: true, entregaMLivre: '16:00', mLivreVisto: false,
      pesoKgPorItem: { '0': 32.5, '1': 27.25 },
    } as any;
    const payload = buildPedidoWritePayload(pending, prior, 'fixture@example.test', 2);
    expect(payload.obs).toBe('Separar por medida');
    expect(payload.pesoKgPorItem).toEqual({ '0': 32.5, '1': 27.25 });
    expect(payload.itens.map(({ medida }) => medida)).toEqual(['15x30', '20x40']);
  });

  test('a observação do formulário M.Livre é identificável no campo', () => {
    const markup = renderToStaticMarkup(<OrderFormFooter
      editingPedido={null} mLivre onCancelEdit={() => {}} handleSubmitOrder={() => {}}
      approvalMode={false} formError="" obs="" setObs={() => {}}
    />);
    expect(markup).toContain('Observação do pedido M.Livre');
    expect(markup).toContain('Observação do pedido M.Livre (opcional)');
  });
});
