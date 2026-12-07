import { describe, expect, test } from 'bun:test';
import { subscribeToOnlineStatus } from './onlineStatusSubscription';

describe('subscribeToOnlineStatus', () => {
  test('forwards online/offline changes and removes both listeners once', () => {
    const listeners = new Map<string, () => void>();
    const target = {
      addEventListener: (type: string, listener: () => void) => listeners.set(type, listener),
      removeEventListener: (type: string, listener: () => void) => {
        if (listeners.get(type) === listener) listeners.delete(type);
      },
    } as unknown as Window;
    const received: boolean[] = [];
    const unsubscribe = subscribeToOnlineStatus(target, (online) => received.push(online));

    listeners.get('online')?.();
    listeners.get('offline')?.();
    unsubscribe();
    unsubscribe();
    listeners.get('online')?.();

    expect(received).toEqual([true, false]);
  });
});
