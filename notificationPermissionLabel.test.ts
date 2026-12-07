import { describe, expect, it } from 'bun:test';
import { getNotificationPermissionLabel } from './src/notificationPermissionLabel';

describe('getNotificationPermissionLabel', () => {
  const previousInline = (permission: NotificationPermission | 'unsupported') =>
    permission === 'granted'
      ? 'Notificações do navegador permitidas.'
      : permission === 'denied'
        ? 'Notificações bloqueadas. Libere nas configurações do navegador.'
        : permission === 'unsupported'
          ? 'Este navegador não oferece notificações. Os avisos internos continuam disponíveis.'
          : 'Ative a permissão para receber avisos do navegador.';

  it('preserves the exact inline text for every supported notification state', () => {
    const permissions: Array<NotificationPermission | 'unsupported'> = [
      'granted',
      'denied',
      'default',
      'unsupported',
    ];

    for (const permission of permissions) {
      expect(getNotificationPermissionLabel(permission)).toBe(previousInline(permission));
    }
  });
});
