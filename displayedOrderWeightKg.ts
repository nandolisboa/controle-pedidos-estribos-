import { sumItemWeightsKg } from './itemWeightTotal';

/** Prefer a positive order-level weight; otherwise show the sum of item weights. */
export function getDisplayedTotalWeightKg(
  orderKg: unknown,
  itemWeights: Readonly<Record<string, unknown>> | null | undefined,
): number {
  return Number(orderKg) > 0 ? Number(orderKg) : sumItemWeightsKg(itemWeights);
}
