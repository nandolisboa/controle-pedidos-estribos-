import type { StatusFiltro } from './types';

export interface OrderSectionVisibilityInput {
  status: StatusFiltro;
  busca: string;
  ativosNormaisCount: number;
  prontosNormaisCount: number;
  entreguesNormaisCount: number;
  prontosOpen: boolean;
  entreguesOpen: boolean;
  buscaMLivre: string;
  dataMLivre: string;
  ativosMLivreCount: number;
  prontosMLivreCount: number;
  mLivreProntosOpen: boolean;
}

export interface OrderSectionVisibility {
  showActiveSection: boolean;
  showProntosSection: boolean;
  showEntreguesSection: boolean;
  showProntosOpen: boolean;
  showEntreguesOpen: boolean;
  hasMLivreFilter: boolean;
  showMLivreProntosOpen: boolean;
}

/** Derives which order-list sections are visible/open from the current filters and list counts. */
export function deriveOrderSectionVisibility(input: OrderSectionVisibilityInput): OrderSectionVisibility {
  const hasSearch = input.busca.trim().length > 0;
  const showActiveSection =
    input.status === 'todos' || input.status === 'urgente' || input.status === 'produzindo';
  const showProntosSection =
    input.status === 'todos' || input.status === 'pronto' || (hasSearch && input.prontosNormaisCount > 0);
  const showEntreguesSection =
    input.status === 'todos' || input.status === 'entregue' || (hasSearch && input.entreguesNormaisCount > 0);
  const showProntosOpen =
    input.prontosOpen ||
    input.status === 'pronto' ||
    (hasSearch && input.ativosNormaisCount === 0 && input.prontosNormaisCount > 0);
  const showEntreguesOpen =
    input.entreguesOpen ||
    input.status === 'entregue' ||
    (hasSearch && input.ativosNormaisCount === 0 && input.prontosNormaisCount === 0 && input.entreguesNormaisCount > 0);

  const hasMLivreFilter = input.buscaMLivre.trim().length > 0 || input.dataMLivre !== '';
  const showMLivreProntosOpen =
    input.mLivreProntosOpen ||
    (hasMLivreFilter && input.ativosMLivreCount === 0 && input.prontosMLivreCount > 0);

  return {
    showActiveSection,
    showProntosSection,
    showEntreguesSection,
    showProntosOpen,
    showEntreguesOpen,
    hasMLivreFilter,
    showMLivreProntosOpen,
  };
}
