/**
 * Gets the start of the current day (12am)
 * @returns Date object representing 12am of the current day
 */
export function getStartOfDay(): Date {
  const now = new Date();

  // Calculate the start of the current day (12am)
  const startOfThisDay = new Date(now);
  startOfThisDay.setHours(0, 0, 0, 0);

  return startOfThisDay;
}
