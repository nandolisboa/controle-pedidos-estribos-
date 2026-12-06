import { afterEach, beforeAll, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';

// Isolated simulated browser; the form receives only fictional data and a mock callback.
const win = new Window({ url: 'http://localhost/' });
for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'HTMLInputElement', 'Node', 'MutationObserver', 'Event', 'MouseEvent', 'KeyboardEvent', 'getComputedStyle']) {
  Object.defineProperty(globalThis, key, { value: (win as any)[key], configurable: true, writable: true });
}
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

let React: any, render: any, fireEvent: any, cleanup: any, OrderForm: any;
beforeAll(async () => {
  React = (await import('react')).default;
  ({ render, fireEvent, cleanup } = await import('@testing-library/react/pure'));
  ({ OrderForm } = await import('./src/components/OrderForm'));
});
afterEach(() => cleanup());

function iniciar(overrides: Record<string, unknown> = {}) {
  const envios: any[] = [];
  const props = { mLivre: false, resetKey: 0, clientesDisponiveis: [], editingPedido: null, duplicatingPedido: null,
    onCancelEdit: () => {}, onCancelDuplicate: () => {}, onRequestLaunch: (p: any) => envios.push(p), ...overrides };
  return { ...render(React.createElement(OrderForm, props)), envios };
}
function valor(form: any, label: string, value: string) {
  fireEvent.change(form.getByLabelText(label), { target: { value } });
}
function clicar(form: any, text: string) { fireEvent.click(form.getByRole('button', { name: text, exact: true })); }
function itemNormal(form: any, medida = '10x20', bitola = '4,2', quantidade = '500') {
  valor(form, 'Medida', medida); valor(form, 'Bitola (mm)', bitola); valor(form, 'Qtd. de peças', quantidade); clicar(form, 'Adicionar');
}
function pedidoExemplo() {
  return { id: 'ficticio-1', cliente: 'Cliente Exemplo', itens: [{ tipo: 'estribo', medida: '10x20', material: '4.2', qtd: 500, embalagem: 'pacote', pronto: true, prioridadeProducao: true }],
    estribosProntos: [true], criadoEm: 1700000000000, dataEntrada: '2026-12-06', pretensaoEntrega: '2026-12-07', urgente: true,
    mLivre: false, entregaMLivre: '', mLivreVisto: false, pronto: false, entregue: false, obs: 'Observação fictícia' };
}

