type MLivreReadyItem = {
  tipo?: string;
  codigo?: string;
  bitola?: string;
  material?: string;
};

type MLivreItemInfo = {
  codigo?: unknown;
  bitola?: unknown;
};

export function getMLivreReadyItemMaterialLabel(
  item: MLivreReadyItem,
  getItemInfo: () => MLivreItemInfo | null | undefined
): string {
  return item.tipo === 'outro'
    ? (getItemInfo() ? `${getItemInfo()?.codigo} · ${getItemInfo()?.bitola}` : item.codigo ? `${item.codigo} · ${item.bitola || ''}` : item.material || '—')
    : `${item.material || '—'} mm`;
}
