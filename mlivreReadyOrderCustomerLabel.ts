export function getMLivreReadyOrderCustomerLabel(numeroPedido: string | undefined, cliente: string): string | undefined {
  return numeroPedido ? cliente || 'M.LIVRE' : numeroPedido;
}
