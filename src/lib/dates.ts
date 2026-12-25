type Dated = { time: string };

/** Milliseconds for "Mon YYYY"; open-ended words such as "Present" sort after every date. */
function toTimestamp(value: string): number {
  if (/^(present|now|current|today)$/i.test(value)) return Number.POSITIVE_INFINITY;
  return Date.parse(value) || 0;
}

/** Split "Sep 2021 - Dec 2026" into timestamps. A single date is both start and end. */
export function parsePeriod(time: string): { start: number; end: number } {
  const parts = time.split(" - ").map((part) => toTimestamp(part.trim()));
  return { start: parts[0], end: parts.at(-1)! };
}

/** Copy sorted by one edge of the period, latest first. Ties keep their input order. */
export function sortByPeriod<T extends Dated>(items: T[], edge: "start" | "end"): T[] {
  const at = (item: T) => parsePeriod(item.time)[edge];
  return items.toSorted((a, b) => (at(a) === at(b) ? 0 : at(b) > at(a) ? 1 : -1));
}
