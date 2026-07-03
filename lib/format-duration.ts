/**
 * Formats a duration in seconds into a human-readable string
 * For the first 60 seconds, shows seconds. After 60 seconds, shows minutes.
 * @param seconds - Duration in seconds
 * @param fullText - Optional parameter to render full text instead of abbreviated format
 * @returns Formatted string like "45s", "2d 3h 15m", or "2 days, 3 hours, 15 minutes"
 */
export function formatDuration(
  seconds: number,
  options?: { hideMinutes?: boolean }
): string {
  // For the first 60 seconds, show seconds
  if (seconds < 60) {
    return `${seconds}s`;
  }

  // Convert seconds to minutes for longer durations
  const minutes = Math.floor(seconds / 60);

  if (minutes === 0) return "0m";

  const days = Math.floor(minutes / (24 * 60));
  const hours = Math.floor((minutes % (24 * 60)) / 60);
  const remainingMinutes = minutes % 60;

  const parts: string[] = [];

  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if ((remainingMinutes > 0 || parts.length === 0) && !options?.hideMinutes)
    parts.push(`${remainingMinutes}m`);

  return parts.join(" ");
}
