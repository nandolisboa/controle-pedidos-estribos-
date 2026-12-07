export function findOrderById<T extends { id: string }>(orders: T[], id: string): T | undefined {
  return orders.find((order) => order.id === id);
}
