/** Preserve the former App predicate for whether a trimmed client name should be cached. */
export function shouldAddCachedClient(cachedClients: readonly string[], trimmedName: string): boolean {
  return Boolean(trimmedName) && !cachedClients.some((client) => client.toLowerCase() === trimmedName.toLowerCase());
}

/** Return the former sorted cache after insertion, or null when the App should not write it. */
export function addCachedClientIfEligible(cachedClients: readonly string[], trimmedName: string): string[] | null {
  if (!shouldAddCachedClient(cachedClients, trimmedName)) return null;
  return [...cachedClients, trimmedName].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}
