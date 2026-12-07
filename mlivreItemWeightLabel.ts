export function getMLivreItemWeightLabel(weightKg: number | undefined): string {
  const weight = Number(weightKg);
  return weight > 0
    ? ` · ${weight.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 3 })} kg`
    : '';
}
