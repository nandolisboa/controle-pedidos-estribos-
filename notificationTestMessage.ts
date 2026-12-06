export function getNotificationTestMessage(permission: NotificationPermission | 'unsupported'): string {
  return permission === 'granted'
    ? 'Teste enviado: confira também as notificações do aparelho.'
    : 'Teste do aviso interno. Para o aviso do navegador, ative a permissão.';
}
