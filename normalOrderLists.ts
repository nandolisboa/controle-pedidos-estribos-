import type { Pedido, StatusFiltro } from './types';
import { filtrarPedidos } from './utils';

export interface NormalOrderLists {
  ativosNormais: Pedido[];
  prontosNormais: Pedido[];
  entreguesNormais: Pedido[];
}

/** Derives the three non-M.Livre order sections from the globally ordered snapshot. */
export function deriveNormalOrderLists(
  pedidosOrdenados: readonly Pedido[],
  busca: string,
  status: StatusFiltro,
): NormalOrderLists {
  const normais = filtrarPedidos(
    pedidosOrdenados.filter((p) => !p.mLivre),
    busca,
    status,
  );
  return {
    ativosNormais: normais.filter((p) => !p.entregue && !p.pronto),
    prontosNormais: normais.filter((p) => !p.entregue && p.pronto),
    entreguesNormais: normais
      .filter((p) => p.entregue)
      .sort((a, b) => (b.entregueEm || b.criadoEm || 0) - (a.entregueEm || a.criadoEm || 0)),
  };
}
