import { describe, expect, test } from 'bun:test';
import {
  agruparProntosPorDia,
  compararItensMLivre,
  estadoProducaoPedido,
  filtrarPedidos,
  formatarDataISO,
  infoTelaDoItem,
  lerQuantidade,
  normalizarBusca,
  ordenarPedidos,
  ordenarPedidosMLivre,
  pacotesDe,
  statusPedido,
  telaPorCodigo,
  tipoMaterialOutro,
  escHtml,
} from './src/utils';
import type { Pedido, PedidoItem } from './src/types';

const item = (medida: string, qtd: number): PedidoItem => ({ tipo: 'estribo', medida, qtd, material: '4.2' });
const pedido = (dados: Partial<Pedido>): Pedido => ({ id: 'teste', cliente: 'Teste', itens: [], estribosProntos: [], criadoEm: 1, dataEntrada: '', pretensaoEntrega: '', urgente: false, mLivre: false, entregaMLivre: '', mLivreVisto: false, pronto: false, entregue: false, temEstribo: true, obs: '', ...dados });

describe('regras de pedidos (dados fictícios)', () => {
  test('calcula pacotes de 500 peças', () => {
    expect([0, 1, 500, 501, 1000].map(pacotesDe)).toEqual([0, 1, 1, 2, 2]);
  });
  test('aceita quantidade decimal com vírgula e rejeita texto', () => {
    expect(lerQuantidade('12,5')).toBe(12.5);
    expect(Number.isNaN(lerQuantidade('12abc'))).toBe(true);
  });
  test('prioriza urgentes sem alterar a lista original', () => {
    const lista = [pedido({ id: 'normal', criadoEm: 1 }), pedido({ id: 'urgente', urgente: true, criadoEm: 2 })];
    expect(ordenarPedidos(lista).map(p => p.id)).toEqual(['urgente', 'normal']);
    expect(lista.map(p => p.id)).toEqual(['normal', 'urgente']);
  });
  test('ordena M.Livre por medida e, empatando, quantidade', () => {
    const itens = [item('10x20', 300), item('8x20', 500), item('10x20', 100)];
    expect([...itens].sort(compararItensMLivre).map(i => `${i.medida}:${i.qtd}`)).toEqual(['8x20:500', '10x20:100', '10x20:300']);
    const lista = itens.map((i, idx) => pedido({ id: String(idx), itens: [i] }));
    expect(ordenarPedidosMLivre(lista).map(p => p.id)).toEqual(['1', '2', '0']);
    expect(lista.map(p => p.id)).toEqual(['0', '1', '2']);
  });
  test('distingue esperado, produzindo e pronto', () => {
    expect(estadoProducaoPedido(pedido({ itens: [item('10x20', 10)] }))).toBe('esperado');
    expect(estadoProducaoPedido(pedido({ itens: [item('10x20', 10)], estribosProntos: [true] }))).toBe('produzindo');
    expect(estadoProducaoPedido(pedido({ pronto: true }))).toBe('pronto');
  });
  test('formata data válida e recusa data inválida', () => {
    expect(formatarDataISO('2026-12-06')).toBe('06/12/2026');
    expect(formatarDataISO('2026-02-30')).toBe('—');
  });
  test('normaliza busca com acentos e filtra cliente sem alterar dados', () => {
    const lista = [pedido({ id: '1', cliente: 'João da Silva' }), pedido({ id: '2', cliente: 'Maria' })];
    expect(normalizarBusca('  JOÃO  ')).toBe('joao');
    expect(filtrarPedidos(lista, 'joao', 'todos').map(p => p.id)).toEqual(['1']);
    expect(lista.map(p => p.id)).toEqual(['1', '2']);
  });
  test('status prioriza entregue, pronto e urgência nessa ordem', () => {
    expect(statusPedido(pedido({ entregue: true, pronto: true, urgente: true }))).toBe('entregue');
    expect(statusPedido(pedido({ pronto: true, urgente: true }))).toBe('pronto');
    expect(statusPedido(pedido({ urgente: true }))).toBe('urgente');
    expect(statusPedido(pedido({}))).toBe('produzindo');
  });
  test('reconhece alias de tela e não classifica material comum como tela', () => {
    expect(telaPorCodigo('eq-138')?.codigo).toBe('Q138 / EQ138');
    expect(tipoMaterialOutro('TELA galvanizada')).toBe('tela');
    expect(tipoMaterialOutro('Barra lisa')).toBe('barra');
    expect(infoTelaDoItem({ tipo: 'outro', medida: '—', material: 'Tela Q138', qtd: 1, codigo: 'EQ138' }))
      .toEqual({ codigo: 'Q138 / EQ138', medida: '10 × 10 cm', bitola: '4,2 mm' });
    expect(infoTelaDoItem({ tipo: 'outro', medida: '—', material: 'Barra', qtd: 1 })).toBeNull();
  });
  test('agrupa prontos por dia em ordem decrescente usando dados determinísticos', () => {
    const dia6 = Date.UTC(2026, 11, 6, 12);
    const dia5 = Date.UTC(2026, 11, 5, 12);
    const lista = [pedido({ id: 'a', prontoEm: dia5 }), pedido({ id: 'b', prontoEm: dia6 }), pedido({ id: 'c', prontoEm: dia6 })];
    expect(agruparProntosPorDia(lista).map(([dia, pedidos]) => [dia, pedidos.map(p => p.id)])).toEqual([
      ['2026-12-06', ['b', 'c']], ['2026-12-05', ['a']],
    ]);
  });
  test('escapa conteúdo HTML potencialmente interpretável', () => {
    expect(escHtml(`<tag attr="'">&`)).toBe('&lt;tag attr=&quot;&#39;&quot;&gt;&amp;');
  });
});
