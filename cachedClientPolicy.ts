/** Preserve the former App predicate for whether a trimmed client name should be cached. */
export function shouldAddCachedClient(cachedClients: readonly string[], trimmedName: string): boolean {
  return Boolean(trimmedName) && !cachedClients.some((client) => client.toLowerCase() === trimmedName.toLowerCase());
}
