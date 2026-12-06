/** Pure eligibility rule for loading archived delivered orders in the launcher view. */
export function shouldLoadDeliveredOrders(
  role: string | null,
  entreguesOpen: boolean,
  filtroStatus: string,
  deferredBusca: string,
  deferredMLivreBusca: string,
  filtroMLivreData: string,
): boolean {
  return role === 'lancamento' && (
    entreguesOpen ||
    filtroStatus === 'entregue' ||
    deferredBusca.trim().length > 0 ||
    deferredMLivreBusca.trim().length > 0 ||
    filtroMLivreData !== ''
  );
}
