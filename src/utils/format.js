// Small display helpers, kept in one place so every page formats values the same way.

// 2436 -> "2,436"
export function formatNumber(value) {
  return Math.round(value).toLocaleString('en-US');
}

// 8.5 minutes -> "08min 30sec"  (the format used in the Figma design)
export function formatDwell(minutes) {
  const totalSeconds = Math.round(minutes * 60);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}min ${String(secs).padStart(2, '0')}sec`;
}

// Percentage change between two values, for the "10% More than yesterday" line.
// Returns null when there is nothing to compare against (previous = 0).
export function getChange(current, previous) {
  if (!previous) return null;
  const percent = Math.round(((current - previous) / previous) * 100);
  if (percent > 0) return { percent, direction: 'up' };
  if (percent < 0) return { percent: Math.abs(percent), direction: 'down' };
  return { percent: 0, direction: 'same' };
}

// "Test Account" -> "TA" (header avatar, table avatars)
export function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

// UTC epoch ms -> "12:45 PM" in the site's time zone.
// Used for entry/exit times: the API's "entryLocal"/"exitLocal" strings are
// actually UTC, so we convert "entryUtc"/"exitUtc" ourselves.
export function formatTimeInZone(utcMs, timeZone) {
  return new Date(utcMs).toLocaleTimeString('en-US', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
  });
}

// The API sends bucket times in the site's local time as "17/12/2026 13:00:00".
// For the chart's X axis we only need "13:00".
export function getHourLabel(localDateTime) {
  return localDateTime.split(' ')[1].slice(0, 5);
}
