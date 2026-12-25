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

/** Months counted from year 0. The end is the first month after the axis. */
type MonthAxis = { start: number; end: number };

function toMonths(timestamp: number): number {
  const date = new Date(timestamp);
  return date.getFullYear() * 12 + date.getMonth();
}

/** Axis from January of the first year to the latest period or `now`, whichever is later. */
export function monthAxis(items: Dated[], now = Date.now()): MonthAxis {
  const periods = items.map((item) => parsePeriod(item.time));
  const first = Math.min(...periods.map(({ start }) => toMonths(start)));
  const ends = periods.map(({ end }) => end).filter(Number.isFinite);
  return { start: first - (first % 12), end: Math.max(toMonths(now), ...ends.map(toMonths)) + 1 };
}

/** Months of the axis before, during and after a period. Its last month counts in full. */
export function placePeriod(time: string, axis: MonthAxis): { before: number; during: number; after: number } {
  const { start, end } = parsePeriod(time);
  const first = toMonths(start);
  const next = end === Number.POSITIVE_INFINITY ? axis.end : toMonths(end) + 1;
  return { before: first - axis.start, during: next - first, after: axis.end - next };
}

/** Years on the axis with their number of months; only the last can be shorter than 12. */
export function axisYears({ start, end }: MonthAxis): { year: number; months: number }[] {
  return Array.from({ length: Math.ceil((end - start) / 12) }, (_, index) => ({
    year: start / 12 + index,
    months: Math.min(12, end - start - index * 12),
  }));
}
