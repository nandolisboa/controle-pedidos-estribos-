/** Formats only the time suffix for the existing ready-order label. */
export function getReadyTimeLabel(formattedDateTime: string): string {
  return `Pronto às ${formattedDateTime.split(' ').slice(-1)[0]}`;
}
