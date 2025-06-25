/**
 * Formats a duration in seconds into a human-readable string
 * @param seconds - Duration in seconds
 * @returns Formatted string like "2d 3h 15m 30s" or "45m 20s"
 */
export function formatDuration(milliseconds: number): string {
  if (milliseconds === 0) return "0s";

  const seconds = Math.round(milliseconds / 1000);

  const days = Math.floor(seconds / (24 * 60 * 60));
  const hours = Math.floor((seconds % (24 * 60 * 60)) / (60 * 60));
  const minutes = Math.floor((seconds % (60 * 60)) / 60);
  const remainingSeconds = seconds % 60;

  const parts: string[] = [];

  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (remainingSeconds > 0 || parts.length === 0)
    parts.push(`${remainingSeconds}s`);

  return parts.join(" ");
}
