/** Remove every toast with the requested id, preserving the former filter semantics. */
export function removeToastNotice<T extends { id: string }>(
  notices: readonly T[],
  toastId: string,
): T[] {
  return notices.filter((notice) => notice.id !== toastId);
}
