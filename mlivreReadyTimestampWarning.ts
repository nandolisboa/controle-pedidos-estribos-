export interface ReadyTimestampRecord {
  prontoEm?: unknown;
}

/** Identifies legacy ready orders whose completion timestamp is absent or not positive. */
export function hasLegacyReadyOrdersWithoutCompletionTime(
  orders: readonly ReadyTimestampRecord[],
): boolean {
  return orders.some((order) => !(Number(order.prontoEm) > 0));
}
