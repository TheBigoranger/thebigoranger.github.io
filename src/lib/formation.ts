/**
 * Leader-following formation on the home page.
 *
 * Agents are planar single integrators, x_i' = u_i with |u_i| <= uMax. The
 * controller is sampled every DT seconds and held, so x + DT * u is the exact
 * solution between samples, not an approximation.
 *
 * Nominal command, with formation offsets d_i and leader position x_0:
 *   v_i = K * ( sum_j w_ij (z_j - z_i) + g_i (x_0 - z_i) ),   z_i = x_i - d_i
 * Link weights fall to zero at the radio range r:
 *   w_ij = (1 - |x_i - x_j|^2 / r^2)^2 inside r, otherwise 0
 * Barrier for a disc of radius R at the origin: h(x) = |x|^2 - R^2.
 * The applied command is the point closest to v_i that satisfies
 *   2 x_i . u >= -alpha h(x_i)   and   |u| <= uMax.
 * u = 0 always qualifies when h >= 0, so the two limits never conflict, and
 *   h(x + DT u) = h + DT 2 x.u + DT^2 |u|^2 >= (1 - alpha DT) h >= 0
 * whenever alpha DT <= 1. The guarantee holds in discrete time.
 */
export type Vec = [number, number]

export type AgentState = { saturated: boolean; filtered: boolean }

export type Formation = {
  t: number
  leader: Vec
  agents: Vec[]
  status: AgentState[]
  /** Index of the agent (0 to N-1) or leader (-1) held by the visitor */
  held: number | null
}

export const DT = 1 / 60
export const OBSTACLE_RADIUS = 1.15
/** Speed limit, units per second */
export const SPEED_LIMIT = 1.6
/** Barrier rate alpha, per second */
const BARRIER_RATE = 2
/** Radio range, units */
const RADIO_RANGE = 3.2
/** Half width and half height of the area where agents can be placed */
export const STAGE: Vec = [4.5, 3]

export const N = 6
const K = 1.5
const LEADER_GAIN = [3, 0, 0, 3, 0, 0]
const LEADER_RETURN_SPEED = 2.4
const FORMATION_RADIUS = 1.1

const OFFSETS: Vec[] = Array.from({ length: N }, (_, i) => {
  const angle = (i * 2 * Math.PI) / N
  return [FORMATION_RADIUS * Math.cos(angle), FORMATION_RADIUS * Math.sin(angle)]
})

const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1]
const norm = (a: Vec) => Math.hypot(a[0], a[1])

/** The leader is a reference point: its path crosses the obstacle on purpose. */
export function leaderPath(t: number): Vec {
  const phase = 0.34 * t
  return [2.9 * Math.sin(phase), 1.45 * Math.sin(2 * phase)]
}

export const barrier = (x: Vec) => dot(x, x) - OBSTACLE_RADIUS ** 2

export function linkWeight(a: Vec, b: Vec): number {
  const s = ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) / RADIO_RANGE ** 2
  return s < 1 ? (1 - s) ** 2 : 0
}

/** Exact projection of v onto { u : a.u >= b, |u| <= limit }, for b <= 0. */
export function safeCommand(v: Vec, a: Vec, b: number, limit: number): Vec {
  const speed = norm(v)
  const clipped: Vec = speed > limit ? [(v[0] * limit) / speed, (v[1] * limit) / speed] : v
  if (dot(a, clipped) >= b) return clipped

  const aa = dot(a, a)
  const shift = (b - dot(a, v)) / aa
  const onPlane: Vec = [v[0] + shift * a[0], v[1] + shift * a[1]]
  if (norm(onPlane) <= limit) return onPlane

  // Both limits bind: take the nearer of the two points where they meet.
  const foot: Vec = [(b * a[0]) / aa, (b * a[1]) / aa]
  const half = Math.sqrt(Math.max(limit ** 2 - dot(foot, foot), 0) / aa)
  const side = dot(v, [-a[1], a[0]]) >= 0 ? half : -half
  return [foot[0] - side * a[1], foot[1] + side * a[0]]
}

export function createFormation(t = 0): Formation {
  const leader = leaderPath(t)
  return {
    t,
    leader,
    agents: OFFSETS.map((d) => outsideObstacle([leader[0] + d[0], leader[1] + d[1]])),
    status: OFFSETS.map(() => ({ saturated: false, filtered: false })),
    held: null,
  }
}

/** Nearest allowed position: outside the obstacle and on the stage. */
export function outsideObstacle(x: Vec): Vec {
  const p: Vec = [
    Math.max(-STAGE[0], Math.min(STAGE[0], x[0])),
    Math.max(-STAGE[1], Math.min(STAGE[1], x[1])),
  ]
  const r = norm(p)
  const least = OBSTACLE_RADIUS * 1.0001
  if (r >= least) return p
  return r === 0 ? [0, least] : [(p[0] * least) / r, (p[1] * least) / r]
}

export function step(f: Formation): void {
  const z = f.agents.map((x, i): Vec => [x[0] - OFFSETS[i][0], x[1] - OFFSETS[i][1]])

  const next = f.agents.map((x, i): Vec => {
    if (f.held === i) {
      f.status[i] = { saturated: false, filtered: false }
      return x
    }
    const v: Vec = [
      LEADER_GAIN[i] * (f.leader[0] - z[i][0]),
      LEADER_GAIN[i] * (f.leader[1] - z[i][1]),
    ]
    for (let j = 0; j < N; j++) {
      if (j === i) continue
      const w = linkWeight(x, f.agents[j])
      v[0] += w * (z[j][0] - z[i][0])
      v[1] += w * (z[j][1] - z[i][1])
    }
    v[0] *= K
    v[1] *= K

    const a: Vec = [2 * x[0], 2 * x[1]]
    const b = -BARRIER_RATE * barrier(x)
    const u = safeCommand(v, a, b, SPEED_LIMIT)
    f.status[i] = {
      saturated: norm(u) >= SPEED_LIMIT * (1 - 1e-9),
      filtered: dot(a, u) <= b + 1e-9 && dot(a, v) < b,
    }
    return [x[0] + DT * u[0], x[1] + DT * u[1]]
  })
  f.agents = next
  f.t += DT

  if (f.held !== -1) {
    const target = leaderPath(f.t)
    const e: Vec = [target[0] - f.leader[0], target[1] - f.leader[1]]
    const gap = norm(e)
    const reach = LEADER_RETURN_SPEED * DT
    f.leader = gap <= reach ? target : [f.leader[0] + (e[0] * reach) / gap, f.leader[1] + (e[1] * reach) / gap]
  }
}

/** Agents that receive the leader's position directly */
export const LEADER_LINKS = LEADER_GAIN.flatMap((g, i) => (g > 0 ? [i] : []))

export type Sample = { agents: Vec[]; leader: Vec }

/** Run for a number of seconds, keeping every `every`-th sample. */
export function run(f: Formation, seconds: number, every = 4): Sample[] {
  const samples: Sample[] = [{ agents: f.agents, leader: f.leader }]
  const steps = Math.round(seconds / DT)
  for (let k = 1; k <= steps; k++) {
    step(f)
    if (k % every === 0) samples.push({ agents: f.agents, leader: f.leader })
  }
  return samples
}
