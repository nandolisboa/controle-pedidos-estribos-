export function formatMLivreConfirmationDay(day: string | null): string {
  return day ? day.split('-').reverse().join('/') : '';
}
