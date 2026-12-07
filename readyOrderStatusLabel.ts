import { getReadyTimeLabel } from './readyTimeLabel';

/** Keeps the ready timestamp's fallback and formatting boundary outside the view. */
export function getReadyOrderStatusLabel<T>(
  readyAt: T,
  formatDateTime: (timestamp: T) => string,
): string {
  return readyAt ? getReadyTimeLabel(formatDateTime(readyAt)) : 'Pronto';
}
