/** Drawing helpers shared by the static picture (build) and the live one (browser). */
import {
  LEADER_LINKS,
  N,
  linkWeight,
  type Formation,
  type Sample,
  type Vec,
} from './formation'

export const AGENT_RADIUS = 0.15
/** Samples per second kept in the history (every 4th step of 1/60 s) */
export const SAMPLE_EVERY = 4
export const SAMPLE_RATE = 60 / SAMPLE_EVERY
export const TRAIL_SECONDS = 4
/** Moment of the first frame, in seconds */
export const STILL_TIME = 29.6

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

/** All 15 possible links between agents. */
export function linksOf(f: Formation): Link[] {
  const links: Link[] = []
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      const w = linkWeight(f.agents[i], f.agents[j])
      links.push({ d: `M${point(f.agents[i])}L${point(f.agents[j])}`, width: Number((0.085 * w).toFixed(3)) })
    }
  }
  return links
}

export const leaderLinks = (f: Formation) =>
  LEADER_LINKS.map((i) => `M${point(f.leader)}L${point(f.agents[i])}`)
