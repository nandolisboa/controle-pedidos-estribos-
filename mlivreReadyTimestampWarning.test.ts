import { describe, expect, it } from 'bun:test';
import { hasLegacyReadyOrdersWithoutCompletionTime } from './src/mlivreReadyTimestampWarning';

type ReadyOrder = { prontoEm?: unknown };
const previousInline = (orders: readonly ReadyOrder[]) =>
  orders.some((order) => !(Number(order.prontoEm) > 0));

describe('hasLegacyReadyOrdersWithoutCompletionTime', () => {
  it('matches the previous warning condition for legacy and timestamped orders', () => {
    const cases: ReadyOrder[][] = [
      [],
      [{ prontoEm: 123 }],
      [{ prontoEm: '123' }],
      [{ prontoEm: 0 }],
      [{ prontoEm: -1 }],
      [{ prontoEm: null }],
      [{ prontoEm: '' }],
      [{ prontoEm: 'invalid' }],
      [{ prontoEm: undefined }],
      [{ prontoEm: 123 }, { prontoEm: undefined }],
      [{ prontoEm: 123 }, { prontoEm: 456 }],
    ];

    for (const orders of cases) {
      expect(hasLegacyReadyOrdersWithoutCompletionTime(orders)).toBe(previousInline(orders));
    }
  });
});
