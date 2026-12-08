export const formatDays = (days: number): string =>
  `${String(days)} ${days === 1 ? 'day' : 'days'}`;
