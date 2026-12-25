/**
 * Dates of the CV on one time axis. The unit is one month, counted from year 0,
 * and all months have the same width. Every position comes from a date string in
 * src/data/cv_plain.ts.
 */
export type MonthSpan = {
  /** First month covered */
  start: number
  /** First month after the item */
  end: number
  /** True when the data says "Present" */
  open: boolean
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

function month(text: string): number {
  const [name, year] = text.trim().split(/\s+/)
  const index = MONTHS.indexOf(name.slice(0, 3).toLowerCase())
  if (index < 0 || !/^\d{4}$/.test(year ?? '')) throw new Error(`Cannot read the date "${text}"`)
  return Number(year) * 12 + index
}

/** Reads "Sep 2021 - Dec 2026", "Dec 2026 - Present" or "May 2026". Both end months are included. */
export function monthSpan(time: string, now = new Date()): MonthSpan {
  const [from, to] = time.split(' - ')
  const start = month(from)
  if (to === undefined) return { start, end: start + 1, open: false }
  if (to.trim().toLowerCase() === 'present') {
    return { start, end: Math.max(now.getUTCFullYear() * 12 + now.getUTCMonth(), start) + 1, open: true }
  }
  return { start, end: month(to) + 1, open: false }
}

/** Newest first: what is still running, then by last month. */
export function byNewest(a: { time: string }, b: { time: string }): number {
  const [x, y] = [monthSpan(a.time), monthSpan(b.time)]
  return Number(y.open) - Number(x.open) || y.end - x.end
}

export type Axis = { start: number; end: number; years: number[] }

/** Whole years that contain every given date string. */
export function yearAxis(times: string[]): Axis {
  const spans = times.map((time) => monthSpan(time))
  const first = Math.floor(Math.min(...spans.map((s) => s.start)) / 12)
  const last = Math.ceil(Math.max(...spans.map((s) => s.end)) / 12)
  return { start: first * 12, end: last * 12, years: Array.from({ length: last - first }, (_, i) => first + i) }
}

/** Position on the axis as a percentage of its width. */
export const position = (axis: Axis, value: number) => ((value - axis.start) / (axis.end - axis.start)) * 100
