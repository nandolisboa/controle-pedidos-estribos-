/** Mirrors the order's production-item classification used by delivery status updates. */
export function hasProductionItems(items: readonly { tipo: string }[]): boolean {
  return items.some((item) => item.tipo !== 'outro');
}
