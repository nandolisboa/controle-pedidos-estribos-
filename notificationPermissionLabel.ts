export function getNotificationPermissionLabel(permission: NotificationPermission | 'unsupported'): string {
  return permission === 'granted'
    ? 'Notificações do navegador permitidas.'
    : permission === 'denied'
      ? 'Notificações bloqueadas. Libere nas configurações do navegador.'
      : permission === 'unsupported'
        ? 'Este navegador não oferece notificações. Os avisos internos continuam disponíveis.'
        : 'Ative a permissão para receber avisos do navegador.';
}
