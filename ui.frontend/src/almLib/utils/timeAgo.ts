// Human-readable elapsed-time formatter for "Watched X ago" style badges.
// Accepts epoch milliseconds; returns a short label suitable for a card badge.

export function formatTimeAgo(
  timestampMs: number | null | undefined,
  now: number = Date.now()
): string {
  if (!timestampMs) return '';
  const diff = now - timestampMs;
  if (diff < 0) return 'just now';

  const MIN = 60 * 1000;
  const HOUR = 60 * MIN;
  const DAY = 24 * HOUR;
  const WEEK = 7 * DAY;
  const MONTH = 30 * DAY;
  const YEAR = 365 * DAY;

  if (diff < HOUR) return 'just now';
  if (diff < DAY) return 'today';
  if (diff < 2 * DAY) return 'yesterday';
  if (diff < WEEK) {
    const days = Math.floor(diff / DAY);
    return `${days} days ago`;
  }
  if (diff < MONTH) {
    const weeks = Math.floor(diff / WEEK);
    return weeks === 1 ? 'a week ago' : `${weeks} weeks ago`;
  }
  if (diff < YEAR) {
    const months = Math.floor(diff / MONTH);
    return months === 1 ? 'a month ago' : `${months} months ago`;
  }
  return 'over a year ago';
}
