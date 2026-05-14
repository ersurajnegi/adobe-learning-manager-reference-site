import { getALMConfig } from './global';

export function formatTimeAgo(epochMs: number, locale?: string): string {
  const diff = Date.now() - epochMs;
  const minutes = Math.floor(diff / 60_000);
  const rtf = new Intl.RelativeTimeFormat(locale || getALMConfig().locale || 'en', { numeric: 'auto' });
  if (minutes < 1)  return rtf.format(0, 'second');
  if (minutes < 60) return rtf.format(-minutes, 'minute');
  const hours = Math.floor(minutes / 60);
  if (hours < 24)   return rtf.format(-hours, 'hour');
  const days = Math.floor(hours / 24);
  if (days < 30)    return rtf.format(-days, 'day');
  const months = Math.floor(days / 30);
  if (months < 12)  return rtf.format(-months, 'month');
  return rtf.format(-Math.floor(months / 12), 'year');
}
