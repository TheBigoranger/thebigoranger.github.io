/**
 * Connectivity of five UAVs under a matrix control barrier function: the
 * example of P. Ong, Y. Xu, R. M. Bena, F. Jabbari, A. D. Ames, "Matrix Control
 * Barrier Functions", IEEE Trans. Autom. Control, 2026.
 *
 * Agents are planar single integrators, x_i' = u_i, sampled every DT seconds
 * and held, so x + DT * u is the exact solution between samples.
 *
 * Link weights fall to zero at the radio range R:
 *   A_ij = exp((1 - s)^2) - 1 with s = |x_i - x_j|^2 / R^2 for s < 1, otherwise 0
 * The square makes A continuously differentiable at s = 1. The weight and the
 * gains are those of https://github.com/pioong/connectivity_MCBF. There,
 * alpha2 = 1 multiplies h in a condition on h' / 2, which is ALPHA_COLLIDE = 2 here.
 *
 * With the Laplacian L = D - A, the network is connected if and only if its
 * second smallest eigenvalue lambda_2 is positive. The barrier
 *   H = L + (EPS / 5) 1 1' - EPS I >= 0 (semidefinite)   means   lambda_2 >= EPS.
 * H is zero along 1 for every x. With the columns of Q an orthonormal basis of
 * the complement of 1, the condition H' + ALPHA_CONNECT H >= 0 is therefore
 *   Q'L'(u)Q + ALPHA_CONNECT (Q'LQ - EPS I) >= 0,   a 4 x 4 matrix.
 * Each pair also keeps the distance CLEARANCE, with h = |x_i - x_j|^2 - CLEARANCE^2:
 *   2 (x_i - x_j) . (u_i - u_j) + ALPHA_COLLIDE h >= 0.
 *
 * The filter returns the u closest to the nominal w under these conditions, with
 * u = w for the priority agent. Sampling can leave lambda_2 slightly below EPS.
 */
import type { Vec } from './formation.ts'
import { dot, symmetricEigenvalues, type Matrix } from './matrix.ts'
import { nearestPoint } from './sdp.ts'

export type Connectivity = {
  t: number
  agents: Vec[]
  targets: Vec[]
  /** Index of the agent whose command the filter leaves alone */
  priority: number
  /** True while UAV 1 follows `uav1Path`, until the visitor sets a target */
  scripted: boolean
  filterOn: boolean
  /** Whether the filter changed the last command of each agent noticeably */
  filtered: boolean[]
}

export const DT = 1 / 60
/** Radio range, m */
const RADIO_RANGE = 1.3
/** Least algebraic connectivity */
export const EPS = 0.1
/** Agent radius, m */
export const AGENT_RADIUS = 0.25
/** Least distance between two agents, m */
export const CLEARANCE = 2 * AGENT_RADIUS
const KP = 2
const ALPHA_CONNECT = 3
const ALPHA_COLLIDE = 2
/** Limit on the nominal speed, m/s. The scenario of the paper stays below it. */
const SPEED_CAP = 1.5
/** Change of a command that counts as noticeable, m/s */
const NOTICEABLE = 0.02
/** Half width and half height of the area where targets can be placed, m. Agents that make way stay in the picture. */
export const STAGE: Vec = [1.5, 1]

export const N = 5
const D = Math.SQRT1_2
const HOMES: Vec[] = [[0, 0], [-D, D], [D, D], [-D, -D], [D - 0.1, -D]]

/** Rows of Q (Helmert): column k is (1, ..., 1, -(k + 1), 0, ...) divided by its length. */
const BASIS = HOMES.map((_, i) =>
  Array.from({ length: N - 1 }, (_, k) =>
    (i <= k ? 1 : i === k + 1 ? -(k + 1) : 0) / Math.sqrt((k + 1) * (k + 2))))

type Pair = { i: number; j: number; across: Matrix }

/** Every pair i < j with q q', where q = Q'(e_i - e_j). Then Q'LQ is the sum of A_ij q q'. */
const PAIRS: Pair[] = HOMES.flatMap((_, i) =>
  HOMES.slice(i + 1).map((_, offset) => {
    const j = i + 1 + offset
    const q = BASIS[i].map((value, k) => value - BASIS[j][k])
    return { i, j, across: q.map((a) => q.map((b) => a * b)) }
  }))

const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1]]

/** Reference of UAV 1 in the paper, and its velocity. */
export function uav1Path(t: number): Vec {
  const reach = (1 - Math.cos((Math.PI * t) / 5)) / 2
  return [reach, -reach]
}
function uav1Velocity(t: number): Vec {
  const speed = (Math.PI / 10) * Math.sin((Math.PI * t) / 5)
  return [speed, -speed]
}

export function linkWeight(a: Vec, b: Vec): number {
  const d = sub(a, b)
  const s = dot(d, d) / RADIO_RANGE ** 2
  return s < 1 ? Math.exp((1 - s) ** 2) - 1 : 0
}

/** Gradient of `linkWeight` with respect to its first argument. */
function linkGradient(a: Vec, b: Vec): Vec {
  const d = sub(a, b)
  const s = dot(d, d) / RADIO_RANGE ** 2
  if (s >= 1) return [0, 0]
  const factor = (-4 * (1 - s) * Math.exp((1 - s) ** 2)) / RADIO_RANGE ** 2
  return [factor * d[0], factor * d[1]]
}

