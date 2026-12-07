type MLivreReadyItemPackage = { tipo?: string; caixaNumero?: string | number };

export function getMLivreReadyItemPackageLabel<T extends MLivreReadyItemPackage>(
  item: T,
  itemIndex: number,
  getPackageType: (item: T, includeMLivre: boolean) => string
): string {
  return item.tipo !== 'outro'
    ? `${getPackageType(item, true) === 'caixa' ? 'Cx ' : ''}${item.caixaNumero || itemIndex + 1} · `
    : '';
}
