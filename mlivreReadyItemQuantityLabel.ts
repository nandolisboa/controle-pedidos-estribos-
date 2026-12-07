type MLivreReadyItemQuantity = { tipo?: string; qtd?: unknown };

export function getMLivreReadyItemQuantityLabel<T extends MLivreReadyItemQuantity>(
  item: T,
  getOtherQuantity: (item: T) => string
): string {
  return item.tipo === 'outro'
    ? getOtherQuantity(item)
    : `${Number(item.qtd || 0).toLocaleString('pt-BR')} estribos`;
}