/** lambda_1 = 0 to lambda_5 of the Laplacian. */
function laplacianEigenvalues(agents: Vec[]): number[] {
  return symmetricEigenvalues(agents.map((a, i) => {
    const weights = agents.map((b, j) => (i === j ? 0 : linkWeight(a, b)))
    return weights.map((w, j) => (i === j ? weights.reduce((sum, value) => sum + value, 0) : -w))
  }))
}

/**
 * The safety filter. Both barriers depend on velocity differences only, so it
 * solves for v_i = u_i - w_p with p the priority agent. The point v = 0, where
 * all agents move together, is allowed whenever both barriers hold.
 */
export function filterCommand(agents: Vec[], nominal: Vec[], priority: number): Vec[] {
  const zero = () => BASIS[0].map(() => BASIS[0].map(() => 0))
  const add = (sum: Matrix, scale: number, m: Matrix) =>
    m.forEach((row, i) => row.forEach((value, j) => (sum[i][j] += scale * value)))

  const constant = zero()
  constant.forEach((row, i) => (row[i] = -ALPHA_CONNECT * EPS))
  // Entries 2i and 2i + 1 are the velocity of agent i. Those of the priority agent are dropped below.
  const slopes = Array.from({ length: 2 * N }, zero)
  const rows = PAIRS.map(({ i, j, across }) => {
    const [xi, xj] = [agents[i], agents[j]]
    add(constant, ALPHA_CONNECT * linkWeight(xi, xj), across)
    const gradient = linkGradient(xi, xj)
    const d = sub(xi, xj)
    const a = slopes.map(() => 0)
    for (const axis of [0, 1]) {
      add(slopes[2 * i + axis], gradient[axis], across)
      add(slopes[2 * j + axis], -gradient[axis], across)
      a[2 * i + axis] = 2 * d[axis]
      a[2 * j + axis] = -2 * d[axis]
    }
    return { a, b: ALPHA_COLLIDE * (dot(d, d) - CLEARANCE ** 2) }
  })

  const free = <T>(entries: T[]) => entries.filter((_, k) => k >> 1 !== priority)
  const lead = nominal[priority]
  const v = nearestPoint({
    goal: free(nominal.flatMap((w) => sub(w, lead))),
    constant,
    slopes: free(slopes),
    rows: rows.map(({ a, b }) => ({ a: free(a), b })),
  })
  v.splice(2 * priority, 0, 0, 0)
  return nominal.map((_, i): Vec => [lead[0] + v[2 * i], lead[1] + v[2 * i + 1]])
}

export function createConnectivity(filterOn = true): Connectivity {
  return {
    t: 0,
    agents: HOMES,
    targets: HOMES,
    priority: 0,
    scripted: true,
    filterOn,
    filtered: HOMES.map(() => false),
  }
}

/** Gives agent k a fixed target and the priority. The others keep the targets they have now. */
export function setTarget(c: Connectivity, k: number, target: Vec): void {
  const clamp = (value: number, axis: number) => Math.max(-STAGE[axis], Math.min(STAGE[axis], value))
  c.scripted = false
  c.priority = k
  c.targets = c.targets.map((old, i) => (i === k ? [clamp(target[0], 0), clamp(target[1], 1)] : old))
}

/** Proportional tracking with the velocity of the target, limited to SPEED_CAP. */
function nominalCommand(x: Vec, target: Vec, velocity: Vec): Vec {
  const w: Vec = [KP * (target[0] - x[0]) + velocity[0], KP * (target[1] - x[1]) + velocity[1]]
  const scale = Math.min(1, SPEED_CAP / Math.hypot(...w))
  return [scale * w[0], scale * w[1]]
}

export function step(c: Connectivity): void {
  const nominal = c.agents.map((x, i) =>
    nominalCommand(x, c.targets[i], c.scripted && i === 0 ? uav1Velocity(c.t) : [0, 0]))
  const u = c.filterOn ? filterCommand(c.agents, nominal, c.priority) : nominal
  c.filtered = u.map((v, i) => Math.hypot(...sub(v, nominal[i])) > NOTICEABLE)
  c.agents = c.agents.map((x, i): Vec => [x[0] + DT * u[i][0], x[1] + DT * u[i][1]])
  c.t += DT
  if (c.scripted) c.targets = [uav1Path(c.t), ...c.targets.slice(1)]
}

export type Sample = { t: number; agents: Vec[]; lambda2: number; lambda3: number }

export function sampleOf(c: Connectivity): Sample {
  const [, lambda2, lambda3] = laplacianEigenvalues(c.agents)
  // Rounding can make a zero eigenvalue negative.
  return { t: c.t, agents: c.agents, lambda2: Math.max(lambda2, 0), lambda3: Math.max(lambda3, 0) }
}

/** Run for a number of seconds, keeping every `every`-th sample. */
export function run(c: Connectivity, seconds: number, every = 4): Sample[] {
  const samples = [sampleOf(c)]
  const steps = Math.round(seconds / DT)
  for (let k = 1; k <= steps; k++) {
    step(c)
    if (k % every === 0) samples.push(sampleOf(c))
  }
  return samples
}
