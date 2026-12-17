// The APIs take times as UTC epoch milliseconds (fromUtc / toUtc),
// but "today" must mean today AT THE SITE (e.g. Dubai Mall uses Asia/Dubai),
// because the backend groups its hourly buckets by the site's local time.
// These helpers turn "today / yesterday at this site" into fromUtc / toUtc.

// How far a time zone is ahead of UTC at a given moment, in milliseconds.
// Example: Asia/Dubai -> +4 hours = 14,400,000.
function getTimeZoneOffsetMs(timeZone, utcMs) {
  // Ask the browser what the wall-clock time is in that zone...
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(utcMs));

  const get = (type) => Number(parts.find((p) => p.type === type).value);

  // ...then read that wall-clock time as if it were UTC. The difference is the offset.
  const wallClockAsUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second')
  );
  return wallClockAsUtc - Math.floor(utcMs / 1000) * 1000;
}

// UTC milliseconds of midnight at the start of the site's local day,
// "daysAgo" days before today (0 = today, 1 = yesterday).
function getStartOfLocalDay(timeZone, daysAgo) {
  const now = Date.now();
  const offset = getTimeZoneOffsetMs(timeZone, now);

  // Local date at the site, written as a UTC date so we can do simple maths on it.
  const local = new Date(now + offset);
  const localMidnight = Date.UTC(
    local.getUTCFullYear(),
    local.getUTCMonth(),
    local.getUTCDate() - daysAgo
  );

  // Convert local midnight back to real UTC.
  return localMidnight - getTimeZoneOffsetMs(timeZone, localMidnight);
}

// Builds the two time windows the Overview page needs:
//   current  - the selected day
//   previous - the day before, used for "x% more/less than yesterday"
//
// For TODAY we compare like-for-like: today 00:00 -> now  vs  yesterday 00:00 -> same time.
// For a FULL past day we compare the whole day with the whole day before.
// toUtc ends 1 ms before midnight, because the API includes the end time
// (asking up to midnight would add an extra empty bucket for the next day).
export function getTimeRanges(timeZone, daysAgo) {
  const start = getStartOfLocalDay(timeZone, daysAgo);
  const previousStart = getStartOfLocalDay(timeZone, daysAgo + 1);

  if (daysAgo === 0) {
    const elapsed = Date.now() - start; // time passed since local midnight
    return {
      current: { fromUtc: start, toUtc: start + elapsed },
      previous: { fromUtc: previousStart, toUtc: previousStart + elapsed },
    };
  }

  const nextStart = getStartOfLocalDay(timeZone, daysAgo - 1);
  return {
    current: { fromUtc: start, toUtc: nextStart - 1 },
    previous: { fromUtc: previousStart, toUtc: start - 1 },
  };
}
