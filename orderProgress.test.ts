import { describe, expect, test } from 'bun:test';
import { buildFactoryItemProgress } from './src/orderProgress';
import type { Pedido, PedidoItem } from './src/types';

const estribo = (pronto?: boolean): PedidoItem => ({
  tipo: 'estribo', medida: '10x20', material: '4.2', qtd: 500, pronto,
});
const outro: PedidoItem = { tipo: 'outro', medida: '', material: 'Barra', qtd: 2 };
const pedido = (overrides: Partial<Pedido> = {}): Pick<Pedido, 'itens' | 'estribosProntos' | 'pronto'> => ({
  itens: [estribo(false), estribo(true)], estribosProntos: [false, true], pronto: false, ...overrides,
});

describe('transição pura de conclusão dos itens da fábrica', () => {
  test('alterna somente o índice selecionado e preserva o restante', () => {
    expect(buildFactoryItemProgress(pedido(), 0)).toEqual({
      estribosProntos: [true, true], retirarDePronto: false,
    });
    expect(buildFactoryItemProgress(pedido(), 1)).toEqual({
      estribosProntos: [false, false], retirarDePronto: false,
    });
  });

  test('usa o status do próprio item quando o array de progresso não tem valor', () => {
    expect(buildFactoryItemProgress(pedido({ estribosProntos: [] }), 1)?.estribosProntos).toEqual([false, false]);
  });

  test('retira o pedido de pronto somente se um item for desmarcado', () => {
    expect(buildFactoryItemProgress(pedido({ pronto: true }), 1)).toEqual({
      estribosProntos: [false, false], retirarDePronto: true,
    });
    expect(buildFactoryItemProgress(pedido({ pronto: true }), 0)?.retirarDePronto).toBe(false);
  });

  test('ignora outros materiais ao indexar estribos e não habilita item inexistente', () => {
    const mixed = pedido({ itens: [outro, estribo(false)], estribosProntos: [false] });
    expect(buildFactoryItemProgress(mixed, 0)?.estribosProntos).toEqual([true]);
    expect(buildFactoryItemProgress(pedido({ itens: [outro], estribosProntos: [] }), 0)).toBeNull();
    expect(buildFactoryItemProgress(pedido(), 2)).toBeNull();
  });
});
