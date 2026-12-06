import { describe, expect, test } from 'bun:test';
import { addCachedClientIfEligible, shouldAddCachedClient } from './src/cachedClientPolicy';

const formerAppPredicate = (clients: string[], trimmedName: string): boolean =>
  Boolean(trimmedName) && !clients.some((client) => client.toLowerCase() === trimmedName.toLowerCase());

const formerAppCacheUpdate = (clients: string[], trimmedName: string): string[] | null =>
  formerAppPredicate(clients, trimmedName)
    ? [...clients, trimmedName].sort((a, b) => a.localeCompare(b, 'pt-BR'))
    : null;

describe('cached client eligibility', () => {
  test('characterizes the former inline App predicate', () => {
    const cases: Array<{ clients: string[]; name: string; expected: boolean }> = [
      { clients: [], name: 'Ana', expected: true },
      { clients: ['Ana'], name: 'Ana', expected: false },
      { clients: ['ANA'], name: 'Ana', expected: false },
      { clients: [' Ana '], name: 'Ana', expected: true },
      { clients: ['Jose'], name: 'José', expected: true },
      { clients: ['Ana'], name: '', expected: false },
    ];

    for (const { clients, name, expected } of cases) {
      expect(shouldAddCachedClient(clients, name)).toBe(formerAppPredicate(clients, name));
      expect(shouldAddCachedClient(clients, name)).toBe(expected);
    }
  });

  test('characterizes the former sorted cache update without mutating inputs', () => {
    const cases = [
      { clients: ['Beatriz', 'Ana'], name: 'Carlos' },
      { clients: ['Ana', 'Bia'], name: 'ana' },
      { clients: ['Beatriz', 'Ana'], name: '' },
      { clients: [' Ana '], name: 'Ana' },
    ];

    for (const { clients, name } of cases) {
      const snapshot = [...clients];
      const actual = addCachedClientIfEligible(clients, name);
      expect(actual).toEqual(formerAppCacheUpdate(clients, name));
      expect(clients).toEqual(snapshot);
    }

    expect(addCachedClientIfEligible(['Beatriz', 'Ana'], 'Carlos')).toEqual(
      ['Beatriz', 'Ana', 'Carlos'].sort((a, b) => a.localeCompare(b, 'pt-BR'))
    );
    expect(addCachedClientIfEligible(['Ana'], 'ana')).toBeNull();
    expect(addCachedClientIfEligible(['Ana'], '')).toBeNull();
  });
});
