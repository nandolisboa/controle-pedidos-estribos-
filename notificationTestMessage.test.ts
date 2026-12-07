import { describe, expect, it } from 'bun:test';
import { getNotificationTestMessage } from './src/notificationTestMessage';

describe('getNotificationTestMessage', () => {
  const previousInline = (permission: NotificationPermission | 'unsupported') => permission === 'granted'
    ? 'Teste enviado: confira também as notificações do aparelho.'
    : 'Teste do aviso interno. Para o aviso do navegador, ative a permissão.';

  it('preserves the exact inline notice for every supported permission state', () => {
    const permissions: Array<NotificationPermission | 'unsupported'> = [
      'granted',
      'denied',
      'default',
      'unsupported',
    ];

    for (const permission of permissions) {
      expect(getNotificationTestMessage(permission)).toBe(previousInline(permission));
    }
  });
});
