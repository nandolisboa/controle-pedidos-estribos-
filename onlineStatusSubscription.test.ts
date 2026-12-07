import { describe, expect, test } from 'bun:test';
import { subscribeToOnlineStatus } from './onlineStatusSubscription';

describe('subscribeToOnlineStatus', () => {
  test('forwards online/offline changes and removes both listeners once', () => {
    const target = new EventTarget();
    const received: boolean[] = [];
    const unsubscribe = subscribeToOnlineStatus(target as Window, (online) => received.push(online));

    target.dispatchEvent(new Event('online'));
    target.dispatchEvent(new Event('offline'));
    unsubscribe();
    unsubscribe();
    target.dispatchEvent(new Event('online'));

    expect(received).toEqual([true, false]);
  });
});
