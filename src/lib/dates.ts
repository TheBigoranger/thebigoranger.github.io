type Dated = { time: string };

const MONTH_YEAR = /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* \d{4}$/i;

/**
 * Milliseconds for "Mon YYYY"; open-ended words such as "Present" sort after every date.
 * Anything else is 0. The pattern is needed because Date.parse reads "Spt 2020" as January.
 */
function toTimestamp(value: string): number {
  if (/^(present|now|current|today)$/i.test(value)) return Number.POSITIVE_INFINITY;
  return MONTH_YEAR.test(value) ? Date.parse(value) : 0;
}

/** The timestamps of "Sep 2021 - Dec 2026", or the only one of "May 2026". */
export function periodTimestamps(time: string): number[] {
  return time.split(" - ").map((part) => toTimestamp(part.trim()));
}

/** Both edges of a period. A single date is both start and end. */
export function parsePeriod(time: string): { start: number; end: number } {
  const parts = periodTimestamps(time);
  return { start: parts[0], end: parts.at(-1)! };
}

/** Copy sorted by one edge of the period, latest first. Ties keep their input order. */
export function sortByPeriod<T extends Dated>(items: T[], edge: "start" | "end"): T[] {
  const at = (item: T) => parsePeriod(item.time)[edge];
  return items.toSorted((a, b) => (at(a) === at(b) ? 0 : at(b) > at(a) ? 1 : -1));
}
