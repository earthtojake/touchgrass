/**
 * Formats a duration in seconds into a human-readable string
 * For the first 60 seconds, shows seconds. After 60 seconds, shows minutes.
 * @param seconds - Duration in seconds
 * @param fullText - Optional parameter to render full text instead of abbreviated format
 * @returns Formatted string like "45s", "2d 3h 15m", or "2 days, 3 hours, 15 minutes"
 */
export function formatDuration(
  seconds: number,
  fullText: boolean = false
): string {
  // For the first 60 seconds, show seconds
  if (seconds < 60) {
    if (fullText) {
      return `${seconds} ${seconds === 1 ? "second" : "seconds"}`;
    }
    return `${seconds}s`;
  }

  // Convert seconds to minutes for longer durations
  const minutes = Math.floor(seconds / 60);

  if (minutes === 0) return fullText ? "0 minutes" : "0m";

  const days = Math.floor(minutes / (24 * 60));
  const hours = Math.floor((minutes % (24 * 60)) / 60);
  const remainingMinutes = minutes % 60;

  if (fullText) {
    const parts: string[] = [];

    if (days > 0) parts.push(`${days} ${days === 1 ? "day" : "days"}`);
    if (hours > 0) parts.push(`${hours} ${hours === 1 ? "hour" : "hours"}`);
    if (remainingMinutes > 0 || parts.length === 0)
      parts.push(
        `${remainingMinutes} ${remainingMinutes === 1 ? "minute" : "minutes"}`
      );

    return parts.join(", ");
  } else {
    const parts: string[] = [];

    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (remainingMinutes > 0 || parts.length === 0)
      parts.push(`${remainingMinutes}m`);

    return parts.join(" ");
  }
}
