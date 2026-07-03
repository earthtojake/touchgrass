/**
 * Gets the start of the last week (Monday 12am)
 * @returns Date object representing Monday 12am of the previous week
 */
export function getStartOfWeek(): Date {
  const now = new Date();
  const currentDay = now.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const daysSinceMonday = currentDay === 0 ? 6 : currentDay - 1; // Days since last Monday

  // Calculate the start of this week (Monday 12am)
  const startOfThisWeek = new Date(now);
  startOfThisWeek.setDate(now.getDate() - daysSinceMonday);
  startOfThisWeek.setHours(0, 0, 0, 0);

  return startOfThisWeek;
}
