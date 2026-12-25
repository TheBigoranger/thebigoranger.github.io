import assert from 'node:assert/strict'
import test from 'node:test'
import { DT, SPEED_LIMIT, barrier, createFormation, run } from '../src/lib/formation.ts'

test('agents respect the obstacle and the speed limit at every step', () => {
  const samples = run(createFormation(), 120, 1)
  samples.forEach(({ agents }, k) => {
    agents.forEach((x, i) => {
      assert.ok(barrier(x) >= 0, `agent ${i} is inside the obstacle at step ${k}`)
      if (k === 0) return
      const [px, py] = samples[k - 1].agents[i]
      const speed = Math.hypot(x[0] - px, x[1] - py) / DT
      assert.ok(speed <= SPEED_LIMIT + 1e-9, `agent ${i} moves at ${speed} at step ${k}`)
    })
  })
})
