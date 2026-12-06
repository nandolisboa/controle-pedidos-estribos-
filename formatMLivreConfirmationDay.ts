export function formatMLivreConfirmationDay(day: string): string {
  return day ? day.split('-').reverse().join('/') : '';
}
