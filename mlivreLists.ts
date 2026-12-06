import type { Pedido } from './types';
import {
  dataEntradaDoPedido,
  dataPedidoPronto,
  normalizarBusca,
  ordenarPedidosMLivre,
} from './utils';

export interface MLivreOrderLists {
  ativosMLivre: Pedido[];
  prontosMLivre: Pedido[];
}

/**
 * Derives the active and ready M.Livre lists from an already globally ordered
 * snapshot. This keeps search/date selection and display ordering pure; callers
 * remain responsible for loading and grouping delivered orders.
 */
export function deriveMLivreOrderLists(
  pedidosOrdenados: readonly Pedido[],
  busca: string,
  filtroData: string,
): MLivreOrderLists {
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
