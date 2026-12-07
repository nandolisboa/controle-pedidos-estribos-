import { describe, expect, test } from 'bun:test';
import { deriveOrderSectionVisibility, type OrderSectionVisibilityInput } from './src/orderSectionVisibility';
import type { StatusFiltro } from './src/types';

const base = (overrides: Partial<OrderSectionVisibilityInput> = {}): OrderSectionVisibilityInput => ({
  status: 'todos', busca: '',
  ativosNormaisCount: 2, prontosNormaisCount: 1, entreguesNormaisCount: 1,
  prontosOpen: false, entreguesOpen: false,
  buscaMLivre: '', dataMLivre: '', ativosMLivreCount: 1, prontosMLivreCount: 1,
  mLivreProntosOpen: false,
  ...overrides,
});

// Compatibility oracle copied from the pre-extraction inline expressions in App.tsx.
function legacyInlineVisibility(input: OrderSectionVisibilityInput) {
  const hasSearch = input.busca.trim().length > 0;
  const showActiveSection =
    input.status === 'todos' || input.status === 'urgente' || input.status === 'produzindo';
  const showProntosSection =
    input.status === 'todos' || input.status === 'pronto' || (hasSearch && input.prontosNormaisCount > 0);
  const showEntreguesSection =
    input.status === 'todos' || input.status === 'entregue' || (hasSearch && input.entreguesNormaisCount > 0);
  const showProntosOpen =
    input.prontosOpen || input.status === 'pronto' ||
    (hasSearch && input.ativosNormaisCount === 0 && input.prontosNormaisCount > 0);
  const showEntreguesOpen =
    input.entreguesOpen || input.status === 'entregue' ||
    (hasSearch && input.ativosNormaisCount === 0 && input.prontosNormaisCount === 0 && input.entreguesNormaisCount > 0);
  const hasMLivreFilter = input.buscaMLivre.trim().length > 0 || input.dataMLivre !== '';
  const showMLivreProntosOpen =
    input.mLivreProntosOpen || (hasMLivreFilter && input.ativosMLivreCount === 0 && input.prontosMLivreCount > 0);
  return {
    showActiveSection, showProntosSection, showEntreguesSection, showProntosOpen,
    showEntreguesOpen, hasMLivreFilter, showMLivreProntosOpen,
  };
}

describe('derivação pura da visibilidade das listas', () => {
  test('preserva exatamente a lógica inline anterior em combinações de status, busca e contagens', () => {
    const statuses: StatusFiltro[] = ['todos', 'urgente', 'produzindo', 'pronto', 'entregue'];
    for (const status of statuses) {
      for (const busca of ['', '   ', 'cliente']) {
        for (const counts of [
          [0, 0, 0], [2, 0, 0], [0, 3, 0], [0, 0, 4], [0, 2, 5],
        ]) {
          const input = base({
            status, busca,
            ativosNormaisCount: counts[0], prontosNormaisCount: counts[1], entreguesNormaisCount: counts[2],
          });
          expect(deriveOrderSectionVisibility(input)).toEqual(legacyInlineVisibility(input));
        }
      }
    }
  });

  test('respeita estados de abertura manual e filtros M.Livre sem alterar a regra de busca', () => {
    for (const overrides of [
      { prontosOpen: true }, { entreguesOpen: true }, { mLivreProntosOpen: true },
      { buscaMLivre: '   ' }, { buscaMLivre: 'barra' }, { dataMLivre: '2026-12-06' },
      { ativosMLivreCount: 0, prontosMLivreCount: 2, buscaMLivre: '6mm' },
      { ativosMLivreCount: 0, prontosMLivreCount: 2, dataMLivre: '2026-12-06' },
    ]) {
      const input = base(overrides);
      expect(deriveOrderSectionVisibility(input)).toEqual(legacyInlineVisibility(input));
    }
  });

  test('não abre automaticamente pronto ou entregue quando os resultados não satisfazem o filtro', () => {
    expect(deriveOrderSectionVisibility(base({
      status: 'todos', busca: 'ausente', ativosNormaisCount: 0, prontosNormaisCount: 0,
      entreguesNormaisCount: 0,
    }))).toMatchObject({ showProntosOpen: false, showEntreguesOpen: false });
    expect(deriveOrderSectionVisibility(base({
      status: 'pronto', ativosNormaisCount: 2, prontosNormaisCount: 0,
    }))).toMatchObject({ showProntosSection: true, showProntosOpen: true });
  });
});
