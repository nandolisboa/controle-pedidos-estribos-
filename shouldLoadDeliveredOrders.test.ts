import { describe, expect, test } from 'bun:test';
import { shouldLoadDeliveredOrders } from './src/shouldLoadDeliveredOrders';

type Inputs = {
  role: string | null;
  entreguesOpen: boolean;
  filtroStatus: string;
  deferredBusca: string;
  deferredMLivreBusca: string;
  filtroMLivreData: string;
};

// Characterizes the previous effect guard in refactor-App.tsx.
function legacyShouldLoadDeliveredOrders(input: Inputs): boolean {
  return input.role === 'lancamento' && (
    input.entreguesOpen ||
    input.filtroStatus === 'entregue' ||
    input.deferredBusca.trim().length > 0 ||
    input.deferredMLivreBusca.trim().length > 0 ||
    input.filtroMLivreData !== ''
  );
}

const baseline: Inputs = {
  role: 'lancamento',
  entreguesOpen: false,
  filtroStatus: 'todos',
  deferredBusca: '',
  deferredMLivreBusca: '',
  filtroMLivreData: '',
};

describe('delivered order loading eligibility', () => {
  test('matches the prior effect guard for each independent trigger', () => {
    const cases: Inputs[] = [
      baseline,
      { ...baseline, entreguesOpen: true },
      { ...baseline, filtroStatus: 'entregue' },
      { ...baseline, deferredBusca: '  Cliente  ' },
      { ...baseline, deferredBusca: '   ' },
      { ...baseline, deferredMLivreBusca: '  medida  ' },
      { ...baseline, deferredMLivreBusca: '   ' },
      { ...baseline, filtroMLivreData: '2026-12-06' },
      { ...baseline, role: 'fabrica', entreguesOpen: true },
      { ...baseline, role: 'conferencia', filtroStatus: 'entregue' },
      { ...baseline, role: null, filtroMLivreData: '2026-12-06' },
    ];

    for (const input of cases) {
      expect(shouldLoadDeliveredOrders(
        input.role,
        input.entreguesOpen,
        input.filtroStatus,
        input.deferredBusca,
        input.deferredMLivreBusca,
        input.filtroMLivreData,
      )).toBe(legacyShouldLoadDeliveredOrders(input));
    }
  });

  test('loads only for the launcher role when a demand signal is present', () => {
    expect(shouldLoadDeliveredOrders('lancamento', false, 'entregue', '', '', '')).toBe(true);
    expect(shouldLoadDeliveredOrders('fabrica', true, 'todos', '', '', '')).toBe(false);
    expect(shouldLoadDeliveredOrders('conferencia', false, 'todos', '', '  ', '')).toBe(false);
    expect(shouldLoadDeliveredOrders(null, false, 'todos', '', '', '')).toBe(false);
  });
});
