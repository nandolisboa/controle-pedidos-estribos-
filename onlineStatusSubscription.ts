export type OnlineStatusEventTarget = Pick<Window, 'addEventListener' | 'removeEventListener'>;

/** Subscribes to browser connectivity changes and returns an idempotent cleanup. */
export function subscribeToOnlineStatus(
  target: OnlineStatusEventTarget,
  onChange: (online: boolean) => void,
): () => void {
  const handleOnline = () => onChange(true);
  const handleOffline = () => onChange(false);

  target.addEventListener('online', handleOnline);
  target.addEventListener('offline', handleOffline);

  let active = true;
  return () => {
    if (!active) return;
    active = false;
    target.removeEventListener('online', handleOnline);
    target.removeEventListener('offline', handleOffline);
  };
}