describe('formulário de pedidos: testes sem Firebase', () => {
  test('exige cliente e ao menos um item antes de lançar', () => {
    const f = iniciar(); clicar(f, 'Lançar pedido');
    expect(f.getByRole('alert').textContent).toContain('Informe o nome do cliente.');
    valor(f, 'Cliente *', 'Cliente Exemplo'); clicar(f, 'Lançar pedido');
    expect(f.getByRole('alert').textContent).toContain('Adicione pelo menos 1 item ao pedido.');
    expect(f.envios).toHaveLength(0);
  });
  test('rejeita bitola inválida e quantidade não inteira', () => {
    const f = iniciar(); valor(f, 'Medida', '10x20'); valor(f, 'Bitola (mm)', '7'); valor(f, 'Qtd. de peças', '500'); clicar(f, 'Adicionar');
    expect(f.getByRole('alert').textContent).toContain('Bitola inválida');
    valor(f, 'Bitola (mm)', '4,2'); valor(f, 'Qtd. de peças', '2,5'); clicar(f, 'Adicionar');
    expect(f.getByRole('alert').textContent).toContain('número inteiro positivo');
    expect(f.envios).toHaveLength(0);
  });
  test('lança pedido normal com dados tratados e prioridade', () => {
    const f = iniciar(); valor(f, 'Cliente *', '  Cliente Exemplo  '); valor(f, 'Data de entrada *', '2026-12-06');
    itemNormal(f); clicar(f, 'Começar por esta'); valor(f, 'Anotações', '  urgente para obra  '); clicar(f, 'Lançar pedido');
    expect(f.envios).toHaveLength(1); const p = f.envios[0];
    expect(p.cliente).toBe('Cliente Exemplo'); expect(p.editingId).toBeNull(); expect(p.mLivre).toBe(false);
    expect(p.obs).toBe('urgente para obra'); expect(p.itens[0]).toMatchObject({ medida: '10x20', material: '4.2', qtd: 500, prioridadeProducao: true });
  });
  test('rejeita data prevista antes da entrada', () => {
    const f = iniciar(); valor(f, 'Cliente *', 'Exemplo'); valor(f, 'Data de entrada *', '2026-12-06');
    valor(f, 'Entrega prevista', '2026-12-05'); itemNormal(f); clicar(f, 'Lançar pedido');
    expect(f.getByRole('alert').textContent).toContain('anterior à data de entrada'); expect(f.envios).toHaveLength(0);
  });
  test('edição preserva id e atualiza item com prioridade', () => {
    const f = iniciar({ editingPedido: pedidoExemplo() }); clicar(f, 'Editar');
    valor(f, 'Qtd. de peças', '700'); clicar(f, 'Atualizar'); clicar(f, 'Salvar alterações');
    expect(f.envios).toHaveLength(1); expect(f.envios[0].editingId).toBe('ficticio-1');
    expect(f.envios[0].itens[0]).toMatchObject({ qtd: 700, prioridadeProducao: true });
  });
  test('não lança enquanto um item está sendo editado', () => {
    const f = iniciar({ editingPedido: pedidoExemplo() }); clicar(f, 'Editar'); clicar(f, 'Salvar alterações');
    expect(f.getByRole('alert').textContent).toContain('item em edição'); expect(f.envios).toHaveLength(0);
  });
  test('duplicar não mantém id, urgência nem estado pronto', () => {
    const f = iniciar({ duplicatingPedido: pedidoExemplo() }); clicar(f, 'Lançar pedido');
    expect(f.envios).toHaveLength(1); expect(f.envios[0]).toMatchObject({ editingId: null, cliente: 'Cliente Exemplo', urgente: false, pretensaoEntrega: '' });
    expect(f.envios[0].itens[0]).toMatchObject({ pronto: false, medida: '10x20', qtd: 500 });
  });
  test('remover item impede lançar pedido vazio', () => {
    const f = iniciar(); valor(f, 'Cliente *', 'Exemplo'); itemNormal(f); clicar(f, 'Remover item 1'); clicar(f, 'Lançar pedido');
    expect(f.getByRole('alert').textContent).toContain('Adicione pelo menos 1 item'); expect(f.envios).toHaveLength(0);
  });
  test('M.Livre exige hora, usa 4,2 e aceita caixa e pacote de mesma medida', () => {
    const f = iniciar({ mLivre: true }); valor(f, 'Medida', '10x20'); valor(f, 'Estribos na caixa', '100'); clicar(f, 'Adicionar caixa');
    fireEvent.click(f.getByRole('radio', { name: 'Pacote' })); valor(f, 'Estribos no pacote', '50'); clicar(f, 'Adicionar pacote'); clicar(f, 'Lançar pedido');
    expect(f.getByRole('alert').textContent).toContain('hora limite'); expect(f.envios).toHaveLength(0);
    valor(f, 'Hora limite *', '15:30'); clicar(f, 'Lançar pedido');
    expect(f.envios).toHaveLength(1); expect(f.envios[0]).toMatchObject({ cliente: 'M.LIVRE', mLivre: true, entregaMLivreHora: '15:30' });
    expect(f.envios[0].itens).toMatchObject([{ material: '4.2', medida: '10x20', qtd: 100, embalagem: 'caixa', caixaNumero: 1 }, { material: '4.2', medida: '10x20', qtd: 50, embalagem: 'pacote', caixaNumero: 2 }]);
  });
  test('M.Livre rejeita medida diferente e renumera volumes após remoção', () => {
    const f = iniciar({ mLivre: true }); valor(f, 'Medida', '10x20'); valor(f, 'Estribos na caixa', '100'); clicar(f, 'Adicionar caixa');
    valor(f, 'Medida', '15x20'); valor(f, 'Estribos na caixa', '50'); clicar(f, 'Adicionar caixa');
    expect(f.getByRole('alert').textContent).toContain('mesma medida e bitola');
    valor(f, 'Medida', '10x20'); clicar(f, 'Adicionar caixa'); clicar(f, 'Remover item 1');
    valor(f, 'Hora limite *', '14:00'); clicar(f, 'Lançar pedido');
    expect(f.envios).toHaveLength(1); expect(f.envios[0].itens).toHaveLength(1); expect(f.envios[0].itens[0].caixaNumero).toBe(1);
  });
  test('outro material em unidade não aceita quantidade fracionada', () => {
    const f = iniciar(); clicar(f, 'Outro material'); valor(f, 'Material', 'Barra'); valor(f, 'Quantidade', '1,5'); clicar(f, 'Adicionar');
    expect(f.getByRole('alert').textContent).toContain('número inteiro'); expect(f.envios).toHaveLength(0);
  });
});
