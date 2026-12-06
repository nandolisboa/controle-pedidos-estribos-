import { describe, expect, it } from 'bun:test';
import { shouldShowBrowserNotification } from './src/shouldShowBrowserNotification';

type Permission = 'granted' | 'denied' | 'default' | 'unsupported';
type Case = [string, boolean, boolean, boolean, Permission];

// Compatibility oracle: the former inline conjunction in App.pushNotice.
function legacyGate(hiddenOrTest: boolean, hasWindow: boolean, hasNotificationApi: boolean, permission: Permission) {
  return hiddenOrTest && hasWindow && hasNotificationApi && permission === 'granted';
}

describe('shouldShowBrowserNotification', () => {
  it('preserves the previous browser-notification gate for synthetic states', () => {
    const cases: Case[] = [
      ['visible page, ordinary notice', false, true, true, 'granted'],
      ['hidden page, granted', true, true, true, 'granted'],
      ['test notice, granted', true, true, true, 'granted'],
      ['missing window', true, false, false, 'unsupported'],
      ['missing Notification API', true, true, false, 'unsupported'],
      ['permission denied', true, true, true, 'denied'],
      ['permission not requested', true, true, true, 'default'],
    ];

    for (const [, hiddenOrTest, hasWindow, hasApi, permission] of cases) {
      expect(shouldShowBrowserNotification(hiddenOrTest, hasWindow, hasApi, permission))
        .toBe(legacyGate(hiddenOrTest, hasWindow, hasApi, permission));
    }
  });
});
