import { describe, expect, test } from 'bun:test';
import { shouldAddCachedClient } from './src/cachedClientPolicy';

const formerAppPredicate = (clients: string[], trimmedName: string): boolean =>
  Boolean(trimmedName) && !clients.some((client) => client.toLowerCase() === trimmedName.toLowerCase());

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
});
