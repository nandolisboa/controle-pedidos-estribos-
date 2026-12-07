export function getMLivreOrderHeading(numeroPedido: string | undefined, cliente: string): string {
  return numeroPedido ? `Pedido ${numeroPedido}` : (cliente || 'M.LIVRE');
}
