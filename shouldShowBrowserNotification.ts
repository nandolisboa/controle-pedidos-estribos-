export type BrowserNotificationPermission = NotificationPermission | 'unsupported';

/** Pure gate for the browser-notification branch in App's pushNotice handler. */
export function shouldShowBrowserNotification(
  hiddenOrTest: boolean,
  hasWindow: boolean,
  hasNotificationApi: boolean,
  permission: BrowserNotificationPermission,
): boolean {
  return hiddenOrTest && hasWindow && hasNotificationApi && permission === 'granted';
}
