import assert from 'node:assert/strict'
import { test } from 'node:test'
import { byNewest, monthSpan, position, yearAxis } from '../src/lib/time-axis.ts'

const now = new Date('2026-12-25T00:00:00Z')

test('date ranges include both end months', () => {
  assert.deepEqual(monthSpan('Sep 2020 - Jun 2021', now), { start: 2020 * 12 + 8, end: 2021 * 12 + 6, open: false })
  assert.deepEqual(monthSpan('May 2026', now), { start: 2026 * 12 + 4, end: 2026 * 12 + 5, open: false })
  assert.deepEqual(monthSpan('Dec 2026 - Present', now), { start: 2026 * 12 + 11, end: 2027 * 12, open: true })
  assert.throws(() => monthSpan('sometime 2020', now))
})

test('the axis spans whole years and maps its ends to 0 and 100 percent', () => {
  const axis = yearAxis(['Aug 2016 - Jun 2020', 'Sep 2021 - Dec 2026'])
  assert.deepEqual([axis.years[0], axis.years.at(-1)], [2016, 2026])
  assert.equal(position(axis, axis.start), 0)
  assert.equal(position(axis, axis.end), 100)
  assert.ok(Math.abs(position(axis, 2021 * 12 + 6) - 50) < 1e-9)
})

test('running entries come before entries that ended in the same month', () => {
  const sorted = [{ time: 'Sep 2024 - Dec 2026' }, { time: 'Dec 2026 - Present' }, { time: 'May 2026' }].sort(byNewest)
  assert.deepEqual(sorted.map((x) => x.time), ['Dec 2026 - Present', 'Sep 2024 - Dec 2026', 'May 2026'])
})
