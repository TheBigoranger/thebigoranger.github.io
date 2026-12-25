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

export type Params = {
  /** Speed limit, units per second */
  uMax: number
  /** Barrier rate alpha, per second */
  alpha: number
  /** Radio range, units */
  range: number
}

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
export const DEFAULTS: Params = { uMax: 1.6, alpha: 2, range: 3.2 }
export const LIMITS = {
  uMax: { min: 0.4, max: 3, step: 0.1 },
  alpha: { min: 0.2, max: 6, step: 0.1 },
  range: { min: 1.2, max: 5, step: 0.1 },
} as const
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

export function linkWeight(a: Vec, b: Vec, range: number): number {
  const s = ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) / range ** 2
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

export function step(f: Formation, p: Params): void {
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
      const w = linkWeight(x, f.agents[j], p.range)
      v[0] += w * (z[j][0] - z[i][0])
      v[1] += w * (z[j][1] - z[i][1])
    }
    v[0] *= K
    v[1] *= K

    const a: Vec = [2 * x[0], 2 * x[1]]
    const b = -p.alpha * barrier(x)
    const u = safeCommand(v, a, b, p.uMax)
    f.status[i] = {
      saturated: norm(u) >= p.uMax * (1 - 1e-9),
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

/** Eigenvalues of a symmetric matrix by cyclic Jacobi rotations, ascending. */
export function symmetricEigenvalues(matrix: number[][]): number[] {
  const m = matrix.map((row) => [...row])
  const n = m.length
  for (let sweep = 0; sweep < 30; sweep++) {
    let off = 0
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += m[p][q] ** 2
    if (off < 1e-22) break
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        if (m[p][q] === 0) continue
        const theta = (m[q][q] - m[p][p]) / (2 * m[p][q])
        const t = (theta >= 0 ? 1 : -1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1))
        const c = 1 / Math.sqrt(t * t + 1)
        const s = t * c
        for (let k = 0; k < n; k++) {
          const [kp, kq] = [m[k][p], m[k][q]]
          m[k][p] = c * kp - s * kq
          m[k][q] = s * kp + c * kq
        }
        for (let k = 0; k < n; k++) {
          const [pk, qk] = [m[p][k], m[q][k]]
          m[p][k] = c * pk - s * qk
          m[q][k] = s * pk + c * qk
        }
      }
    }
  }
  return m.map((row, i) => row[i]).sort((a, b) => a - b)
}

export function laplacian(n: number, weight: (i: number, j: number) => number): number[][] {
  const L = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const w = weight(i, j)
      L[i][j] = L[j][i] = -w
      L[i][i] += w
      L[j][j] += w
    }
  }
  return L
}

/** Largest over second-smallest Laplacian eigenvalue, or null if the graph is split. */
export function conditionNumber(L: number[][]): number | null {
  const reached = new Set([0])
  for (const i of reached) L[i].forEach((v, j) => v < 0 && reached.add(j))
  if (reached.size < L.length) return null
  const eigenvalues = symmetricEigenvalues(L)
  return eigenvalues[eigenvalues.length - 1] / eigenvalues[1]
}

export const formationLaplacian = (f: Formation, range: number) =>
  laplacian(N, (i, j) => linkWeight(f.agents[i], f.agents[j], range))

/** Agents that receive the leader's position directly */
export const LEADER_LINKS = LEADER_GAIN.flatMap((g, i) => (g > 0 ? [i] : []))

export type Sample = { agents: Vec[]; leader: Vec }

/** Run for a number of seconds, keeping every `every`-th sample. */
export function run(f: Formation, p: Params, seconds: number, every = 4): Sample[] {
  const samples: Sample[] = [{ agents: f.agents, leader: f.leader }]
  const steps = Math.round(seconds / DT)
  for (let k = 1; k <= steps; k++) {
    step(f, p)
    if (k % every === 0) samples.push({ agents: f.agents, leader: f.leader })
  }
  return samples
}
