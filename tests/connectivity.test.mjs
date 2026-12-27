import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import {
  CLEARANCE,
  EPS,
  STAGE,
  createConnectivity,
  filterCommand,
  run,
  setTarget,
  uav1Path,
} from '../src/lib/connectivity.ts'

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])

/** Smallest lambda2 and smallest distance between two agents over all samples. */
function lowest(samples) {
  return {
    lambda2: Math.min(...samples.map((s) => s.lambda2)),
    distance: Math.min(...samples.flatMap(({ agents }) =>
      agents.flatMap((a, i) => agents.slice(i + 1).map((b) => distance(a, b))))),
  }
}

function assertSafe(samples) {
  const least = lowest(samples)
  assert.ok(least.lambda2 >= EPS - 1e-3, `lambda2 falls to ${least.lambda2}`)
  assert.ok(least.distance >= CLEARANCE - 1e-3, `two agents come within ${least.distance}`)
  return `lambda2 >= ${least.lambda2.toFixed(6)}, distance >= ${least.distance.toFixed(6)}`
}

test('the filter agrees with Clarabel', async (t) => {
  const cases = JSON.parse(await readFile(new URL('./fixtures/connectivity-filter.json', import.meta.url), 'utf8'))
  const errors = cases.map(({ x, nominal, priority, u }) =>
    Math.max(...filterCommand(x, nominal, priority).flatMap((v, i) => [Math.abs(v[0] - u[i][0]), Math.abs(v[1] - u[i][1])])))
  t.diagnostic(`largest error ${Math.max(...errors).toExponential(2)}`)
  errors.forEach((error, i) => assert.ok(error <= 1e-4, `case ${i} differs by ${error}`))
})

test('in the scenario of the paper the network stays connected and the agents stay apart', (t) => {
  const samples = run(createConnectivity(), 10, 1)
  t.diagnostic(assertSafe(samples))
  const lag = Math.max(...samples.map((s) => distance(s.agents[0], uav1Path(s.t))))
  t.diagnostic(`largest tracking error of UAV 1 ${lag.toExponential(2)}`)
  assert.ok(lag <= 1e-2, `UAV 1 is ${lag} from its reference`)
})

test('without the filter the same scenario splits the network', (t) => {
  const samples = run(createConnectivity(false), 10, 1)
  const split = samples.find((s) => s.lambda2 < 1e-9)
  assert.ok(split, 'the network never splits')
  t.diagnostic(`split at ${split.t.toFixed(2)} s, smallest distance ${lowest(samples).distance.toFixed(3)}`)
})

test('any sequence of targets and priorities is safe', (t) => {
  let seed = 1
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647 // Lehmer generator
  const c = createConnectivity()
  const samples = []
  while (c.t < 120) {
    const k = Math.floor(5 * random())
    const other = c.agents[Math.floor(5 * random())]
    const anywhere = [(2 * random() - 1) * STAGE[0], (2 * random() - 1) * STAGE[1]]
    setTarget(c, k, random() < 0.3 ? other : anywhere)
    samples.push(...run(c, 0.5 + 1.5 * random(), 1))
  }
  assert.ok(samples.every((s) => s.agents.flat().every(Number.isFinite)))
  t.diagnostic(assertSafe(samples))
})
