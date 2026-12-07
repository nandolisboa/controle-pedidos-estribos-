export function getMLivreReadyTotalWeightLabel(totalWeightKg: number): string {
  return totalWeightKg > 0
    ? `${totalWeightKg.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 3 })} kg`
    : '—';
}
