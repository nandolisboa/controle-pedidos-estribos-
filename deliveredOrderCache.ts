/** Immutable cache transitions for the separately-loaded delivered-order list. */
export function removeDeliveredOrdersById<T extends { id: string }>(
  orders: readonly T[],
  ids: readonly string[],
): T[] {
  const removed = new Set(ids);
  return orders.filter((order) => !removed.has(order.id));
}

/** Replace every cached entry with the same ID, retaining its position. */
export function replaceDeliveredOrderById<T extends { id: string }>(
  orders: readonly T[],
  replacement: T,
): T[] {
  return orders.map((order) => order.id === replacement.id ? replacement : order);
}

/** Put a newly delivered order first and remove any prior cached copy. */
export function prependDeliveredOrder<T extends { id: string }>(
  orders: readonly T[],
  delivered: T,
): T[] {
  return [delivered, ...orders.filter((order) => order.id !== delivered.id)];
}
