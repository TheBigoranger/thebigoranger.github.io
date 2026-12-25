/** Drawing helpers shared by the static picture (build) and the live one (browser). */
import {
  LEADER_LINKS,
  N,
  barrier,
  conditionNumber,
  formationLaplacian,
  linkWeight,
  type Formation,
  type Params,
  type Sample,
  type Vec,
} from './formation'

export const AGENT_RADIUS = 0.15
/** Samples per second kept in the history (every 4th step of 1/60 s) */
export const SAMPLE_EVERY = 4
export const SAMPLE_RATE = 60 / SAMPLE_EVERY
export const PLOT_SECONDS = 12
export const TRAIL_SECONDS = 4
/** The plot covers h from -0.8 to 6; larger values are cut off at the top. */
export const PLOT = { width: 480, height: 170, low: -0.8, high: 6 }

const TRAIL_PARTS = 3

// The y axis points up in the model and down on screen.
const point = ([x, y]: Vec) => `${x.toFixed(3)} ${(-y).toFixed(3)}`

/** For each agent, its recent path in pieces from oldest to newest. */
export function trailPaths(history: Sample[]): string[][] {
  const recent = history.slice(-TRAIL_SECONDS * SAMPLE_RATE - 1)
  const size = Math.ceil(recent.length / TRAIL_PARTS)
  return Array.from({ length: N }, (_, i) =>
    Array.from({ length: TRAIL_PARTS }, (_, part) => {
      const piece = recent.slice(part * size, (part + 1) * size + 1)
      return piece.length < 2 ? '' : 'M' + piece.map((s) => point(s.agents[i])).join('L')
    }),
  )
}

export type Link = { d: string; width: number }

/** All 15 possible links between agents, then the leader's own links. */
export function linksOf(f: Formation, range: number): Link[] {
  const links: Link[] = []
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      const w = linkWeight(f.agents[i], f.agents[j], range)
      links.push({ d: `M${point(f.agents[i])}L${point(f.agents[j])}`, width: Number((0.085 * w).toFixed(3)) })
    }
  }
  return links
}

export const leaderLinks = (f: Formation) =>
  LEADER_LINKS.map((i) => `M${point(f.leader)}L${point(f.agents[i])}`)

const plotY = (h: number) =>
  ((PLOT.high - h) / (PLOT.high - PLOT.low)) * PLOT.height

/** h(x_i) of each agent over the plotted time, then the smallest of the six. */
export function barrierPaths(history: Sample[]): string[] {
  const total = PLOT_SECONDS * SAMPLE_RATE
  const recent = history.slice(-total - 1)
  const first = total + 1 - recent.length
  const line = (value: (s: Sample) => number) =>
    'M' +
    recent
      .map((s, k) => `${(((first + k) / total) * PLOT.width).toFixed(1)} ${plotY(value(s)).toFixed(1)}`)
      .join('L')
  return [
    ...Array.from({ length: N }, (_, i) => line((s) => barrier(s.agents[i]))),
    line((s) => Math.min(...s.agents.map(barrier))),
  ]
}

/** `over1000` replaces values from 1000 on, in the language of the page. */
export const formatRatio = (ratio: number | null, over1000: string) =>
  ratio === null ? '∞' : ratio >= 1000 ? over1000 : ratio.toPrecision(ratio < 10 ? 2 : 3)

/** The lowest value gets very close to zero, so small ones keep their exponent. */
export const formatLowest = (h: number) => (h > 0 && h < 0.001 ? h.toExponential(1) : h.toFixed(3))

export type Readings = {
  saturated: number
  smallest: number
  ratio: number | null
}

export function readingsOf(f: Formation, p: Params): Readings {
  return {
    saturated: f.status.filter((s) => s.saturated).length,
    smallest: Math.min(...f.agents.map(barrier)),
    ratio: conditionNumber(formationLaplacian(f, p.range)),
  }
}
