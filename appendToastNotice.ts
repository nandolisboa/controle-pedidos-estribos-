/** Keep the latest three notices, preserving their order and appending the new one. */
export function appendToastNotice<T>(previous: T[], notice: T): T[] {
  return [...previous.slice(-2), notice];
}
