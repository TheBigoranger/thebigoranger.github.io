import { parsePeriod } from './dates.ts'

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

const monthOf = (date: Date) => date.getFullYear() * 12 + date.getMonth()

/** Reads the periods of the CV, such as "Sep 2021 - Dec 2026". Both end months are included. */
export function monthSpan(time: string, now = new Date()): MonthSpan {
  const { start, end } = parsePeriod(time)
  if (!start || !end) throw new Error(`Cannot read the date "${time}"`)
  const open = end === Infinity
  return { start: monthOf(new Date(start)), end: monthOf(open ? now : new Date(end)) + 1, open }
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
