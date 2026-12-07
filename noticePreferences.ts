/** Builds the next notification-preference snapshot without mutating the current one. */
export function updateNoticePreferences<T extends object, K extends keyof T>(
  current: T,
  key: K,
  value: T[K],
): T {
  return { ...current, [key]: value };
}
