/** Sum the per-item weights using the former App display calculation. */
export function sumItemWeightsKg(
  weights: Readonly<Record<string, unknown>> | null | undefined,
): number {
  return Object.values(weights || {}).reduce<number>(
    (sum, value) => sum + Number(value || 0),
    0,
  );
}
